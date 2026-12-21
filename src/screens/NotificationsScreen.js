import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import IconBolt from '../../assets/icon-bolt.svg';
import IconChevronLeftBlue from '../../assets/icon-chevron-left-blue.svg';
import BottomSheetModal from '../components/BottomSheetModal';
import BoutonPrincipal from '../components/BoutonPrincipal';
import { formatFcfa } from '../utils/formatters';

const FILTERS = [
  { id: 'toutes', label: 'Toutes' },
  { id: 'alertes', label: 'Alertes' },
  { id: 'recharges', label: 'Recharges' },
];

const SECTIONS = [
  { id: 'today', label: 'Aujourd’hui' },
  { id: 'yesterday', label: 'Hier' },
];

function NotificationIcon({ type, severity }) {
  if (type === 'low_credit') {
    const isCritical = severity === 'critical';
    return (
      <View
        style={[
          styles.iconCircle,
          isCritical ? styles.iconCircleCritical : styles.iconCircleAlert,
        ]}
      >
        <Text
          style={[
            styles.iconAlertGlyph,
            isCritical && styles.iconCriticalGlyph,
          ]}
        >
          !
        </Text>
      </View>
    );
  }
  if (type === 'recharge') {
    return (
      <View style={[styles.iconCircle, styles.iconCircleSuccess]}>
        <Text style={styles.iconSuccessGlyph}>✓</Text>
      </View>
    );
  }
  return (
    <View style={[styles.iconCircle, styles.iconCircleInfo]}>
      <IconBolt width={16} height={18} />
    </View>
  );
}

/**
 * Écran Centre de Notifications (WoyofalConnect — 390×844)
 * - En-tête fixe (< Notifications + engrenage Paramètres) et barre de filtres fixe
 * - Liste défilante groupée par « Aujourd'hui » et « Hier »
 * - Action « Tout lire », action discrète « Masquer » par carte, état vide simple
 * - Aucune barre de navigation inférieure à 4 onglets
 */
export default function NotificationsScreen({
  notifications = [],
  onBack,
  onOpenSettings,
  onMarkAllRead,
  onMarkOneRead,
  onHideNotification,
  onPressRechargeAction,
  onPressNotification,
  topInset = 0,
  bottomInset = 0,
}) {
  const [activeFilter, setActiveFilter] = useState('toutes');
  const [selectedNotification, setSelectedNotification] = useState(null);

  const visibleNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (item.hidden) return false;
      if (activeFilter === 'toutes') return true;
      return item.category === activeFilter;
    });
  }, [notifications, activeFilter]);

  const hasUnread = useMemo(
    () => notifications.some((item) => !item.hidden && item.unread),
    [notifications]
  );

  const groupedSections = useMemo(() => {
    return SECTIONS.map((sec) => ({
      ...sec,
      items: visibleNotifications.filter((item) => item.section === sec.id),
    })).filter((sec) => sec.items.length > 0);
  }, [visibleNotifications]);

  return (
    <View style={styles.screen}>
      {/* Zone haute fixe : En-tête + Filtres */}
      <View
        style={[
          styles.fixedTop,
          { paddingTop: Math.max(topInset + 12, 44) },
        ]}
      >
        <View style={styles.headerRow}>
          <Pressable
            onPress={onBack}
            hitSlop={10}
            style={styles.headerIconBtn}
            accessibilityRole="button"
            accessibilityLabel="Retour à l’accueil"
          >
            <IconChevronLeftBlue width={24} height={24} />
          </Pressable>

          <Text style={styles.headerTitle}>Notifications</Text>

          <View style={styles.headerRightSpacer} />
        </View>

        <View style={styles.controlsRow}>
          <View style={styles.filtersRow}>
            {FILTERS.map((filter) => {
              const isSelected = activeFilter === filter.id;
              return (
                <BoutonPrincipal
                  key={filter.id}
                  label={filter.label}
                  variant={isSelected ? 'filtreActive' : 'filtreDesactive'}
                  compact
                  onPress={() => setActiveFilter(filter.id)}
                  accessibilityState={{ selected: isSelected }}
                />
              );
            })}
          </View>

          <Pressable
            onPress={onMarkAllRead}
            disabled={!hasUnread}
            hitSlop={8}
            style={styles.markAllBtn}
            accessibilityRole="button"
            accessibilityLabel="Tout lire"
            accessibilityState={{ disabled: !hasUnread }}
          >
            <Text
              style={[
                styles.markAllText,
                !hasUnread && styles.markAllTextDisabled,
              ]}
            >
              Tout lire
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Liste défilante des notifications */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[
          styles.scrollContent,
          groupedSections.length === 0 && styles.scrollContentEmpty,
          { paddingBottom: Math.max(bottomInset + 24, 32) },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {groupedSections.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>Aucune notification à afficher.</Text>
          </View>
        ) : (
          groupedSections.map((section) => (
            <View key={section.id} style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>{section.label}</Text>

              <View style={styles.cardsList}>
                {section.items.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      onMarkOneRead?.(item.id);
                      setSelectedNotification({ ...item, unread: false });
                    }}
                    style={({ pressed }) => [
                      styles.card,
                      pressed && styles.cardPressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={item.title}
                  >
                    <View style={styles.cardMainRow}>
                      <NotificationIcon type={item.type} severity={item.severity} />

                      <View style={styles.cardBody}>
                        <View style={styles.cardHeaderRow}>
                          <Text style={styles.cardTitle} numberOfLines={1}>
                            {item.title}
                          </Text>
                          <View style={styles.cardMetaRight}>
                            <Text style={styles.cardTime}>{item.timeLabel}</Text>
                            {item.unread && <View style={styles.unreadDot} />}
                          </View>
                        </View>

                        <Text style={styles.cardDesc}>{item.description}</Text>

                        {/* Actions de carte : lien rapide éventuel + Masquer discret */}
                        <View style={styles.cardActionsRow}>
                          {item.type === 'low_credit' ? (
                            <Pressable
                              onPress={(e) => {
                                e?.stopPropagation?.();
                                onMarkOneRead?.(item.id);
                                onPressRechargeAction?.(item);
                              }}
                              hitSlop={8}
                              style={({ pressed }) => [
                                styles.quickRechargeBtn,
                                pressed && styles.pressed,
                              ]}
                              accessibilityRole="button"
                              accessibilityLabel={`Recharger ${item.meterName || 'Boutique'}`}
                            >
                              <Text style={styles.quickRechargeText}>
                                Recharger
                              </Text>
                            </Pressable>
                          ) : (
                            <View />
                          )}

                          <Pressable
                            onPress={(e) => {
                              e?.stopPropagation?.();
                              onHideNotification?.(item.id);
                            }}
                            hitSlop={10}
                            style={({ pressed }) => [
                              styles.hideBtn,
                              pressed && styles.pressed,
                            ]}
                            accessibilityRole="button"
                            accessibilityLabel={`Masquer la notification ${item.title}`}
                          >
                            <Text style={styles.hideBtnText}>Masquer</Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Open Overlay · Détail de la notification (sans redirection vers Activité) */}
      <BottomSheetModal
        visible={Boolean(selectedNotification)}
        onClose={() => setSelectedNotification(null)}
        animationMode="dissolve"
        backdropAccessibilityLabel="Fermer le détail de la notification"
        sheetStyle={[
          styles.detailSheet,
          { paddingBottom: Math.max(bottomInset + 20, 28) },
        ]}
      >
        {selectedNotification ? (
          <>
            <View style={styles.detailHeaderRow}>
              <Text style={styles.detailHeaderLabel}>
                Détail de la notification
              </Text>
              <Pressable
                onPress={() => setSelectedNotification(null)}
                hitSlop={12}
                style={styles.detailCloseBtn}
                accessibilityRole="button"
                accessibilityLabel="Fermer"
              >
                <Text style={styles.detailCloseText}>×</Text>
              </Pressable>
            </View>

            <View style={styles.detailHero}>
              <NotificationIcon
                type={selectedNotification.type}
                severity={selectedNotification.severity}
              />
              <View
                style={[
                  styles.detailCategoryPill,
                  selectedNotification.type === 'recharge'
                    ? styles.detailPillSuccess
                    : selectedNotification.severity === 'critical'
                      ? styles.detailPillCritical
                      : styles.detailPillAlert,
                ]}
              >
                <Text
                  style={[
                    styles.detailCategoryText,
                    selectedNotification.type === 'recharge'
                      ? styles.detailPillTextSuccess
                      : selectedNotification.severity === 'critical'
                        ? styles.detailPillTextCritical
                        : styles.detailPillTextAlert,
                  ]}
                >
                  {selectedNotification.type === 'recharge'
                    ? 'Recharge'
                    : selectedNotification.type === 'emergency'
                      ? 'Crédit d’urgence'
                      : 'Alerte crédit'}
                </Text>
              </View>
              <Text style={styles.detailTitle}>
                {selectedNotification.title}
              </Text>
              <Text style={styles.detailMessage}>
                {selectedNotification.description}
              </Text>
            </View>

            <View style={styles.detailMetaCard}>
              {selectedNotification.meterName ? (
                <View style={styles.detailMetaRow}>
                  <Text style={styles.detailMetaLabel}>Compteur</Text>
                  <Text style={styles.detailMetaValue}>
                    {selectedNotification.meterName}
                  </Text>
                </View>
              ) : null}

              {selectedNotification.amount ? (
                <View style={styles.detailMetaRow}>
                  <Text style={styles.detailMetaLabel}>Montant</Text>
                  <Text style={styles.detailMetaValue}>
                    {formatFcfa(selectedNotification.amount)} FCFA
                  </Text>
                </View>
              ) : null}

              {selectedNotification.kwhAdded ? (
                <View style={styles.detailMetaRow}>
                  <Text style={styles.detailMetaLabel}>Énergie créditée</Text>
                  <Text style={styles.detailMetaValue}>
                    +{selectedNotification.kwhAdded} kWh
                  </Text>
                </View>
              ) : null}

              {selectedNotification.methodLabel ? (
                <View style={styles.detailMetaRow}>
                  <Text style={styles.detailMetaLabel}>Moyen</Text>
                  <Text style={styles.detailMetaValue}>
                    {selectedNotification.methodLabel}
                  </Text>
                </View>
              ) : null}

              {selectedNotification.referenceId ? (
                <View style={styles.detailMetaRow}>
                  <Text style={styles.detailMetaLabel}>Référence</Text>
                  <Text style={styles.detailMetaValue}>
                    {selectedNotification.referenceId}
                  </Text>
                </View>
              ) : null}

              <View style={styles.detailMetaRow}>
                <Text style={styles.detailMetaLabel}>Reçue</Text>
                <Text style={styles.detailMetaValue}>
                  {selectedNotification.section === 'yesterday'
                    ? `Hier · ${selectedNotification.timeLabel}`
                    : `Aujourd’hui · ${selectedNotification.timeLabel}`}
                </Text>
              </View>
            </View>

            <View style={styles.detailActionsCol}>
              {selectedNotification.type === 'low_credit' ? (
                <>
                  <BoutonPrincipal
                    label={`Recharger ${selectedNotification.meterName || 'le compteur'}`}
                    variant="principal"
                    fullWidth
                    onPress={() => {
                      const target = selectedNotification;
                      setSelectedNotification(null);
                      onPressRechargeAction?.(target);
                    }}
                  />
                  <BoutonPrincipal
                    label="Fermer"
                    variant="secondaire"
                    fullWidth
                    onPress={() => setSelectedNotification(null)}
                  />
                </>
              ) : (
                <BoutonPrincipal
                  label="Fermer"
                  variant="principal"
                  fullWidth
                  onPress={() => setSelectedNotification(null)}
                />
              )}
            </View>
          </>
        ) : null}
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f7fa',
  },
  fixedTop: {
    backgroundColor: '#f5f7fa',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerRightSpacer: {
    width: 44,
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 19,
    lineHeight: 24,
    color: '#0a2463',
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  markAllBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingLeft: 4,
  },
  markAllText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: '#0047ab',
  },
  markAllTextDisabled: {
    color: '#94a3b8',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    gap: 20,
  },
  scrollContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  sectionBlock: {
    gap: 10,
  },
  sectionTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 18,
    color: '#64748b',
  },
  cardsList: {
    gap: 12,
  },
  card: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
  },
  cardPressed: {
    backgroundColor: '#f8fafc',
  },
  cardMainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  iconCircleAlert: {
    backgroundColor: '#fef3c7',
  },
  iconCircleCritical: {
    backgroundColor: '#fee2e2',
  },
  iconCircleSuccess: {
    backgroundColor: '#dcfce7',
  },
  iconCircleInfo: {
    backgroundColor: '#e8f0fe',
  },
  iconAlertGlyph: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 24,
    color: '#d97706',
  },
  iconCriticalGlyph: {
    color: '#dc2626',
  },
  iconSuccessGlyph: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 22,
    color: '#16a34a',
  },
  cardBody: {
    flex: 1,
    gap: 6,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 20,
    color: '#0a2463',
  },
  cardMetaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  cardTime: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 11,
    lineHeight: 16,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0047ab',
  },
  cardDesc: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    minHeight: 32,
  },
  quickRechargeBtn: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#ffb703',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickRechargeText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 12,
    color: '#0a2463',
  },
  hideBtn: {
    paddingVertical: 4,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hideBtnText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    color: '#64748b',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
  detailSheet: {
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 16,
  },
  detailHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  detailHeaderLabel: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 22,
    color: '#0a2463',
  },
  detailCloseBtn: {
    width: 36,
    height: 36,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  detailCloseText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 28,
    lineHeight: 30,
    color: '#64748b',
  },
  detailHero: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 6,
  },
  detailCategoryPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  detailPillSuccess: {
    backgroundColor: '#dcfce7',
  },
  detailPillAlert: {
    backgroundColor: '#fef3c7',
  },
  detailPillCritical: {
    backgroundColor: '#fee2e2',
  },
  detailCategoryText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 16,
  },
  detailPillTextSuccess: {
    color: '#15803d',
  },
  detailPillTextAlert: {
    color: '#92400e',
  },
  detailPillTextCritical: {
    color: '#dc2626',
  },
  detailTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
    textAlign: 'center',
  },
  detailMessage: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 21,
    color: '#475569',
    textAlign: 'center',
  },
  detailMetaCard: {
    width: '100%',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  detailMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  detailMetaLabel: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 18,
    color: '#64748b',
  },
  detailMetaValue: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 18,
    color: '#0a2463',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  detailActionsCol: {
    width: '100%',
    gap: 10,
  },
});
