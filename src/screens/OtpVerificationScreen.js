import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import NumericKeypad from '../components/NumericKeypad';
import IconSmsBubble from '../../assets/icon-sms-bubble.svg';
import { formatSenegalPhone } from '../utils/formatters';

const logoDark = require('../../assets/logo-dark.png');

const OTP_TTL_SECONDS = 45;
const SMS_BANNER_AUTO_HIDE_MS = 5000;

/**
 * Étape 2 — Vérification du téléphone / saisie OTP (Figma 374:12295 — 390×844)
 * - Utilise le clavier compact existant (NumericKeypad) et le numéro saisi (+221).
 * - La bannière PNG du message OTP est en position: 'absolute' (overlay flottant en haut,
 *   marges latérales 16 px, zIndex supérieur) : elle n'occupe aucune place dans le flux normal.
 * - Tout l'écran tient strictement dans la hauteur visible (sans scroll).
 */
export default function OtpVerificationScreen({
  phoneDigits,
  expectedCode = '4829',
  onVerified,
  onEditPhone,
  onResendCode,
  topInset = 0,
  bottomInset = 0,
}) {
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(OTP_TTL_SECONDS);
  const [errorMessage, setErrorMessage] = useState('');
  const [smsVisible, setSmsVisible] = useState(true);
  const [smsTrigger, setSmsTrigger] = useState(0);

  const smsTranslateY = useRef(new Animated.Value(-110)).current;
  const smsOpacity = useRef(new Animated.Value(0)).current;

  const isComplete = code.length === 4;
  const isExpired = secondsLeft === 0;

  // Animation de la bannière SMS PNG flottante (hors flux, aucun impact sur la mise en page)
  useEffect(() => {
    if (smsVisible) {
      Animated.parallel([
        Animated.timing(smsTranslateY, {
          toValue: 0,
          duration: 280,
          delay: 160,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
          useNativeDriver: false,
        }),
        Animated.timing(smsOpacity, {
          toValue: 1,
          duration: 220,
          delay: 160,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        }),
      ]).start();

      const hideTimer = setTimeout(() => {
        setSmsVisible(false);
      }, SMS_BANNER_AUTO_HIDE_MS);

      return () => clearTimeout(hideTimer);
    }

    Animated.parallel([
      Animated.timing(smsTranslateY, {
        toValue: -110,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(smsOpacity, {
        toValue: 0,
        duration: 180,
        easing: Easing.in(Easing.ease),
        useNativeDriver: false,
      }),
    ]).start();

    return undefined;
  }, [smsVisible, smsTrigger, smsTranslateY, smsOpacity]);

  // Minuteur d'expiration / renvoi du code OTP
  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const handleDigit = (d) => {
    setErrorMessage('');
    setCode((prev) => (prev.length < 4 ? prev + d : prev));
  };

  const handleBackspace = () => {
    setErrorMessage('');
    setCode((prev) => prev.slice(0, -1));
  };

  const handleVerify = () => {
    if (!isComplete) return;

    if (isExpired) {
      setErrorMessage(
        'Ce code a expiré. Appuyez sur « Renvoyer le code » pour en recevoir un nouveau.'
      );
      return;
    }

    if (code !== expectedCode) {
      setErrorMessage(
        'Code invalide. Vérifiez les 4 chiffres reçus par SMS ou renvoyez le code.'
      );
      return;
    }

    setErrorMessage('');
    onVerified();
  };

  const handleResend = () => {
    if (secondsLeft > 0) return;
    setCode('');
    setErrorMessage('');
    setSecondsLeft(OTP_TTL_SECONDS);
    onResendCode();
    setSmsVisible(true);
    setSmsTrigger((n) => n + 1);
  };

  // Support clavier physique sur Web
  useEffect(() => {
    if (Platform.OS !== 'web') return undefined;
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Enter' && code.length === 4) {
        handleVerify();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const formattedPhone = `+221 ${formatSenegalPhone(phoneDigits)}`;
  const timerFormatted = `0:${String(secondsLeft).padStart(2, '0')}`;

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(topInset + 16, 36),
          paddingBottom: Math.max(bottomInset + 12, 20),
        },
      ]}
    >
      {/* Partie haute : Logo + Titre + Numéro + 4 cases OTP (Figma 374:12295) */}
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
          <Text style={styles.title}>Entrez le code à 4 chiffres</Text>
          <Text style={styles.subtitle}>
            Envoyé par SMS au{' '}
            <Text style={styles.phoneText}>{formattedPhone}</Text>
          </Text>
          <Pressable
            onPress={onEditPhone}
            style={styles.editPhoneBtn}
            accessibilityRole="button"
            accessibilityLabel="Modifier le numéro"
          >
            <Text style={styles.editPhoneText}>Modifier le numéro</Text>
          </Pressable>
        </View>

        <View
          style={styles.otpRow}
          accessibilityLabel={`Code OTP : ${code.length} chiffres saisis sur 4`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const char = code[idx] || '';
            const isActive = idx === code.length && !errorMessage;
            return (
              <View
                key={idx}
                style={[
                  styles.otpBox,
                  char && styles.otpBoxFilled,
                  isActive && styles.otpBoxActive,
                  errorMessage && styles.otpBoxError,
                ]}
              >
                <Text style={styles.otpDigit}>{char}</Text>
              </View>
            );
          })}
        </View>

        {Boolean(errorMessage) && (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}
      </View>

      {/* Partie basse : Clavier compact + bouton Vérifier + lien Renvoyer */}
      <View style={styles.bottomSection}>
        <NumericKeypad onDigit={handleDigit} onBackspace={handleBackspace} />

        <Pressable
          onPress={handleVerify}
          disabled={!isComplete}
          hitSlop={8}
          style={({ pressed }) => [
            styles.ctaButton,
            !isComplete && styles.ctaButtonDisabled,
            isComplete && pressed && styles.ctaButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityState={{ disabled: !isComplete }}
          accessibilityLabel="Vérifier"
        >
          <Text style={styles.ctaText}>Vérifier</Text>
        </Pressable>

        <View style={styles.resendBlock}>
          <Text style={styles.resendPrompt}>Vous n’avez pas reçu le code ?</Text>
          <Pressable
            onPress={handleResend}
            disabled={secondsLeft > 0}
            style={styles.resendBtn}
            accessibilityRole="button"
            accessibilityState={{ disabled: secondsLeft > 0 }}
            accessibilityLabel={
              secondsLeft > 0
                ? `Renvoyer le code dans ${timerFormatted}`
                : 'Renvoyer le code'
            }
          >
            <Text
              style={[
                styles.resendLink,
                secondsLeft > 0 && styles.resendLinkWaiting,
              ]}
            >
              {secondsLeft > 0
                ? `Renvoyer le code (${timerFormatted})`
                : 'Renvoyer le code'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Overlay flottant du message OTP en position: 'absolute' (compact, 0 espace dans le flux) */}
      <Animated.View
        pointerEvents={smsVisible ? 'auto' : 'none'}
        style={[
          styles.smsFloatingWrap,
          {
            top: Math.max(topInset + 4, 10),
            opacity: smsOpacity,
            transform: [{ translateY: smsTranslateY }],
          },
        ]}
      >
        <Pressable
          onPress={() => {
            setErrorMessage('');
            setCode(expectedCode);
            setSmsVisible(false);
          }}
          style={styles.smsCard}
          accessibilityRole="button"
          accessibilityLabel={`Notification SMS Woyofal Connect, code ${expectedCode}`}
        >
          <View style={styles.smsIconBox}>
            <View style={styles.smsBubbleWrap}>
              <IconSmsBubble width={18.6} height={17} />
              <Text style={styles.smsBubbleLabel}>SMS</Text>
            </View>
          </View>

          <View style={styles.smsBody}>
            <View style={styles.smsTopRow}>
              <Text style={styles.smsAppName} numberOfLines={1}>
                Woyofal Connect
              </Text>
              <Text style={styles.smsTime}>Maintenant</Text>
            </View>
            <Text
              style={styles.smsMessage}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              <Text style={styles.smsMessageMuted}>
                Votre code de vérification est
              </Text>
              <Text style={styles.smsMessageCode}> : {expectedCode}</Text>
            </Text>
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: 'relative',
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
    marginTop: 6,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
  },
  phoneText: {
    fontVariant: ['tabular-nums'],
    color: '#64748b',
  },
  editPhoneBtn: {
    marginTop: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  editPhoneText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: '#0047ab',
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  otpBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxFilled: {
    borderColor: '#0047ab',
    borderWidth: 1.5,
  },
  otpBoxActive: {
    borderColor: '#0047ab',
    borderWidth: 1.5,
    backgroundColor: '#f8fbff',
  },
  otpBoxError: {
    borderColor: '#dc2626',
    borderWidth: 1.5,
    backgroundColor: '#fef2f2',
  },
  otpDigit: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 22,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  errorBanner: {
    width: '100%',
    maxWidth: 328,
    marginTop: 12,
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
    gap: 14,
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
  resendBlock: {
    alignItems: 'center',
    gap: 2,
  },
  resendPrompt: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: '#64748b',
    textAlign: 'center',
  },
  resendBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  resendLink: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 19,
    color: '#0047ab',
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  resendLinkWaiting: {
    opacity: 0.85,
  },

  // Bannière OTP en position absolue (marges 16 px, hauteur compacte <= 68 px, aucun débordement)
  smsFloatingWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 100,
    elevation: 24,
  },
  smsCard: {
    width: '100%',
    maxHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 10,
    overflow: 'hidden',
  },
  smsIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#4cd964',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  smsBubbleWrap: {
    width: 18.6,
    height: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smsBubbleLabel: {
    position: 'absolute',
    top: 3.5,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 5.5,
    color: '#4cd964',
    textAlign: 'center',
  },
  smsBody: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  smsTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  smsAppName: {
    flexShrink: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 17,
    color: '#0a2463',
  },
  smsTime: {
    flexShrink: 0,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#64748b',
  },
  smsMessage: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  smsMessageMuted: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    color: '#64748b',
  },
  smsMessageCode: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    color: '#0047ab',
    fontVariant: ['tabular-nums'],
  },
});
