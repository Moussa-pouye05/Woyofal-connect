import React, { useEffect, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import FlagSenegal from '../../assets/flag-senegal.svg';
import NumericKeypad from '../components/NumericKeypad';
import BoutonPrincipal from '../components/BoutonPrincipal';
import {
  formatSenegalPhone,
  hasInvalidSenegalPrefix,
  isValidSenegalPhone,
} from '../utils/formatters';

const logoDark = require('../../assets/logo-dark.png');

/**
 * Étape 1 — Saisie du numéro de téléphone (Figma 374:14059)
 * Strictement contenu dans la fenêtre visible (sans scroll).
 */
export default function PhoneRegisterScreen({
  mode = 'register', // 'register' | 'reset'
  initialDigits = '',
  existingNumbers = ['770000000'],
  isKeyboardActive = true,
  onSubmitPhone,
  onGoToLogin,
  topInset = 0,
  bottomInset = 0,
}) {
  const [digits, setDigits] = useState(
    String(initialDigits).replace(/\D/g, '').slice(0, 9)
  );
  const [errorType, setErrorType] = useState(null); // null | 'invalid_format' | 'already_exists'

  useEffect(() => {
    const cleanInit = String(initialDigits).replace(/\D/g, '').slice(0, 9);
    if (cleanInit && cleanInit !== digits) {
      setDigits(cleanInit);
    }
  }, [initialDigits]);

  const isComplete = digits.length === 9;
  const isInvalidPrefix = hasInvalidSenegalPrefix(digits);
  const isValidPhone = isValidSenegalPhone(digits);
  const activeError =
    errorType || (isInvalidPrefix ? 'invalid_format' : null);

  const handleDigit = (d) => {
    setErrorType(null);
    setDigits((prev) => (prev.length < 9 ? prev + d : prev));
  };

  const handleBackspace = () => {
    setErrorType(null);
    setDigits((prev) => prev.slice(0, -1));
  };

  const handleNext = () => {
    const clean = digits.replace(/\D/g, '');
    if (!isValidSenegalPhone(clean)) {
      setErrorType('invalid_format');
      return;
    }

    if (mode === 'register' && existingNumbers.includes(clean)) {
      setErrorType('already_exists');
      return;
    }

    setErrorType(null);
    onSubmitPhone(clean);
  };

  // Support clavier physique sur Web (désactivé quand le Top Sheet OTP est ouvert)
  useEffect(() => {
    if (Platform.OS !== 'web' || !isKeyboardActive) return undefined;
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Enter' && digits.length === 9) {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const formatted = formatSenegalPhone(digits);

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
      {/* Partie haute : Logo + titre + champ téléphone */}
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
            {mode === 'reset' ? 'Mot de passe oublié' : 'Inscription'}
          </Text>
          <Text style={styles.subtitle}>
            {mode === 'reset'
              ? 'Entrez votre numéro pour recevoir un code de vérification'
              : 'Gérez et rechargez votre compteur à distance'}
          </Text>
        </View>

        <View style={styles.fieldBlock}>
          <Text style={styles.label}>Numéro de téléphone</Text>

          <View
            style={[
              styles.inputBox,
              digits.length > 0 && !activeError && styles.inputBoxActive,
              activeError && styles.inputBoxError,
            ]}
            accessibilityLabel={`Numéro de téléphone +221 ${formatted || 'vide'}`}
          >
            <FlagSenegal width={25} height={20} />
            <Text
              style={[
                styles.prefixText,
                digits.length > 0 && styles.prefixTextActive,
              ]}
            >
              +221
            </Text>
            <View style={styles.divider} />
            <Text
              style={[
                styles.numberText,
                digits.length === 0 && styles.placeholderText,
              ]}
            >
              {digits.length > 0 ? formatted : '77 111 11 11'}
            </Text>
          </View>

          {activeError === 'invalid_format' && (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorText}>
                Numéro sénégalais invalide. Saisissez 9 chiffres commençant par
                70, 71, 75, 76, 77 ou 78.
              </Text>
            </View>
          )}

          {activeError === 'already_exists' && (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorText}>
                Ce numéro est déjà associé à un compte WoyofalConnect.
              </Text>
              <Pressable
                onPress={onGoToLogin}
                style={styles.errorLinkBtn}
                accessibilityRole="button"
                accessibilityLabel="Se connecter"
              >
                <Text style={styles.errorLinkText}>Se connecter ›</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>

      {/* Partie basse : Clavier compact + bouton Suivant */}
      <View style={styles.bottomSection}>
        <NumericKeypad onDigit={handleDigit} onBackspace={handleBackspace} />

        <BoutonPrincipal
          label="Suivant"
          variant="principal"
          fullWidth
          disabled={!isComplete || !isValidPhone}
          hitSlop={8}
          onPress={handleNext}
          style={styles.ctaButton}
        />

        {mode === 'reset' && (
          <Pressable
            onPress={onGoToLogin}
            hitSlop={8}
            style={styles.backToLoginBtn}
            accessibilityRole="button"
            accessibilityLabel="Retour à la connexion"
          >
            <Text style={styles.backToLoginText}>Retour à la connexion</Text>
          </Pressable>
        )}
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
    transform: [{ rotate: '2.33deg' }],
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
    marginBottom: 20,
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
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
  },
  fieldBlock: {
    width: '100%',
    maxWidth: 328,
  },
  label: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 18,
    color: '#0a2463',
    marginBottom: 8,
  },
  inputBox: {
    height: 48,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#94a3b8',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputBoxActive: {
    borderColor: '#0047ab',
    borderWidth: 1.5,
  },
  inputBoxError: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
    borderWidth: 1.5,
  },
  prefixText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 15,
    color: '#c0c1c3',
    fontVariant: ['tabular-nums'],
  },
  prefixTextActive: {
    color: '#0a2463',
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: '#e2e8f0',
  },
  numberText: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 15,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.4,
  },
  placeholderText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontWeight: '400',
    color: '#c0c1c3',
  },
  errorBanner: {
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    gap: 4,
  },
  errorText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontWeight: '400',
    fontSize: 12.5,
    lineHeight: 17,
    color: '#dc2626',
  },
  errorLinkBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  errorLinkText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 13,
    color: '#0047ab',
  },
  bottomSection: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
  ctaButton: {
    maxWidth: 328,
  },
  backToLoginBtn: {
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  backToLoginText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: '#0047ab',
  },
});
