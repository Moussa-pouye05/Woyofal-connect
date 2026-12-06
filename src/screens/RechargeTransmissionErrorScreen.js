import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatFcfa } from '../utils/formatters';

/**
 * Écran Recharge · Transmission indisponible (Figma 374:12615 — 390×844)
 * Strictement contenu dans la hauteur visible sans scroll.
 */
export default function RechargeTransmissionErrorScreen({
  receipt,
  onBackHome,
  topInset = 0,
  bottomInset = 0,
}) {
  const [copied, setCopied] = useState(false);

  const data = receipt || {
    amount: 5000,
    meterName: 'Maison',
    meterFormattedNumber: '0000 0000 000',
    methodLabel: 'Wave',
    referenceId: 'TC-455888',
    manualToken: '4821 9034 1176 5520 8419',
  };

  const handleCopyCode = async () => {
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(data.manualToken || data.referenceId);
      }
    } catch {
      // Fallback silencieux si le presse-papiers navigateur est restreint
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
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
        {/* Pastille d'alerte ambre */}
        <View style={styles.alertCircle}>
          <Text style={styles.alertBang}>!</Text>
        </View>

        <Text style={styles.title}>Transmission indisponible</Text>
        <Text style={styles.subtitle}>
          {'Chargement automatique indisponible.\nSaisir le code ci-dessous sur votre compteur'}
        </Text>

        {/* Carte détails de la recharge */}
        <View style={styles.detailsCard}>
          <View style={styles.warningBanner}>
            <Text style={styles.warningBannerText}>Crédit non confirmé</Text>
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
              <Text style={styles.detailLabel}>Montant</Text>
              <Text style={[styles.detailValueSingle, styles.tabular]}>
                {formatFcfa(data.amount)} FCFA · {data.methodLabel}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Référence</Text>
              <Text style={[styles.detailValueSingle, styles.tabular]}>
                {data.referenceId}
              </Text>
            </View>
          </View>

          {/* Bouton secondaire Copier le code */}
          <Pressable
            onPress={handleCopyCode}
            style={({ pressed }) => [
              styles.copyButton,
              copied && styles.copyButtonCopied,
              pressed && styles.copyButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Copier le code"
          >
            <Text style={styles.copyButtonText}>
              {copied ? 'Code copié ✓' : 'Copier le code'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Bouton principal Retour à l'accueil */}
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
  alertCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#fef3c7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  alertBang: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 40,
    lineHeight: 48,
    color: '#d97706',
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
  },
  detailsCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 16,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 2,
  },
  warningBanner: {
    width: '100%',
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    padding: 12,
  },
  warningBannerText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#d97706',
  },
  rowsBlock: {
    gap: 12,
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
  copyButton: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyButtonCopied: {
    backgroundColor: '#e8f0fe',
  },
  copyButtonPressed: {
    opacity: 0.85,
  },
  copyButtonText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    color: '#0047ab',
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
