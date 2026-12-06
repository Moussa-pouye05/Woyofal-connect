import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { formatFcfa } from '../utils/formatters';

/**
 * Écran de chargement (3 secondes) après validation du paiement Wave
 * avant l'affichage du résultat (Recharge réussie / Transmission indisponible).
 * Strictement contenu dans 390×844 sans scroll.
 */
export default function RechargeProcessingScreen({
  meter,
  amount = 5000,
  methodLabel = 'Wave',
  topInset = 0,
  bottomInset = 0,
}) {
  const activeMeter = meter || {
    name: 'Maison',
    formattedNumber: '0000 0000 000',
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(topInset + 24, 48),
          paddingBottom: Math.max(bottomInset + 24, 32),
        },
      ]}
      accessibilityRole="progressbar"
      accessibilityLabel="Traitement du paiement en cours"
    >
      <View style={styles.loaderCircle}>
        <ActivityIndicator size="large" color="#0047ab" />
      </View>

      <Text style={styles.title}>Traitement en cours…</Text>
      <Text style={styles.subtitle}>
        Paiement {methodLabel} confirmé. Transmission automatique du crédit vers
        votre compteur…
      </Text>

      <View style={styles.summaryCard}>
        <Text style={styles.amount}>{formatFcfa(amount)} FCFA</Text>
        <Text style={styles.meterInfo}>
          {activeMeter.name} · N° {activeMeter.formattedNumber}
        </Text>
      </View>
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
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    overflow: 'hidden',
  },
  loaderCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 30,
    color: '#0a2463',
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  summaryCard: {
    width: '100%',
    marginTop: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 4,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  amount: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 32,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  meterInfo: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
});
