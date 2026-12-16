import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import IconPadlock from '../../assets/icon-padlock.svg';
import IconChevronRightGray from '../../assets/icon-chevron-right-gray.svg';
import IconFingerprintOutline from '../../assets/icon-fingerprint-outline.svg';
import IconBell from '../../assets/icon-bell.svg';
import BottomNavBar from '../components/BottomNavBar';
import BottomSheetModal from '../components/BottomSheetModal';
import BoutonPrincipal from '../components/BoutonPrincipal';
import {
  authenticateWithBiometrics,
  getBiometricStatus,
} from '../utils/biometricAuth';
import {
  requestNotificationPermission,
  scheduleTestReminder,
} from '../utils/localNotifications';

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
  remindersEnabled = true,
  onToggleReminders,
  primaryMeter = null,
  passwordUpdatedLabel = 'Dernière modification récente',
  onChangePasswordPress,
  onLogout,
  onSelectTab,
  topInset = 0,
  bottomInset = 0,
}) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [biometricStatus, setBiometricStatus] = useState({
    available: true,
    label: 'Empreinte ou Face ID',
    reason: '',
  });
  const [biometricNotice, setBiometricNotice] = useState('');
  const [reminderFeedback, setReminderFeedback] = useState('');
  const [checkingBiometric, setCheckingBiometric] = useState(false);
  const [checkingReminder, setCheckingReminder] = useState(false);
  const thumbAnim = useRef(
    new Animated.Value(biometricEnabled ? 1 : 0)
  ).current;
  const reminderThumbAnim = useRef(
    new Animated.Value(remindersEnabled ? 1 : 0)
  ).current;

  useEffect(() => {
    Animated.timing(reminderThumbAnim, {
      toValue: remindersEnabled ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [remindersEnabled, reminderThumbAnim]);

  const handleToggleRemindersPress = async () => {
    if (checkingReminder) return;
    setReminderFeedback('');

    if (remindersEnabled) {
      onToggleReminders?.(false);
      return;
    }

    setCheckingReminder(true);
    try {
      const perm = await requestNotificationPermission();
      if (!perm.granted) {
        setReminderFeedback(
          'Autorisez les notifications dans les réglages du téléphone pour activer les rappels.'
        );
        return;
      }
      onToggleReminders?.(true);
      setReminderFeedback('Rappels hors application activés.');
    } finally {
      setCheckingReminder(false);
    }
  };

  const handleTestReminderPress = async () => {
    setReminderFeedback('');
    const result = await scheduleTestReminder(primaryMeter);
    setReminderFeedback(result.message);
  };

  useEffect(() => {
    let mounted = true;
    getBiometricStatus().then((status) => {
      if (mounted) {
        setBiometricStatus(status);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleToggleBiometricPress = async () => {
    if (checkingBiometric) return;
    setBiometricNotice('');

    // Désactivation immédiate sans re-demander la biométrie
    if (biometricEnabled) {
      onToggleBiometric?.(false);
      return;
    }

    setCheckingBiometric(true);
    try {
      const status = await getBiometricStatus();
      setBiometricStatus(status);
      if (!status.available) {
        setBiometricNotice(
          status.reason || 'La biométrie n’est pas disponible sur cet appareil.'
        );
        return;
      }

      const authResult = await authenticateWithBiometrics({
        promptMessage: 'Activer le déverrouillage biométrique',
        cancelLabel: 'Annuler',
      });
      if (authResult.success) {
        onToggleBiometric?.(true);
      } else if (!authResult.cancelled && authResult.message) {
        setBiometricNotice(authResult.message);
      }
    } finally {
      setCheckingBiometric(false);
    }
  };

  useEffect(() => {
    Animated.timing(thumbAnim, {
      toValue: biometricEnabled ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [biometricEnabled, thumbAnim]);

  const thumbTranslateX = thumbAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 22],
  });

  const trackBg = thumbAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#cbd5e1', '#0047ab'],
  });

  const reminderThumbTranslateX = reminderThumbAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 22],
  });

  const reminderTrackBg = reminderThumbAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#cbd5e1', '#0047ab'],
  });

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.content,
          { paddingTop: Math.max(topInset + 14, 44) },
        ]}
      >
        {/* En-tête : Titre centré (fixe) */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Sécurité du compte</Text>
        </View>

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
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
            onPress={handleToggleBiometricPress}
            disabled={checkingBiometric}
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
                <Text style={styles.optionSubtitle}>
                  {biometricStatus.available
                    ? biometricStatus.label
                    : 'Non configuré sur cet appareil'}
                </Text>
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

          <View style={styles.divider} />

          {/* Ligne 3 : Rappels hors application (Notifications) */}
          <Pressable
            onPress={handleToggleRemindersPress}
            disabled={checkingReminder}
            style={styles.optionRow}
            accessibilityRole="switch"
            accessibilityLabel="Rappels hors application"
            accessibilityState={{ checked: remindersEnabled }}
          >
            <View style={styles.optionLeft}>
              <IconBell width={22} height={22} />
              <View style={styles.optionTextCol}>
                <Text style={styles.optionTitle}>
                  Rappels crédit faible
                </Text>
                <Text style={styles.optionSubtitle}>
                  Alertes hors appli : 15, 10 et 5 kWh
                </Text>
              </View>
            </View>

            <Animated.View
              style={[styles.toggleTrack, { backgroundColor: reminderTrackBg }]}
            >
              <Animated.View
                style={[
                  styles.toggleThumb,
                  { transform: [{ translateX: reminderThumbTranslateX }] },
                ]}
              />
            </Animated.View>
          </Pressable>
        </View>

        <Pressable
          onPress={handleTestReminderPress}
          hitSlop={8}
          style={({ pressed }) => [
            styles.testReminderBtn,
            pressed && { opacity: 0.72 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Tester un rappel de notification dans 5 secondes"
        >
          <Text style={styles.testReminderText}>
            Tester un rappel crédit faible (dans 5 s)
          </Text>
        </Pressable>

        {Boolean(biometricNotice || reminderFeedback) && (
          <View style={styles.biometricNoticeBox} accessibilityRole="alert">
            <Text style={styles.biometricNoticeText}>
              {reminderFeedback || biometricNotice}
            </Text>
          </View>
        )}

        {/* Note de pied de section (Figma 374:15344) */}
        <Text style={styles.footerNote}>
          Vos paiements Mobile Money restent validés{'\n'}directement par votre
          opérateur.
        </Text>

        <View style={styles.spacer} />

        {/* Bouton Déconnexion */}
        <BoutonPrincipal
          label="Déconnexion"
          variant="danger"
          fullWidth
          onPress={() => setShowLogoutConfirm(true)}
          accessibilityLabel="Se déconnecter"
          style={styles.logoutBtn}
        />
        </ScrollView>
      </View>

      <BottomNavBar
        activeTab="parametres"
        onSelectTab={onSelectTab}
        bottomInset={bottomInset}
      />

      {/* Open Overlay · Confirmation de déconnexion */}
      <BottomSheetModal
        visible={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        animationMode="dissolve"
        backdropAccessibilityLabel="Fermer la confirmation de déconnexion"
        sheetStyle={[
          styles.sheet,
          { paddingBottom: Math.max(bottomInset + 16, 24) },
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

        <BoutonPrincipal
          label="Oui, me déconnecter"
          variant="danger"
          fullWidth
          onPress={() => {
            setShowLogoutConfirm(false);
            onLogout?.();
          }}
        />

        <BoutonPrincipal
          label="Annuler"
          variant="secondaire"
          fullWidth
          onPress={() => setShowLogoutConfirm(false)}
        />
      </BottomSheetModal>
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
  biometricNoticeBox: {
    width: '100%',
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  testReminderBtn: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#e8f0fe',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  testReminderText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 12.5,
    lineHeight: 17,
    color: '#0047ab',
  },
  biometricNoticeText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12.5,
    lineHeight: 18,
    color: '#92400e',
    textAlign: 'center',
  },
  spacer: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    gap: 16,
    paddingBottom: 4,
  },
  logoutBtn: {
    marginBottom: 20,
  },
  sheet: {
    paddingTop: 14,
    paddingHorizontal: 24,
    gap: 14,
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
});
