import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import IconFingerprintOutline from '../../assets/icon-fingerprint-outline.svg';
import NumericKeypad from '../components/NumericKeypad';
import {
  authenticateWithBiometrics,
  getBiometricStatus,
} from '../utils/biometricAuth';

const logoDark = require('../../assets/logo-dark.png');

/**
 * Écran Connexion · Saisie du code secret (Figma 374:11989 — 390×844)
 * - Strictement contenu dans la hauteur visible sans scroll
 * - 4 points circulaires + clavier 4×3 avec touche « OUBLIÉ ? » et lien « Code oublié ? »
 * - Validation automatique dès le 4ᵉ chiffre saisi
 */
export default function LoginScreen({
  expectedCode = '1234',
  biometricEnabled = true,
  onSuccess,
  onForgotPassword,
  topInset = 0,
  bottomInset = 0,
}) {
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [biometricStatus, setBiometricStatus] = useState({
    available: false,
    label: 'Empreinte ou Face ID',
  });
  const [isAuthenticatingBiometric, setIsAuthenticatingBiometric] =
    useState(false);
  const resetTimerRef = useRef(null);
  const autoPromptedRef = useRef(false);
  const biometricBusyRef = useRef(false);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleBiometricUnlock = useCallback(async () => {
    if (!biometricEnabled || biometricBusyRef.current) return;
    biometricBusyRef.current = true;
    setIsAuthenticatingBiometric(true);
    setErrorMessage('');

    try {
      const result = await authenticateWithBiometrics({
        promptMessage: 'Déverrouiller WoyofalConnect',
        cancelLabel: 'Utiliser le code',
      });
      if (result.success) {
        onSuccess?.();
      } else if (!result.cancelled && result.message) {
        setErrorMessage(result.message);
      }
    } finally {
      biometricBusyRef.current = false;
      setIsAuthenticatingBiometric(false);
    }
  }, [biometricEnabled, onSuccess]);

  useEffect(() => {
    let mounted = true;
    let autoTimer = null;

    if (!biometricEnabled) {
      setBiometricStatus({ available: false, label: 'Empreinte ou Face ID' });
      return undefined;
    }

    getBiometricStatus().then((status) => {
      if (!mounted) return;
      setBiometricStatus(status);

      // Sur mobile natif, propose automatiquement la biométrie à l'ouverture
      if (
        Platform.OS !== 'web' &&
        status.available &&
        !autoPromptedRef.current
      ) {
        autoPromptedRef.current = true;
        autoTimer = setTimeout(() => {
          if (mounted) {
            handleBiometricUnlock();
          }
        }, 360);
      }
    });

    return () => {
      mounted = false;
      if (autoTimer) clearTimeout(autoTimer);
    };
  }, [biometricEnabled, handleBiometricUnlock]);

  const verifyCode = (nextCode) => {
    const validCode = expectedCode || '1234';
    if (nextCode === validCode) {
      setErrorMessage('');
      onSuccess?.();
      return;
    }

    setErrorMessage('Code secret incorrect. Réessayez ou touchez « Code oublié ? ».');
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => {
      setCode('');
    }, 500);
  };

  const handleDigit = (digit) => {
    if (code.length >= 4) return;
    setErrorMessage('');
    const next = `${code}${digit}`;
    setCode(next);
    if (next.length === 4) {
      verifyCode(next);
    }
  };

  const handleBackspace = () => {
    setErrorMessage('');
    setCode((prev) => prev.slice(0, -1));
  };

  // Support clavier physique sur Web
  useEffect(() => {
    if (Platform.OS !== 'web') return undefined;
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(topInset + 18, 44),
          paddingBottom: Math.max(bottomInset + 20, 28),
        },
      ]}
    >
      {/* Titre marque en haut */}
      <Text style={styles.brandTitle}>WoyofalConnect</Text>

      {/* Logo + invitation + 4 points */}
      <View style={styles.heroSection}>
        <Image
          source={logoDark}
          style={styles.logoImage}
          resizeMode="contain"
          accessibilityLabel="Logo WoyofalConnect"
        />

        <Text style={styles.promptText}>Entrez votre code secret</Text>

        <View
          style={styles.dotsRow}
          accessibilityLabel={`Code secret : ${code.length} chiffres saisis sur 4`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const isFilled = idx < code.length;
            return (
              <View
                key={idx}
                style={[
                  styles.dot,
                  isFilled && styles.dotFilled,
                  Boolean(errorMessage) && styles.dotError,
                ]}
              />
            );
          })}
        </View>

        <View style={styles.errorSlot}>
          {errorMessage ? (
            <Text style={styles.errorText} accessibilityRole="alert">
              {errorMessage}
            </Text>
          ) : null}
        </View>

        {biometricEnabled && biometricStatus.available && (
          <Pressable
            onPress={handleBiometricUnlock}
            disabled={isAuthenticatingBiometric}
            hitSlop={8}
            style={({ pressed }) => [
              styles.biometricBtn,
              (pressed || isAuthenticatingBiometric) && styles.biometricBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Déverrouiller par ${biometricStatus.label}`}
          >
            <IconFingerprintOutline width={18} height={18} />
            <Text style={styles.biometricBtnText}>
              {isAuthenticatingBiometric
                ? 'Vérification…'
                : biometricStatus.label}
            </Text>
          </Pressable>
        )}
      </View>

      {/* Clavier numérique partagé (identique à la page Inscription) */}
      <NumericKeypad
        onDigit={handleDigit}
        onBackspace={handleBackspace}
        leftActionLabel="OUBLIÉ ?"
        onLeftAction={onForgotPassword}
      />

      {/* Lien Code oublié ? en bas */}
      <Pressable
        onPress={onForgotPassword}
        hitSlop={10}
        style={styles.bottomLinkBtn}
        accessibilityRole="button"
        accessibilityLabel="Code oublié ?"
      >
        <Text style={styles.bottomLinkText}>Code oublié ?</Text>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  brandTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 26,
    color: '#0a2463',
    textAlign: 'center',
  },
  heroSection: {
    width: '100%',
    alignItems: 'center',
    gap: 14,
  },
  logoImage: {
    width: 113.5,
    height: 59.5,
    marginBottom: 14,
  },
  promptText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginTop: 4,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#0047ab',
    backgroundColor: 'transparent',
  },
  dotFilled: {
    backgroundColor: '#0047ab',
  },
  dotError: {
    borderColor: '#dc2626',
    backgroundColor: '#fee2e2',
  },
  errorSlot: {
    minHeight: 22,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  errorText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 17,
    color: '#dc2626',
    textAlign: 'center',
  },
  biometricBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#e8f0fe',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  biometricBtnPressed: {
    opacity: 0.72,
  },
  biometricBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 17,
    color: '#0047ab',
    includeFontPadding: false,
  },
  bottomLinkBtn: {
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomLinkText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 19,
    color: '#0047ab',
    textAlign: 'center',
  },
});
