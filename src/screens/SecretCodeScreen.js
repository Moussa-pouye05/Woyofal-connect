import React, { useEffect, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import NumericKeypad from '../components/NumericKeypad';

const logoDark = require('../../assets/logo-dark.png');

/**
 * Étape 3 — Création et confirmation du code secret à 4 chiffres (Figma 374:12125)
 * Affiché UNIQUEMENT après validation du code OTP. Strictement sans scroll.
 */
export default function SecretCodeScreen({
  mode = 'register', // 'register' | 'reset'
  onComplete,
  topInset = 0,
  bottomInset = 0,
}) {
  const [phase, setPhase] = useState('create'); // 'create' | 'confirm'
  const [firstCode, setFirstCode] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [revealCode, setRevealCode] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const currentCode = phase === 'create' ? firstCode : confirmCode;
  const isComplete = currentCode.length === 4;

  const handleDigit = (d) => {
    setErrorMessage('');
    if (phase === 'create') {
      setFirstCode((prev) => (prev.length < 4 ? prev + d : prev));
    } else {
      setConfirmCode((prev) => (prev.length < 4 ? prev + d : prev));
    }
  };

  const handleBackspace = () => {
    setErrorMessage('');
    if (phase === 'create') {
      setFirstCode((prev) => prev.slice(0, -1));
    } else {
      setConfirmCode((prev) => prev.slice(0, -1));
    }
  };

  const handlePrimaryAction = () => {
    if (!isComplete) return;

    if (phase === 'create') {
      setPhase('confirm');
      setConfirmCode('');
      setErrorMessage('');
      return;
    }

    if (confirmCode !== firstCode) {
      setErrorMessage(
        'Les codes secrets ne correspondent pas. Veuillez réessayer.'
      );
      setConfirmCode('');
      return;
    }

    onComplete(firstCode);
  };

  const handleBackToCreate = () => {
    setPhase('create');
    setFirstCode('');
    setConfirmCode('');
    setErrorMessage('');
  };

  useEffect(() => {
    if (Platform.OS !== 'web') return undefined;
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Enter' && currentCode.length === 4) {
        handlePrimaryAction();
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
          paddingTop: Math.max(topInset + 16, 36),
          paddingBottom: Math.max(bottomInset + 16, 24),
        },
      ]}
    >
      {/* Partie haute : Logo + titre + points PIN */}
      <View style={styles.topSection}>
        <View style={styles.brandBlock}>
          <Image
            source={logoDark}
            style={styles.logoImage}
            resizeMode="contain"
            accessibilityLabel="Logo WoyofalConnect"
          />
          <Text style={styles.brandName}>WoyofalConnect</Text>
        </View>

        <View style={styles.headerBlock}>
          <Text style={styles.title}>
            {mode === 'reset'
              ? phase === 'create'
                ? 'Nouveau code secret'
                : 'Confirmez votre nouveau code'
              : phase === 'create'
                ? 'Créez votre code secret'
                : 'Confirmez votre code secret'}
          </Text>
          <Text style={styles.subtitle}>
            {mode === 'reset'
              ? phase === 'create'
                ? 'Créez un nouveau code personnel à 4 chiffres'
                : 'Saisissez à nouveau vos 4 chiffres pour valider'
              : phase === 'create'
                ? 'Choisissez un code personnel à 4 chiffres'
                : 'Saisissez à nouveau vos 4 chiffres pour valider'}
          </Text>
        </View>

        <View
          style={styles.dotsRow}
          accessibilityLabel={`Code secret : ${currentCode.length} chiffres saisis sur 4`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < currentCode.length;
            const digit = currentCode[idx] || '';

            if (revealCode) {
              return (
                <View
                  key={idx}
                  style={[
                    styles.revealedSlot,
                    filled && styles.revealedSlotFilled,
                    errorMessage && styles.revealedSlotError,
                  ]}
                >
                  <Text style={styles.revealedDigit}>{digit}</Text>
                </View>
              );
            }

            return (
              <View
                key={idx}
                style={[
                  styles.dot,
                  filled && styles.dotFilled,
                  errorMessage && styles.dotError,
                ]}
              />
            );
          })}
        </View>

        <View style={styles.helperRow}>
          <Pressable
            onPress={() => setRevealCode((v) => !v)}
            style={styles.helperBtn}
            accessibilityRole="button"
            accessibilityLabel={revealCode ? 'Masquer le code' : 'Afficher le code'}
          >
            <Text style={styles.helperText}>
              {revealCode ? 'Masquer le code' : 'Afficher le code'}
            </Text>
          </Pressable>

          {phase === 'confirm' && (
            <Pressable
              onPress={handleBackToCreate}
              style={styles.helperBtn}
              accessibilityRole="button"
              accessibilityLabel="Modifier le code"
            >
              <Text style={styles.helperSecondaryText}>Modifier</Text>
            </Pressable>
          )}
        </View>

        {Boolean(errorMessage) && (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}
      </View>

      {/* Partie basse : Clavier compact + bouton */}
      <View style={styles.bottomSection}>
        <NumericKeypad onDigit={handleDigit} onBackspace={handleBackspace} />

        <Pressable
          onPress={handlePrimaryAction}
          disabled={!isComplete}
          style={({ pressed }) => [
            styles.ctaButton,
            !isComplete && styles.ctaButtonDisabled,
            isComplete && pressed && styles.ctaButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityState={{ disabled: !isComplete }}
        >
          <Text style={styles.ctaText}>
            {phase === 'create' ? 'Suivant' : 'Créer mon compte'}
          </Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
  },
  topSection: {
    width: '100%',
    alignItems: 'center',
  },
  brandBlock: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logoImage: {
    width: 102,
    height: 54,
    transform: [{ rotate: '2.39deg' }],
  },
  brandName: {
    marginTop: 12,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
    textAlign: 'center',
  },
  headerBlock: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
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
    marginTop: 4,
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
    minHeight: 40,
    marginBottom: 8,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.75,
    borderColor: '#0047ab',
    backgroundColor: 'transparent',
  },
  dotFilled: {
    backgroundColor: '#0047ab',
  },
  dotError: {
    borderColor: '#dc2626',
  },
  revealedSlot: {
    width: 36,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  revealedSlotFilled: {
    borderColor: '#0047ab',
  },
  revealedSlotError: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  revealedDigit: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 20,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  helperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  helperBtn: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  helperText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: '#0047ab',
  },
  helperSecondaryText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: '#64748b',
  },
  errorBanner: {
    width: '100%',
    maxWidth: 328,
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  errorText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12.5,
    lineHeight: 17,
    color: '#dc2626',
    textAlign: 'center',
  },
  bottomSection: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
  ctaButton: {
    width: '100%',
    maxWidth: 328,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaButtonDisabled: {
    opacity: 0.4,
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
