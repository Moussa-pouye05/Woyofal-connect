import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import IconArrowLeft from '../../assets/icon-arrow-left.svg';

const logoWoyofal = require('../../assets/logo-woyofal.png');

function formatWithDots(value) {
  const num = Number(value) || 0;
  return String(Math.round(num)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatMeterWithDashes(raw = '') {
  const digits = String(raw).replace(/\D/g, '').slice(0, 11);
  const parts = [];
  if (digits.length > 0) parts.push(digits.slice(0, 4));
  if (digits.length > 4) parts.push(digits.slice(4, 8));
  if (digits.length > 8) parts.push(digits.slice(8, 11));
  return parts.join('-');
}

/**
 * Simulation Wave — Paiement facture Woyofal (Figma 374:13940)
 * Strictement contenu dans la hauteur visible sans scroll.
 * - Appui normal sur « Payer » : transmission réussie (ou erreur si compteur finit par 000).
 * - Appui long sur « Payer » : permet de tester directement l'écran « Transmission indisponible ».
 */
export default function WavePayScreen({
  meter,
  amount = 5000,
  onBack,
  onPaySuccess,
  onPayTransmissionError,
  topInset = 0,
  bottomInset = 0,
}) {
  const activeMeter = meter || {
    name: 'Maison',
    number: '45855452458',
    formattedNumber: '4585 5452 458',
  };

  const dashedMeter = formatMeterWithDashes(
    activeMeter.number || activeMeter.formattedNumber
  );

  const handlePressPay = () => {
    // Permet de déclencher l'écran d'erreur si le numéro de compteur finit par 000
    const cleanNum = String(activeMeter.number || '').replace(/\D/g, '');
    if (cleanNum.endsWith('000')) {
      onPayTransmissionError?.();
      return;
    }
    onPaySuccess?.();
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(topInset + 12, 40),
          paddingBottom: Math.max(bottomInset + 20, 32),
        },
      ]}
    >
      {/* Partie haute : Header + Facturier Woyofal + Compteur + Montant */}
      <View style={styles.topSection}>
        {/* Header Wave : flèche retour + Payer */}
        <View style={styles.headerRow}>
          <Pressable
            onPress={onBack}
            style={styles.backBtn}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Retour"
          >
            <IconArrowLeft width={30} height={30} />
          </Pressable>
          <Text style={styles.headerTitle}>Payer</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Facturier Woyofal */}
        <View style={styles.merchantRow}>
          <Image
            source={logoWoyofal}
            style={styles.woyofalLogo}
            resizeMode="contain"
            accessibilityLabel="Woyofal"
          />
          <Text style={styles.merchantName}>Woyofal</Text>
        </View>

        <View style={styles.divider} />

        {/* Informations compteur */}
        <View style={styles.infoBlock}>
          <Text style={styles.hintLabel}>Scanner pour envoyer</Text>
          <View style={styles.meterLine}>
            <Text style={styles.meterText}>{activeMeter.name}</Text>
            <Text style={styles.meterNumber}>{dashedMeter}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Montant */}
        <View style={styles.amountBlock}>
          <Text style={styles.amountLabel}>Montant</Text>
          <Text style={styles.amountValue}>{formatWithDots(amount)}</Text>
        </View>

        <View style={styles.cyanUnderline} />
      </View>

      {/* Partie basse : Paiement de facture sans frais + Bouton Payer cyan */}
      <View style={styles.bottomSection}>
        <Text style={styles.noFeeText}>Paiement de facture sans frais</Text>

        <Pressable
          onPress={handlePressPay}
          onLongPress={() => onPayTransmissionError?.()}
          delayLongPress={500}
          style={({ pressed }) => [
            styles.payButton,
            pressed && styles.payButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Payer avec Wave"
        >
          <Text style={styles.payButtonText}>Payer</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  topSection: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    marginBottom: 12,
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 22,
    lineHeight: 28,
    color: '#000000',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 44,
  },
  merchantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 10,
  },
  woyofalLogo: {
    width: 47,
    height: 47,
  },
  merchantName: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 20,
    lineHeight: 26,
    color: '#2c2a2a',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  infoBlock: {
    paddingVertical: 12,
    gap: 6,
  },
  hintLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 18,
    color: '#b6b3b3',
  },
  meterLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  meterText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 18,
    lineHeight: 24,
    color: '#000000',
  },
  meterNumber: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 18,
    lineHeight: 24,
    color: '#000000',
    fontVariant: ['tabular-nums'],
  },
  amountBlock: {
    paddingTop: 10,
    paddingBottom: 8,
    gap: 6,
  },
  amountLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 17,
    lineHeight: 22,
    color: '#1fc6f7',
  },
  amountValue: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 17,
    lineHeight: 22,
    color: '#000000',
    fontVariant: ['tabular-nums'],
  },
  cyanUnderline: {
    width: '100%',
    height: 2,
    backgroundColor: '#1fc6f7',
  },
  bottomSection: {
    width: '100%',
    alignItems: 'center',
    gap: 14,
  },
  noFeeText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 22,
    color: '#1fc6f7',
    textAlign: 'center',
  },
  payButton: {
    width: '100%',
    height: 50,
    borderRadius: 20,
    backgroundColor: '#48cbf2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  payButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  payButtonText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 20,
    color: '#ffffff',
  },
});
