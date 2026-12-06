import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import IconPadlock from '../../assets/icon-padlock.svg';
import IconChevronRightGray from '../../assets/icon-chevron-right-gray.svg';
import IconFingerprintOutline from '../../assets/icon-fingerprint-outline.svg';
import BottomNavBar from '../components/BottomNavBar';

/**
 * Écran Paramètres · Sécurité du compte (Figma 374:15293 — 390×844)
 * - Modifier le mot de passe -> écran dédié
 * - Déverrouillage biométrique (Empreinte ou Face ID) avec interrupteur animé actif par défaut
 * - Bouton Déconnexion avec bottom sheet de confirmation en overlay -> écran Connexion
 * - Strictement contenu dans la hauteur visible sans scroll
 */
export default function SettingsScreen({
  biometricEnabled = true,
  onToggleBiometric,
  passwordUpdatedLabel = 'Dernière modification récente',
  onChangePasswordPress,
  onLogout,
  onSelectTab,
  topInset = 0,
  bottomInset = 0,
}) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const thumbAnim = useRef(
    new Animated.Value(biometricEnabled ? 1 : 0)
  ).current;
  const sheetAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(thumbAnim, {
      toValue: biometricEnabled ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [biometricEnabled, thumbAnim]);

  useEffect(() => {
    Animated.timing(sheetAnim, {
      toValue: showLogoutConfirm ? 1 : 0,
      duration: showLogoutConfirm ? 240 : 180,
      easing: showLogoutConfirm ? Easing.out(Easing.cubic) : Easing.in(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [showLogoutConfirm, sheetAnim]);

  const thumbTranslateX = thumbAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 22],
  });

  const trackBg = thumbAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#cbd5e1', '#0047ab'],
  });

  const sheetTranslateY = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [380, 0],
  });

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.content,
          { paddingTop: Math.max(topInset + 14, 44) },
        ]}
      >
        {/* En-tête : Titre centré */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Sécurité du compte</Text>
        </View>

        {/* Carte Paramètres de sécurité (Figma 374:15302) */}
        <View style={styles.card}>
          {/* Ligne 1 : Modifier le mot de passe */}
          <Pressable
            onPress={onChangePasswordPress}
            style={({ pressed }) => [
              styles.optionRow,
              pressed && styles.optionRowPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Modifier le mot de passe"
          >
            <View style={styles.optionLeft}>
              <IconPadlock width={24} height={24} />
              <View style={styles.optionTextCol}>
                <Text style={styles.optionTitle}>Modifier le mot de passe</Text>
                <Text style={styles.optionSubtitle}>{passwordUpdatedLabel}</Text>
              </View>
            </View>
            <IconChevronRightGray width={20} height={20} />
          </Pressable>

          <View style={styles.divider} />

          {/* Ligne 2 : Déverrouillage biométrique */}
          <Pressable
            onPress={() => onToggleBiometric?.(!biometricEnabled)}
            style={styles.optionRow}
            accessibilityRole="switch"
            accessibilityLabel="Déverrouillage biométrique"
            accessibilityState={{ checked: biometricEnabled }}
          >
            <View style={styles.optionLeft}>
              <IconFingerprintOutline width={24} height={24} />
              <View style={styles.optionTextCol}>
                <Text style={styles.optionTitle}>
                  Déverrouillage biométrique
                </Text>
                <Text style={styles.optionSubtitle}>Empreinte ou Face ID</Text>
              </View>
            </View>

            <Animated.View
              style={[styles.toggleTrack, { backgroundColor: trackBg }]}
            >
              <Animated.View
                style={[
                  styles.toggleThumb,
                  { transform: [{ translateX: thumbTranslateX }] },
                ]}
              />
            </Animated.View>
          </Pressable>
        </View>

        {/* Note de pied de section (Figma 374:15344) */}
        <Text style={styles.footerNote}>
          Vos paiements Mobile Money restent validés{'\n'}directement par votre
          opérateur.
        </Text>

        <View style={styles.spacer} />

        {/* Bouton Déconnexion */}
        <Pressable
          onPress={() => setShowLogoutConfirm(true)}
          style={({ pressed }) => [
            styles.logoutBtn,
            pressed && styles.logoutBtnPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Se déconnecter"
        >
          <Text style={styles.logoutBtnText}>Déconnexion</Text>
        </Pressable>
      </View>

      <BottomNavBar
        activeTab="parametres"
        onSelectTab={onSelectTab}
        bottomInset={bottomInset}
      />

      {/* Open Overlay · Confirmation de déconnexion */}
      {showLogoutConfirm && (
        <View style={styles.overlayRoot} pointerEvents="box-none">
          <Animated.View
            style={[styles.backdrop, { opacity: sheetAnim }]}
            pointerEvents="auto"
          >
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setShowLogoutConfirm(false)}
              accessibilityRole="button"
              accessibilityLabel="Fermer la confirmation de déconnexion"
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.sheet,
              {
                paddingBottom: Math.max(bottomInset + 16, 24),
                transform: [{ translateY: sheetTranslateY }],
              },
            ]}
          >
            <View style={styles.closeRow}>
              <Pressable
                onPress={() => setShowLogoutConfirm(false)}
                hitSlop={12}
                style={styles.closeBtn}
                accessibilityRole="button"
                accessibilityLabel="Fermer"
              >
                <Text style={styles.closeText}>×</Text>
              </Pressable>
            </View>

            <View style={styles.symbolWrap}>
              <View style={styles.symbolCircle}>
                <Text style={styles.symbolIcon}>!</Text>
              </View>
            </View>

            <Text style={styles.sheetTitle}>Se déconnecter ?</Text>
            <Text style={styles.sheetSubtitle}>
              Vous devrez saisir votre code secret pour accéder à nouveau à
              votre compte WoyofalConnect.
            </Text>

            <Pressable
              onPress={() => {
                setShowLogoutConfirm(false);
                onLogout?.();
              }}
              style={({ pressed }) => [
                styles.confirmLogoutBtn,
                pressed && styles.btnPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Oui, me déconnecter"
            >
              <Text style={styles.confirmLogoutText}>Oui, me déconnecter</Text>
            </Pressable>

            <Pressable
              onPress={() => setShowLogoutConfirm(false)}
              style={({ pressed }) => [
                styles.cancelLogoutBtn,
                pressed && styles.btnPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Annuler"
            >
              <Text style={styles.cancelLogoutText}>Annuler</Text>
            </Pressable>
          </Animated.View>
        </View>
      )}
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
    gap: 20,
  },
  headerRow: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  headerTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 19,
    lineHeight: 28,
    color: '#0a2463',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  card: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e8ecf2',
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#0d1b3e',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  optionRowPressed: {
    backgroundColor: '#f8fafc',
  },
  optionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  optionTextCol: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 21,
    color: '#0a2463',
  },
  optionSubtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#eef2f6',
  },
  toggleTrack: {
    width: 52,
    height: 30,
    borderRadius: 999,
    padding: 3,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.14,
    shadowRadius: 2,
    elevation: 2,
  },
  footerNote: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13.5,
    lineHeight: 22,
    color: '#64748b',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  spacer: {
    flex: 1,
  },
  logoutBtn: {
    width: '100%',
    height: 48,
    borderRadius: 14,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logoutBtnPressed: {
    opacity: 0.85,
  },
  logoutBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#dc2626',
  },
  overlayRoot: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 60,
    elevation: 20,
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
    paddingTop: 14,
    paddingHorizontal: 24,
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
    justifyContent: 'flex-end',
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
  symbolWrap: {
    alignItems: 'center',
  },
  symbolCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#fef2f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolIcon: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 30,
    lineHeight: 34,
    color: '#dc2626',
  },
  sheetTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 30,
    color: '#0a2463',
    textAlign: 'center',
  },
  sheetSubtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 4,
  },
  confirmLogoutBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: '#dc2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmLogoutText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#ffffff',
  },
  cancelLogoutBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelLogoutText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#0047ab',
  },
  btnPressed: {
    opacity: 0.88,
  },
});
