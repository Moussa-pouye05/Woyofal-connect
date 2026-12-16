import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import IconBell from '../../assets/icon-bell.svg';
import IconBellAlert from '../../assets/icon-bell-alert.svg';
import IconChevronRight from '../../assets/icon-chevron-right.svg';
import IconChevronRightGray from '../../assets/icon-chevron-right-gray.svg';
import IconBolt from '../../assets/icon-bolt.svg';
import BoltWatermark from '../../assets/bolt-watermark.svg';
import BottomNavBar from '../components/BottomNavBar';
import BoutonPrincipal from '../components/BoutonPrincipal';
import MeterStatusBadge from '../components/MeterStatusBadge';
import TransactionDetailBottomSheet from '../components/TransactionDetailBottomSheet';
import { formatFcfa } from '../utils/formatters';
import { getMeterStatusInfo, parseKwh } from '../utils/meterStatus';

function SearchBlueIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 20 20" fill="none">
      <Circle
        cx={9.2}
        cy={9.2}
        r={5.8}
        stroke="#0047AB"
        strokeWidth={2}
      />
      <Path
        d="M13.6 13.6L17.2 17.2"
        stroke="#0047AB"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function AlertChevronIcon({ direction = 'right', color = '#0a2463' }) {
  const d =
    direction === 'left'
      ? 'M11.5 4.5L6.5 9.5L11.5 14.5'
      : 'M7.5 4.5L12.5 9.5L7.5 14.5';
  return (
    <Svg width={18} height={18} viewBox="0 0 18 18" fill="none">
      <Path
        d={d}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * Écran Accueil · Un ou plusieurs compteurs (Figma 662:7254 — 390×844)
 * - En-tête fixe : Logo + WoyofalConnect + cloche notifications
 * - Rangée compteurs : filtres horizontaux alignés avec le bouton « + Ajouter »
 * - Statuts compteur : > 30 kWh (Suffisant vert), 15–30 kWh (Faible jaune), < 15 kWh (Très faible rouge)
 * - Carte bleu marine avec filigrane éclair + bouton « RECHARGER » aligné à gauche
 * - Bouton pilule centré « Rechercher » ouvrant la page dédiée TransactionSearchScreen
 */
export default function HomeWithMeterScreen({
  meters = [],
  transactions = [],
  selectedMeterId,
  unreadNotificationsCount = 0,
  onSelectMeter,
  onOpenMeterDetail,
  onAddMeterPress,
  onRechargePress,
  onNotificationsPress,
  onOpenTransactionSearch,
  onSelectTab,
  topInset = 0,
  bottomInset = 0,
}) {
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [activeAlertIndex, setActiveAlertIndex] = useState(0);
  const [alertTrackWidth, setAlertTrackWidth] = useState(0);
  const alertScrollRef = useRef(null);

  const activeMeter =
    meters.find((m) => m.id === selectedMeterId) ||
    meters[0] || {
      id: 'default',
      name: 'Maison',
      formattedNumber: '0000 0000 000',
      balance: '45,4',
      status: 'Suffisant',
    };

  // Toutes les alertes (<= 30 kWh), triées du solde le plus critique au moins critique
  const lowCreditAlerts = useMemo(() => {
    return meters
      .map((m) => ({ meter: m, info: getMeterStatusInfo(m.balance) }))
      .filter(({ info }) => info.isLow)
      .sort((a, b) => a.info.kwh - b.info.kwh);
  }, [meters]);

  useEffect(() => {
    if (activeAlertIndex >= lowCreditAlerts.length && lowCreditAlerts.length > 0) {
      setActiveAlertIndex(0);
      alertScrollRef.current?.scrollTo?.({ x: 0, animated: false });
    }
  }, [lowCreditAlerts.length, activeAlertIndex]);

  const handleStepAlert = (delta) => {
    if (lowCreditAlerts.length <= 1) return;
    const nextIdx = Math.max(
      0,
      Math.min(lowCreditAlerts.length - 1, activeAlertIndex + delta)
    );
    setActiveAlertIndex(nextIdx);
    if (alertTrackWidth > 0) {
      alertScrollRef.current?.scrollTo?.({
        x: nextIdx * alertTrackWidth,
        animated: true,
      });
    }
  };

  const handleAlertScroll = (event) => {
    if (alertTrackWidth <= 0) return;
    const offsetX = event.nativeEvent.contentOffset.x;
    const idx = Math.round(offsetX / alertTrackWidth);
    const clamped = Math.max(0, Math.min(lowCreditAlerts.length - 1, idx));
    if (clamped !== activeAlertIndex) {
      setActiveAlertIndex(clamped);
    }
  };

  const activeStatusInfo = getMeterStatusInfo(activeMeter.balance);

  return (
    <View style={styles.screen}>
      {/* En-tête fixe : cloche notifications uniquement */}
      <View
        style={[
          styles.fixedHeader,
          { paddingTop: topInset > 0 ? topInset + 4 : 12 },
        ]}
      >
        <View style={styles.headerRow}>
          <Pressable
            onPress={onNotificationsPress}
            hitSlop={8}
            style={({ pressed }) => [
              styles.bellBtn,
              pressed && { opacity: 0.75 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={
              unreadNotificationsCount > 0
                ? `Notifications (${unreadNotificationsCount} non lues)`
                : 'Notifications'
            }
          >
            <View style={styles.bellIconWrap} pointerEvents="none">
              {unreadNotificationsCount > 0 ? (
                <IconBellAlert width={24.9} height={24.9} />
              ) : (
                <IconBell width={24.9} height={24.9} />
              )}
            </View>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Rangée des compteurs + bouton « + Ajouter » aligné comme dans Figma 662:7261 */}
        <View style={styles.metersRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.meterChipsScroll}
            style={styles.meterChipsContainer}
          >
            {meters.map((meter) => {
              const isSelected = meter.id === activeMeter.id;
              return (
                <BoutonPrincipal
                  key={meter.id}
                  label={meter.name}
                  variant={isSelected ? 'filtreActive' : 'filtreDesactive'}
                  compact
                  onPress={() => onSelectMeter?.(meter.id)}
                  accessibilityState={{ selected: isSelected }}
                  style={styles.meterChipBtn}
                />
              );
            })}
          </ScrollView>

          <Pressable
            onPress={onAddMeterPress}
            hitSlop={6}
            style={({ pressed }) => [
              styles.addChipBtn,
              pressed && styles.addChipBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Ajouter un compteur"
          >
            <Text style={styles.addChipText}>+ Ajouter</Text>
          </Pressable>
        </View>

        {/* Alertes de crédit (triées du solde le plus critique au moins critique, défilement horizontal + chevrons) */}
        {lowCreditAlerts.length > 0 && (
          <View style={styles.alertsCarouselBlock}>
            <View style={styles.alertsCarouselRow}>
              {lowCreditAlerts.length > 1 && (
                <Pressable
                  onPress={() => handleStepAlert(-1)}
                  disabled={activeAlertIndex === 0}
                  hitSlop={6}
                  style={({ pressed }) => [
                    styles.alertChevronBtn,
                    activeAlertIndex === 0 && styles.alertChevronBtnDisabled,
                    pressed && styles.lowCreditBtnPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Alerte précédente"
                >
                  <AlertChevronIcon
                    direction="left"
                    color={activeAlertIndex === 0 ? '#94a3b8' : '#0a2463'}
                  />
                </Pressable>
              )}

              <View
                style={styles.alertsTrack}
                onLayout={(e) => {
                  const nextW = Math.round(e.nativeEvent.layout.width);
                  if (nextW > 0 && nextW !== alertTrackWidth) {
                    setAlertTrackWidth(nextW);
                  }
                }}
              >
                <ScrollView
                  ref={alertScrollRef}
                  horizontal
                  pagingEnabled
                  decelerationRate="fast"
                  showsHorizontalScrollIndicator={false}
                  scrollEnabled={lowCreditAlerts.length > 1}
                  contentContainerStyle={
                    lowCreditAlerts.length === 1
                      ? styles.singleAlertScrollContent
                      : undefined
                  }
                  onScroll={handleAlertScroll}
                  onMomentumScrollEnd={handleAlertScroll}
                  scrollEventThrottle={16}
                >
                  {lowCreditAlerts.map(({ meter, info }) => (
                    <View
                      key={meter.id}
                      style={[
                        styles.lowCreditCard,
                        info.isCritical && styles.veryLowCreditCard,
                        alertTrackWidth > 0 && { width: alertTrackWidth },
                      ]}
                      accessibilityRole="alert"
                    >
                      <View style={styles.lowCreditTextCol}>
                        <Text
                          style={[
                            styles.lowCreditTitle,
                            info.isCritical && styles.veryLowCreditText,
                          ]}
                          numberOfLines={1}
                        >
                          {info.isCritical
                            ? `Crédit très faible : ${meter.name}`
                            : `Crédit faible : ${meter.name}`}
                        </Text>
                        <Text
                          style={[
                            styles.lowCreditKwh,
                            info.isCritical && styles.veryLowCreditText,
                          ]}
                          numberOfLines={1}
                        >
                          {meter.balance} kWh
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => onRechargePress?.(meter)}
                        hitSlop={6}
                        style={({ pressed }) => [
                          styles.lowCreditBtn,
                          pressed && styles.lowCreditBtnPressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={`Recharger ${meter.name}`}
                      >
                        <Text style={styles.lowCreditBtnText}>Recharger</Text>
                      </Pressable>
                    </View>
                  ))}
                </ScrollView>
              </View>

              {lowCreditAlerts.length > 1 && (
                <Pressable
                  onPress={() => handleStepAlert(1)}
                  disabled={activeAlertIndex >= lowCreditAlerts.length - 1}
                  hitSlop={6}
                  style={({ pressed }) => [
                    styles.alertChevronBtn,
                    activeAlertIndex >= lowCreditAlerts.length - 1 &&
                      styles.alertChevronBtnDisabled,
                    pressed && styles.lowCreditBtnPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Alerte suivante"
                >
                  <AlertChevronIcon
                    direction="right"
                    color={
                      activeAlertIndex >= lowCreditAlerts.length - 1
                        ? '#94a3b8'
                        : '#0a2463'
                    }
                  />
                </Pressable>
              )}
            </View>

            {lowCreditAlerts.length > 1 && (
              <View style={styles.alertDotsRow}>
                {lowCreditAlerts.map(({ meter }, idx) => (
                  <View
                    key={meter.id}
                    style={[
                      styles.alertDot,
                      idx === activeAlertIndex && styles.alertDotActive,
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
        )}

        {/* Carte bleu marine du solde du compteur actif (Figma 662:7273) */}
        <View style={styles.balanceCard}>
          {/* Filigrane éclair blanc 12 % (Figma 798:15153) */}
          <View style={styles.boltWatermarkWrap} pointerEvents="none">
            <BoltWatermark width={164.45} height={208.69} />
          </View>

          <Pressable
            onPress={() => onOpenMeterDetail?.(activeMeter)}
            hitSlop={10}
            style={({ pressed }) => [
              styles.balanceCardHeaderTouchable,
              pressed && styles.balanceCardHeaderPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Ouvrir les détails du compteur ${activeMeter.name}`}
          >
            <View style={styles.cardTopRow} pointerEvents="none">
              <View style={styles.meterInfoCol}>
                <View style={styles.meterTitleRow}>
                  <Text style={styles.meterName}>{activeMeter.name}</Text>
                  <IconChevronRight width={16} height={16} />
                </View>
                <Text style={styles.meterNumber}>
                  N° {activeMeter.formattedNumber}
                </Text>
              </View>

              <MeterStatusBadge level={activeStatusInfo.level} />
            </View>

            <View style={styles.balanceRow} pointerEvents="none">
              <Text style={styles.balanceValue}>{activeMeter.balance}</Text>
              <Text style={styles.balanceUnit}>kWh</Text>
            </View>
          </Pressable>

          <BoutonPrincipal
            label="RECHARGER"
            variant="accent"
            icon={<IconBolt width={19} height={24} />}
            onPress={() => onRechargePress?.(activeMeter)}
            accessibilityLabel="Recharger le compteur"
            style={styles.rechargeBtnLeft}
          />
        </View>

        {/* Dernières transactions ou état vide */}
        {transactions.length === 0 ? (
          <View style={styles.transactionsEmpty}>
            <Text style={styles.transactionsEmptyText}>
              Vos transactions s’affichent ici
            </Text>
          </View>
        ) : (
          <View style={styles.txCard}>
            <Text style={styles.txCardTitle}>Dernières transactions</Text>

            {transactions.slice(0, 5).map((tx) => (
              <Pressable
                key={tx.id}
                onPress={() => setSelectedTransaction(tx)}
                style={({ pressed }) => [
                  styles.txRow,
                  pressed && styles.txRowPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Voir le détail de la transaction ${tx.meterName}`}
              >
                <View style={styles.txLeft}>
                  <Text style={styles.txTitle}>
                    {tx.meterName} · {tx.methodLabel}
                  </Text>
                  <Text style={styles.txDate}>{tx.dateLabel}</Text>
                </View>
                <View style={styles.txRight}>
                  <Text style={styles.txAmount}>
                    {tx.type === 'emergency'
                      ? 'Dépannage'
                      : `${formatFcfa(tx.amount)} FCFA`}
                  </Text>
                  <IconChevronRightGray width={18} height={18} />
                </View>
              </Pressable>
            ))}

            {/* Bouton pilule centré « Rechercher » (Figma 662:7294) */}
            <Pressable
              onPress={onOpenTransactionSearch}
              style={({ pressed }) => [
                styles.searchPillBtn,
                pressed && styles.searchPillBtnPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Rechercher une transaction"
            >
              <SearchBlueIcon />
              <Text style={styles.searchPillText}>Rechercher</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <BottomNavBar
        activeTab="accueil"
        onSelectTab={onSelectTab}
        bottomInset={bottomInset}
      />

      {/* Open Overlay · Détail de la transaction */}
      <TransactionDetailBottomSheet
        visible={Boolean(selectedTransaction)}
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        bottomInset={bottomInset}
      />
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
  fixedHeader: {
    backgroundColor: '#f5f7fa',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minHeight: 38,
  },
  bellBtn: {
    width: 38,
    height: 38,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  bellIconWrap: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  metersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  meterChipsContainer: {
    flex: 1,
  },
  meterChipsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 4,
  },
  meterChipBtn: {
    minWidth: 91,
  },
  addChipBtn: {
    height: 36,
    minWidth: 91,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#e8f0fe',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  addChipBtnPressed: {
    opacity: 0.8,
  },
  addChipText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
    color: '#0047ab',
    includeFontPadding: false,
  },
  alertsCarouselBlock: {
    width: '100%',
    marginBottom: 20,
    gap: 6,
  },
  alertsCarouselRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  alertsTrack: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 10,
  },
  singleAlertScrollContent: {
    flexGrow: 1,
  },
  alertChevronBtn: {
    width: 26,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  alertChevronBtnDisabled: {
    backgroundColor: '#eef2f6',
    opacity: 0.65,
  },
  alertDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  alertDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#cbd5e1',
  },
  alertDotActive: {
    width: 14,
    backgroundColor: '#0047ab',
  },
  lowCreditCard: {
    width: '100%',
    backgroundColor: '#fef3c7',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  veryLowCreditCard: {
    backgroundColor: '#fee2e2',
  },
  lowCreditTextCol: {
    flex: 1,
    gap: 1,
  },
  lowCreditTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 12.5,
    lineHeight: 16,
    color: '#92400e',
  },
  lowCreditKwh: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 15,
    color: '#92400e',
    fontVariant: ['tabular-nums'],
  },
  veryLowCreditText: {
    color: '#b91c1c',
  },
  lowCreditBtn: {
    minHeight: 30,
    paddingHorizontal: 6,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  lowCreditBtnPressed: {
    opacity: 0.7,
  },
  lowCreditBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: '#0a2463',
  },
  balanceCard: {
    width: '100%',
    backgroundColor: '#0047ab',
    borderRadius: 16,
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 4,
  },
  boltWatermarkWrap: {
    position: 'absolute',
    right: 4,
    top: -1,
  },
  balanceCardHeaderTouchable: {
    width: '100%',
    zIndex: 1,
  },
  balanceCardHeaderPressed: {
    opacity: 0.85,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  meterInfoCol: {
    flex: 1,
  },
  meterTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  meterName: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#ffffff',
  },
  meterNumber: {
    marginTop: 4,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 18,
    color: '#dce6f7',
    fontVariant: ['tabular-nums'],
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 18,
    marginBottom: 22,
  },
  balanceValue: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 32,
    lineHeight: 38,
    color: '#ffffff',
    fontVariant: ['tabular-nums'],
  },
  balanceUnit: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    color: '#dce6f7',
  },
  rechargeBtnLeft: {
    alignSelf: 'flex-start',
    zIndex: 1,
  },
  transactionsEmpty: {
    flex: 1,
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
  },
  transactionsEmptyText: {
    fontFamily: 'PlusJakartaSans_300Light',
    fontWeight: '300',
    fontSize: 17,
    lineHeight: 23,
    color: '#0a2463',
    textAlign: 'center',
  },
  txCard: {
    marginTop: 20,
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  txCardTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 23,
    color: '#0a2463',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 10,
  },
  txRowPressed: {
    backgroundColor: '#f5f7fa',
  },
  txLeft: {
    flex: 1,
    gap: 4,
  },
  txRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  txTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 19,
    color: '#0a2463',
  },
  txDate: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  txAmount: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 18,
    color: '#0a2463',
    textAlign: 'right',
    includeFontPadding: false,
    textAlignVertical: 'center',
    fontVariant: ['tabular-nums'],
  },
  searchPillBtn: {
    alignSelf: 'center',
    marginTop: 6,
    height: 36,
    minWidth: 153,
    paddingHorizontal: 22,
    borderRadius: 30,
    backgroundColor: '#f5f7fa',
    borderWidth: 1,
    borderColor: '#0047ab',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  searchPillBtnPressed: {
    opacity: 0.8,
  },
  searchPillText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
    color: '#0047ab',
    includeFontPadding: false,
  },
});
