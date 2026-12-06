import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { formatFcfa } from '../utils/formatters';

/**
 * Feuille du bas (Open Overlay) · Détail d'une transaction
 * - S'ouvre par-dessus l'Accueil ou Activité sans changer de page
 * - Fermeture au clic sur « Fermer », « × » ou l'arrière-plan assombri
 */
export default function TransactionDetailBottomSheet({
  visible,
  transaction,
  onClose,
  bottomInset = 0,
}) {
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 1 : 0,
      duration: visible ? 250 : 180,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [visible, slideAnim]);

  if (!visible || !transaction) return null;

  const isEmergency = transaction.type === 'emergency';
  const isPending = transaction.status === 'pending';

  const statusConfig = isPending
    ? { label: 'Code en attente', bg: '#fef3c7', color: '#92400e' }
    : isEmergency
      ? { label: 'Crédit d’urgence activé', bg: '#e8f0fe', color: '#0047ab' }
      : { label: 'Recharge confirmée', bg: '#dcfce7', color: '#15803d' };

  const reference =
    transaction.transactionId || transaction.referenceId || transaction.id;

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [460, 0],
  });

  return (
    <View style={styles.overlayRoot} pointerEvents="box-none">
      <Animated.View
        style={[styles.backdrop, { opacity: slideAnim }]}
        pointerEvents="auto"
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fermer le détail de la transaction"
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          {
            paddingBottom: Math.max(bottomInset + 20, 28),
            transform: [{ translateY }],
          },
        ]}
      >
        {/* Bouton fermer « × » */}
        <View style={styles.closeRow}>
          <Text style={styles.sheetHeaderLabel}>Détail de la transaction</Text>
          <Pressable
            onPress={onClose}
            hitSlop={12}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Fermer"
          >
            <Text style={styles.closeText}>×</Text>
          </Pressable>
        </View>

        {/* Statut + Montant principal */}
        <View style={styles.heroBlock}>
          <View
            style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}
          >
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>

          <Text style={styles.heroAmount}>
            {isEmergency
              ? 'Dépannage'
              : `${formatFcfa(transaction.amount)} FCFA`}
          </Text>

          {transaction.kwhAdded ? (
            <Text style={styles.heroKwh}>+{transaction.kwhAdded} kWh</Text>
          ) : null}
        </View>

        {/* Fiche récapitulative */}
        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Compteur</Text>
            <Text style={styles.detailValue}>{transaction.meterName}</Text>
          </View>

          {transaction.meterFormattedNumber ? (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Numéro</Text>
              <Text style={styles.detailValue}>
                N° {transaction.meterFormattedNumber}
              </Text>
            </View>
          ) : null}

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Moyen</Text>
            <Text style={styles.detailValue}>{transaction.methodLabel}</Text>
          </View>

          {transaction.kwhAdded ? (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Énergie créditée</Text>
              <Text style={styles.detailValue}>{transaction.kwhAdded} kWh</Text>
            </View>
          ) : null}

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date et heure</Text>
            <Text style={styles.detailValue}>{transaction.dateLabel}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Référence</Text>
            <Text style={styles.detailValue}>{reference}</Text>
          </View>

          {transaction.manualToken ? (
            <View style={styles.tokenBox}>
              <Text style={styles.tokenLabel}>Code de recharge (20 chiffres)</Text>
              <Text style={styles.tokenValue}>{transaction.manualToken}</Text>
            </View>
          ) : null}
        </View>

        {/* Bouton Fermer */}
        <Pressable
          onPress={onClose}
          style={({ pressed }) => [styles.closeCtaBtn, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Fermer"
        >
          <Text style={styles.closeCtaText}>Fermer</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlayRoot: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 70,
    elevation: 24,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 36, 99, 0.56)',
  },
  sheet: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 16,
    paddingHorizontal: 20,
    gap: 14,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 16,
  },
  closeRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetHeaderLabel: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 22,
    color: '#0a2463',
  },
  closeBtn: {
    width: 36,
    height: 32,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  closeText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 26,
    lineHeight: 30,
    color: '#64748b',
  },
  heroBlock: {
    alignItems: 'center',
    gap: 6,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  statusText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 16,
  },
  heroAmount: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 28,
    lineHeight: 36,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  heroKwh: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    color: '#0047ab',
    fontVariant: ['tabular-nums'],
  },
  detailsCard: {
    width: '100%',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  detailLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
  },
  detailValue: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 19,
    color: '#0a2463',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  tokenBox: {
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    gap: 4,
  },
  tokenLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    color: '#64748b',
  },
  tokenValue: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 20,
    color: '#0a2463',
    letterSpacing: 0.4,
    fontVariant: ['tabular-nums'],
  },
  closeCtaBtn: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  closeCtaText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    color: '#ffffff',
  },
  pressed: {
    opacity: 0.9,
  },
});
