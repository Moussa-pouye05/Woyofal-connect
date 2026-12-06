import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import IconBackspace from '../../assets/icon-backspace.svg';

const logoDark = require('../../assets/logo-dark.png');

const DIGIT_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

/**
 * Écran Connexion · Saisie du code secret (Figma 374:11989 — 390×844)
 * - Strictement contenu dans la hauteur visible sans scroll
 * - 4 points circulaires + clavier 4×3 avec touche « OUBLIÉ ? » et lien « Code oublié ? »
 * - Validation automatique dès le 4ᵉ chiffre saisi
 */
export default function LoginScreen({
  expectedCode = '1234',
  onSuccess,
  onForgotPassword,
  topInset = 0,
  bottomInset = 0,
}) {
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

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
      </View>

      {/* Clavier 4×3 fidèle à Figma 374:11996 */}
      <View style={styles.keypad}>
        {DIGIT_ROWS.map((row, rowIdx) => (
          <View key={rowIdx} style={styles.keypadRow}>
            {row.map((digit) => (
              <Pressable
                key={digit}
                onPress={() => handleDigit(digit)}
                style={({ pressed }) => [
                  styles.digitKey,
                  pressed && styles.digitKeyPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Chiffre ${digit}`}
              >
                <Text style={styles.digitText}>{digit}</Text>
              </Pressable>
            ))}
          </View>
        ))}

        {/* Dernière rangée : OUBLIÉ ? · 0 · Supprimer */}
        <View style={styles.keypadRow}>
          <Pressable
            onPress={onForgotPassword}
            style={({ pressed }) => [
              styles.forgotKey,
              pressed && styles.digitKeyPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Code oublié"
          >
            <Text style={styles.forgotKeyText}>OUBLIÉ ?</Text>
          </Pressable>

          <Pressable
            onPress={() => handleDigit('0')}
            style={({ pressed }) => [
              styles.digitKey,
              pressed && styles.digitKeyPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Chiffre 0"
          >
            <Text style={styles.digitText}>0</Text>
          </Pressable>

          <Pressable
            onPress={handleBackspace}
            style={({ pressed }) => [
              styles.backspaceKey,
              pressed && styles.digitKeyPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Effacer"
          >
            <IconBackspace width={78} height={52} />
          </Pressable>
        </View>
      </View>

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
  keypad: {
    width: '100%',
    maxWidth: 320,
    gap: 12,
  },
  keypadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  digitKey: {
    flex: 1,
    height: 60,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d9e2ef',
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitKeyPressed: {
    backgroundColor: '#e8f0fe',
    transform: [{ scale: 0.97 }],
  },
  digitText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 26,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  forgotKey: {
    flex: 1,
    height: 60,
    borderRadius: 16,
    backgroundColor: 'transparent',
    borderWidth: 1.2,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  forgotKeyText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 14,
    color: '#3b506a',
    textAlign: 'center',
  },
  backspaceKey: {
    flex: 1,
    height: 60,
    borderRadius: 16,
    backgroundColor: '#eef2f6',
    alignItems: 'center',
    justifyContent: 'center',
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
