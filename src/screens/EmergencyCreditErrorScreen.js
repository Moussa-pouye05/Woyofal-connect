import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * Écran Crédit d'urgence · Échec (Figma 374:12758 — 390×844)
 * - Strictement contenu dans la hauteur visible sans scroll
 */
export default function EmergencyCreditErrorScreen({
  meter,
  onBack,
  onRetry,
  onBackHome,
  topInset = 0,
  bottomInset = 0,
}) {
  const activeMeter = meter || {
    name: 'Boutique',
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(topInset + 10, 44),
          paddingBottom: Math.max(bottomInset + 20, 24),
        },
      ]}
    >
      {/* En-tête · Retour */}
      <View style={styles.headerRow}>
        <Pressable
          onPress={onBack}
          hitSlop={12}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <Text style={styles.backChevron}>‹</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Crédit d’urgence</Text>
      </View>

      {/* Résultat de la demande */}
      <View style={styles.heroBlock}>
        <View style={styles.errorBox}>
          <Text style={styles.errorCross}>×</Text>
        </View>
        <Text style={styles.title}>Crédit d’urgence échoué</Text>
        <Text style={styles.subtitle}>
          La demande de crédit d’urgence n’a pas pu aboutir sur le compteur{' '}
          {activeMeter.name}.
        </Text>
      </View>

      {/* Conseils de vérification */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Conseils de vérification</Text>

        <Text style={styles.adviceText}>
          Vérifiez qu’aucun crédit d’urgence n’est déjà en cours sur ce
          compteur.
        </Text>

        <View style={styles.divider} />

        <Text style={styles.adviceText}>
          Assurez-vous que votre compteur est joignable à distance.
        </Text>

        <View style={styles.divider} />

        <Text style={styles.adviceText}>
          Consultez votre éligibilité, puis réessayez.
        </Text>

        <View style={styles.divider} />

        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Statut de l’opération</Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusBadgeText}>Échec</Text>
          </View>
        </View>
      </View>

      <View style={styles.spacer} />

      {/* Boutons d'action */}
      <View style={styles.actionsCol}>
        <Pressable
          onPress={onRetry}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Réessayer"
        >
          <Text style={styles.primaryBtnText}>Réessayer</Text>
        </Pressable>

        <Pressable
          onPress={onBackHome}
          style={({ pressed }) => [
            styles.secondaryBtn,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Retourner à l’accueil"
        >
          <Text style={styles.secondaryBtnText}>Retourner à l’accueil</Text>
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
    backgroundColor: '#f5f7fa',
    paddingHorizontal: 16,
    gap: 16,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 40,
  },
  backBtn: {
    width: 36,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  backChevron: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 34,
    lineHeight: 38,
    color: '#0047ab',
  },
  headerTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
  },
  heroBlock: {
    alignItems: 'center',
    gap: 10,
  },
  errorBox: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: '#fef2f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorCross: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 34,
    lineHeight: 38,
    color: '#dc2626',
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
  },
  adviceText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#e2e8f0',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
  },
  statusBadge: {
    backgroundColor: '#fef2f2',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  statusBadgeText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#dc2626',
  },
  spacer: {
    flex: 1,
  },
  actionsCol: {
    gap: 12,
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
  secondaryBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#0047ab',
  },
  pressed: {
    opacity: 0.88,
  },
});
