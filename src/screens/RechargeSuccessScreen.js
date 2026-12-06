import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import IconSuccessCheck from '../../assets/icon-success-check.svg';
import { formatFcfa } from '../utils/formatters';

/**
 * Écran Recharge · Réussie (Figma 374:12588 — 390×844)
 * Strictement contenu dans la hauteur visible sans scroll.
 */
export default function RechargeSuccessScreen({
  receipt,
  onBackHome,
  topInset = 0,
  bottomInset = 0,
}) {
  const data = receipt || {
    amount: 5000,
    kwhAdded: '38,5',
    meterName: 'Maison',
    meterFormattedNumber: '0000 0000 000',
    methodLabel: 'Wave',
    dateLabel: '5 déc. 2026 à 18:00',
    transactionId: 'TX-452566',
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(topInset + 24, 48),
          paddingBottom: Math.max(bottomInset + 20, 28),
        },
      ]}
    >
      <View style={styles.mainContent}>
        {/* Pastille verte de confirmation */}
        <View style={styles.successCircle}>
          <IconSuccessCheck width={44} height={44} />
        </View>

        <Text style={styles.title}>Recharge réussie</Text>
        <Text style={styles.subtitle}>
          Le crédit a été chargé automatiquement sur votre compteur.
        </Text>

        {/* Carte reçu de la recharge */}
        <View style={styles.receiptCard}>
          <Text style={styles.amountText}>
            {formatFcfa(data.amount)} FCFA
          </Text>
          <Text style={styles.kwhAddedText}>
            + {data.kwhAdded} kWh ajoutés
          </Text>

          <View style={styles.badgeWrap}>
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>Crédit chargé</Text>
            </View>
          </View>

          <View style={styles.rowsBlock}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Compteur</Text>
              <View style={styles.detailValueCol}>
                <Text style={styles.detailValue}>{data.meterName}</Text>
                <Text style={[styles.detailValue, styles.tabular]}>
                  N° {data.meterFormattedNumber}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Moyen de paiement</Text>
              <Text style={styles.detailValueSingle}>{data.methodLabel}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date et heure</Text>
              <Text style={[styles.detailValueSingle, styles.tabular]}>
                {data.dateLabel}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>N° de transaction</Text>
              <Text style={[styles.detailValueSingle, styles.tabular]}>
                {data.transactionId}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Bouton Retour à l'accueil */}
      <Pressable
        onPress={onBackHome}
        style={({ pressed }) => [
          styles.ctaButton,
          pressed && styles.ctaButtonPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Retour à l’accueil"
      >
        <Text style={styles.ctaText}>Retour à l’accueil</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f7fa',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
  },
  mainContent: {
    width: '100%',
    alignItems: 'center',
  },
  successCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 32,
    color: '#0a2463',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  receiptCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 2,
  },
  amountText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 32,
    lineHeight: 40,
    color: '#0a2463',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  kwhAddedText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 24,
    color: '#16a34a',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  badgeWrap: {
    alignItems: 'center',
    marginBottom: 4,
  },
  statusBadge: {
    backgroundColor: '#15803d',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  statusBadgeText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 13,
    color: '#ffffff',
  },
  rowsBlock: {
    gap: 12,
    marginTop: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  detailLabel: {
    width: 136,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
  },
  detailValueCol: {
    flex: 1,
  },
  detailValue: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#0a2463',
  },
  detailValueSingle: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#0a2463',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  ctaButton: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    backgroundColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  ctaText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    color: '#ffffff',
  },
});
