import React, { useEffect, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  authenticateWithBiometrics,
  getBiometricStatus,
} from '../utils/biometricAuth';

const wavePenguin = require('../../assets/wave-penguin.png');
const iconFingerprint = require('../../assets/icon-fingerprint.png');

const WAVE_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

/**
 * Simulation Wave — Déverrouillage par code secret (Figma 374:13957)
 * Strictement contenu dans la hauteur visible sans scroll.
 */
export default function WaveUnlockScreen({
  onUnlocked,
  onCancel,
  topInset = 0,
  bottomInset = 0,
}) {
  const [pin, setPin] = useState('');
  const [biometricMessage, setBiometricMessage] = useState('');

  const handleDigit = (d) => {
    setBiometricMessage('');
    setPin((prev) => {
      if (prev.length >= 4) return prev;
      const next = prev + d;
      if (next.length === 4) {
        setTimeout(() => onUnlocked?.(), 180);
      }
      return next;
    });
  };

  const handleBackspace = () => {
    setBiometricMessage('');
    setPin((prev) => prev.slice(0, -1));
  };

  const handleFingerprintPress = async () => {
    setBiometricMessage('');
    const status = await getBiometricStatus();
    if (!status.available) {
      setBiometricMessage(
        'Biométrie indisponible. Saisissez votre code à 4 chiffres.'
      );
      return;
    }
    const result = await authenticateWithBiometrics({
      promptMessage: 'Déverrouiller Wave',
      cancelLabel: 'Code secret',
    });
    if (result.success) {
      onUnlocked?.();
    } else if (!result.cancelled && result.message) {
      setBiometricMessage(result.message);
    }
  };

  // Support clavier physique sur Web
  useEffect(() => {
    if (Platform.OS !== 'web') return undefined;
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        onCancel?.();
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
          paddingTop: Math.max(topInset + 24, 56),
          paddingBottom: Math.max(bottomInset + 24, 36),
        },
      ]}
    >
      {/* Partie haute : Logo pingouin Wave + message + 4 points */}
      <View style={styles.topSection}>
        <Image
          source={wavePenguin}
          style={styles.penguin}
          resizeMode="contain"
          accessibilityLabel="Wave"
        />

        <Text style={styles.prompt}>
          Votre code secret est requis pour{'\n'}déverrouiller
        </Text>

        <View
          style={styles.dotsRow}
          accessibilityLabel={`Code Wave : ${pin.length} chiffres saisis sur 4`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <View
                key={idx}
                style={[styles.dot, filled && styles.dotFilled]}
              />
            );
          })}
        </View>

        {Boolean(biometricMessage) && (
          <Text style={styles.biometricErrorText} accessibilityRole="alert">
            {biometricMessage}
          </Text>
        )}
      </View>

      {/* Clavier numérique Wave épuré */}
      <View style={styles.keypad}>
        {WAVE_ROWS.map((row, rowIdx) => (
          <View key={rowIdx} style={styles.keyRow}>
            {row.map((digit) => (
              <Pressable
                key={digit}
                onPress={() => handleDigit(digit)}
                style={({ pressed }) => [
                  styles.keyBtn,
                  pressed && styles.keyBtnPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Chiffre ${digit}`}
              >
                <Text style={styles.keyText}>{digit}</Text>
              </Pressable>
            ))}
          </View>
        ))}

        <View style={styles.keyRow}>
          <Pressable
            onPress={onCancel}
            style={({ pressed }) => [
              styles.keyBtn,
              pressed && styles.keyBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Oublié ou annuler"
          >
            <Text style={styles.forgotText}>OUBLIÉ ?</Text>
          </Pressable>

          <Pressable
            onPress={() => handleDigit('0')}
            style={({ pressed }) => [
              styles.keyBtn,
              pressed && styles.keyBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Chiffre 0"
          >
            <Text style={styles.keyText}>0</Text>
          </Pressable>

          <Pressable
            onPress={pin.length > 0 ? handleBackspace : handleFingerprintPress}
            style={({ pressed }) => [
              styles.keyBtn,
              pressed && styles.keyBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={
              pin.length > 0
                ? 'Effacer le dernier chiffre'
                : 'Déverrouiller par empreinte'
            }
          >
            {pin.length > 0 ? (
              <Text style={styles.backspaceText}>⌫</Text>
            ) : (
              <Image
                source={iconFingerprint}
                style={styles.fingerprintIcon}
                resizeMode="contain"
              />
            )}
          </Pressable>
        </View>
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
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
  },
  topSection: {
    width: '100%',
    alignItems: 'center',
    marginTop: 24,
  },
  penguin: {
    width: 63,
    height: 93,
    marginBottom: 48,
  },
  prompt: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 17,
    lineHeight: 24,
    color: 'rgba(10, 9, 9, 0.92)',
    textAlign: 'center',
    marginBottom: 40,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  dot: {
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: '#89c4d7',
  },
  dotFilled: {
    backgroundColor: '#1fc6f7',
  },
  biometricErrorText: {
    marginTop: 14,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 17,
    color: '#dc2626',
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  keypad: {
    width: '100%',
    maxWidth: 320,
    gap: 8,
  },
  keyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  keyBtn: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyBtnPressed: {
    backgroundColor: '#f1f5f9',
  },
  keyText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 28,
    lineHeight: 34,
    color: '#000000',
    fontVariant: ['tabular-nums'],
  },
  forgotText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#000000',
  },
  backspaceText: {
    fontSize: 22,
    color: '#000000',
  },
  fingerprintIcon: {
    width: 24,
    height: 24,
  },
});
