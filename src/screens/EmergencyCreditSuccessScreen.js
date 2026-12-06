import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * Écran Crédit d'urgence · Activé (Figma 374:12881 — 390×844)
 * - Affiché après le chargement de 3 secondes
 * - Strictement contenu dans la hauteur visible sans scroll
 */
export default function EmergencyCreditSuccessScreen({
  receipt,
  onBackHome,
  topInset = 0,
  bottomInset = 0,
}) {
  const data = receipt || {
    meterName: 'Boutique',
    meterFormattedNumber: '0000 0000 000',
    dateLabel: '27 nov. 2026 à 13:23',
    referenceId: 'TC-455888',
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(topInset + 36, 68),
          paddingBottom: Math.max(bottomInset + 20, 28),
        },
      ]}
    >
      {/* En-tête de succès */}
      <View style={styles.heroBlock}>
        <View style={styles.successCircle}>
          <Text style={styles.successCheck}>✓</Text>
        </View>
        <Text style={styles.title}>Crédit d’urgence activé</Text>
        <Text style={styles.subtitle}>
          Le crédit d’urgence a été transmis automatiquement à votre compteur.
        </Text>
      </View>

      {/* Fiche de suivi */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Fiche de suivi</Text>

        <View style={styles.statusBanner}>
          <Text style={styles.statusBannerText}>Activé à distance</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Compteur</Text>
          <Text style={styles.infoValue}>{data.meterName}</Text>
        </View>

        <Text style={styles.meterNumber}>N° {data.meterFormattedNumber}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Statut</Text>
          <Text style={styles.infoValue}>Activé</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Date et heure</Text>
          <Text style={styles.infoValue}>{data.dateLabel}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Référence</Text>
          <Text style={styles.infoValue}>{data.referenceId}</Text>
        </View>
      </View>

      <View style={styles.spacer} />

      {/* Bouton Retourner à l'accueil */}
      <Pressable
        onPress={onBackHome}
        style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Retourner à l’accueil"
      >
        <Text style={styles.primaryBtnText}>Retourner à l’accueil</Text>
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
    gap: 16,
    overflow: 'hidden',
  },
  heroBlock: {
    alignItems: 'center',
    gap: 12,
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successCheck: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 32,
    lineHeight: 38,
    color: '#16a34a',
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 32,
    color: '#0a2463',
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  card: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  cardTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
    textAlign: 'center',
  },
  statusBanner: {
    width: '100%',
    backgroundColor: '#dcfce7',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBannerText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
    color: '#16a34a',
    textAlign: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  infoLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
  },
  infoValue: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 19,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  meterNumber: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  spacer: {
    flex: 1,
  },
  primaryBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#ffffff',
  },
  pressed: {
    opacity: 0.9,
  },
});
