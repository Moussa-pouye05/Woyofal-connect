import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import IconEmptyHome from '../../assets/icon-empty-home.svg';
import BottomNavBar from '../components/BottomNavBar';

/**
 * Écran Accueil · Aucun compteur (Figma 374:12445 — 390×844)
 * Strictement contenu au-dessus de la barre de navigation fixe, sans scroll.
 */
export default function HomeEmptyScreen({
  onAddFirstMeter,
  onSelectTab,
  topInset = 0,
  bottomInset = 0,
}) {
  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.content,
          { paddingTop: Math.max(topInset, 24) },
        ]}
      >
        <View style={styles.iconCircle}>
          <IconEmptyHome width={35.67} height={31.64} />
        </View>

        <Text style={styles.title}>Aucun compteur associé</Text>
        <Text style={styles.subtitle}>
          Ajoutez votre premier compteur Woyofal pour consulter votre solde et
          recharger en quelques secondes.
        </Text>

        <Pressable
          onPress={onAddFirstMeter}
          style={({ pressed }) => [
            styles.ctaButton,
            pressed && styles.ctaButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Ajouter mon premier compteur"
        >
          <Text style={styles.ctaText}>Ajouter mon premier compteur</Text>
        </Pressable>

        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            Vous pourrez ajouter plusieurs compteurs (maison, boutique, parent).
          </Text>
        </View>
      </View>

      <BottomNavBar
        activeTab="accueil"
        onSelectTab={onSelectTab}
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
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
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
  },
  ctaButton: {
    width: '100%',
    height: 48,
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
  infoCard: {
    width: '100%',
    backgroundColor: '#e8f0fe',
    borderRadius: 12,
    padding: 16,
  },
  infoText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#0a2463',
  },
});
