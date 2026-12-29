import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AdminAuthLayout from '../components/AdminAuthLayout';
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ClockIcon,
  LockIcon,
  MailIcon,
  ZapIcon,
} from '../components/AdminIcons';
import {
  ADMIN_CARD_SHADOW,
  ADMIN_COLORS,
  ADMIN_FONTS,
  TABULAR_NUMS_STYLE,
} from '../adminTheme';
import {
  clearPendingAdmin2FA,
  completeAdmin2FA,
} from '../adminAuth';

const RESEND_COUNTDOWN_SECONDS = 90; // 01:30 comme sur le wireframe

function formatCountdown(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function AdminTwoFactorScreen({ pendingAuth, onNavigate, onAuthenticated }) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [countdown, setCountdown] = useState(RESEND_COUNTDOWN_SECONDS);
  const [resendToast, setResendToast] = useState('');
  const [showSpamHelp, setShowSpamHelp] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus?.();
    }, 80);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [countdown]);

  const codeString = digits.join('');
  const isCodeComplete = codeString.length === 6;

  const handleDigitChange = (index, rawValue) => {
    const cleaned = String(rawValue || '').replace(/\D/g, '');
    if (errorMessage) setErrorMessage('');

    // Gestion collage complet ou multi-chiffres (ex. 482910)
    if (cleaned.length > 1) {
      const next = [...digits];
      for (let i = 0; i < 6; i += 1) {
        next[i] = cleaned[i] || '';
      }
      setDigits(next);
      const targetIndex = Math.min(cleaned.length, 5);
      inputRefs.current[targetIndex]?.focus?.();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);

    if (cleaned && index < 5) {
      inputRefs.current[index + 1]?.focus?.();
    }
  };

  const handleKeyPress = (index, e) => {
    const key = e?.nativeEvent?.key;
    if (key === 'Backspace' && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = '';
      setDigits(next);
      inputRefs.current[index - 1]?.focus?.();
    } else if (key === 'Enter' && isCodeComplete) {
      handleVerify();
    }
  };

  const handleVerify = () => {
    if (isVerifying) return;
    if (!isCodeComplete) {
      setErrorMessage('Veuillez renseigner les 6 chiffres du code de validation.');
      const firstEmpty = digits.findIndex((d) => !d);
      inputRefs.current[firstEmpty >= 0 ? firstEmpty : 0]?.focus?.();
      return;
    }

    setErrorMessage('');
    setIsVerifying(true);

    setTimeout(() => {
      const result = completeAdmin2FA(codeString);
      setIsVerifying(false);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      onAuthenticated?.(result.session);
      onNavigate('/admin/dashboard');
    }, 320);
  };

  const handleResend = () => {
    if (countdown > 0) return;
    setCountdown(RESEND_COUNTDOWN_SECONDS);
    setResendToast(`Nouveau code de validation envoyé à ${pendingAuth.maskedEmail}.`);
    setDigits(['', '', '', '', '', '']);
    setErrorMessage('');
    setTimeout(() => {
      inputRefs.current[0]?.focus?.();
    }, 60);
    setTimeout(() => {
      setResendToast('');
    }, 4500);
  };

  const handleBackToLogin = () => {
    clearPendingAdmin2FA();
    onNavigate('/portail-senelec');
  };

  return (
    <AdminAuthLayout
      showLanguageSelector
      featurePills={[
        'Supervision en temps réel',
        'Déblocage mode secours',
        'Gestion des comptes clients',
      ]}
    >
      <View style={styles.card}>
        {/* En-tête marque compact Back-Office */}
        <View style={styles.cardBrandRow}>
          <View style={styles.cardBrandIcon}>
            <ZapIcon size={18} color={ADMIN_COLORS.white} filled />
          </View>
          <View>
            <Text style={styles.cardBrandTitle}>WoyofalConnect</Text>
            <Text style={styles.cardBrandSubtitle}>Back-Office Admin</Text>
          </View>
        </View>

        {/* Icône circulaire centrale e-mail (Wireframe 2FA -> Haute fidélité) */}
        <View style={styles.heroCenter}>
          <View style={styles.mailCircle}>
            <MailIcon size={24} color={ADMIN_COLORS.royal} />
          </View>
          <Text style={styles.cardTitle}>Double authentification (2FA)</Text>
          <Text style={styles.accountNotice}>
            Vérification de sécurité requise pour{' '}
            <Text style={styles.accountNoticeBold}>{pendingAuth.email}</Text>
          </Text>
          <Text style={styles.cardInstructions}>
            Saisissez le code de validation à 6 chiffres envoyé à votre adresse e-mail
            professionnelle ({pendingAuth.maskedEmail}).
          </Text>
        </View>

        {/* Bannière d'erreur ou confirmation de renvoi */}
        {Boolean(errorMessage) && (
          <View style={styles.errorBanner}>
            <AlertTriangleIcon size={16} color={ADMIN_COLORS.errorText} />
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        )}

        {Boolean(resendToast) && (
          <View style={styles.successBanner}>
            <Text style={styles.successBannerText}>{resendToast}</Text>
          </View>
        )}

        {/* Groupe des 6 cases de code 2FA */}
        <View style={styles.otpSection}>
          <View style={styles.otpRow}>
            {digits.map((digit, index) => {
              const isFocused = focusedIndex === index;
              const isFilled = digit !== '';
              return (
                <TextInput
                  key={`otp-box-${index}`}
                  ref={(node) => {
                    inputRefs.current[index] = node;
                  }}
                  value={digit}
                  onChangeText={(val) => handleDigitChange(index, val)}
                  onKeyPress={(e) => handleKeyPress(index, e)}
                  onFocus={() => setFocusedIndex(index)}
                  onBlur={() => setFocusedIndex(-1)}
                  keyboardType="number-pad"
                  maxLength={Platform.OS === 'web' ? 6 : 1}
                  selectTextOnFocus
                  textAlign="center"
                  accessibilityLabel={`Chiffre ${index + 1} du code 2FA`}
                  style={[
                    styles.otpBox,
                    TABULAR_NUMS_STYLE,
                    isFilled && styles.otpBoxFilled,
                    isFocused && styles.otpBoxFocused,
                  ]}
                />
              );
            })}
          </View>
        </View>

        {/* Ligne compte à rebours & Vérifier les spams */}
        <View style={styles.timerRow}>
          {countdown > 0 ? (
            <View style={styles.timerLeft}>
              <ClockIcon size={14} color={ADMIN_COLORS.textSecondary} />
              <Text style={styles.timerText}>
                Renvoyer le code dans{' '}
                <Text style={[styles.timerDigits, TABULAR_NUMS_STYLE]}>
                  {formatCountdown(countdown)}
                </Text>
              </Text>
            </View>
          ) : (
            <Pressable
              onPress={handleResend}
              style={({ hovered }) => [
                styles.resendActionBtn,
                hovered && { opacity: 0.8 },
              ]}
            >
              <ClockIcon size={14} color={ADMIN_COLORS.royal} />
              <Text style={styles.resendActionText}>Renvoyer le code</Text>
            </Pressable>
          )}

          <Pressable
            onPress={() => setShowSpamHelp((prev) => !prev)}
            style={({ hovered }) => [hovered && { opacity: 0.8 }]}
          >
            <Text style={styles.spamLinkText}>Vérifier les spams</Text>
          </Pressable>
        </View>

        {showSpamHelp && (
          <View style={styles.spamTipBox}>
            <Text style={styles.spamTipText}>
              Si le message n&apos;apparaît pas dans votre boîte de réception SENELEC,
              vérifiez le dossier Courriers indésirables ou recherchez
              « securite@woyofalconnect.sn ».
            </Text>
          </View>
        )}

        {/* Bouton principal CTA */}
        <Pressable
          onPress={handleVerify}
          disabled={isVerifying || !isCodeComplete}
          style={({ hovered, pressed }) => [
            styles.primaryBtn,
            (!isCodeComplete || isVerifying) && styles.primaryBtnDisabled,
            isCodeComplete && (hovered || pressed) && !isVerifying && styles.primaryBtnHover,
          ]}
        >
          {isVerifying ? (
            <View style={styles.loadingBtnRow}>
              <ActivityIndicator size="small" color={ADMIN_COLORS.white} />
              <Text style={styles.primaryBtnText}>Validation en cours...</Text>
            </View>
          ) : (
            <Text style={styles.primaryBtnText}>
              Vérifier et accéder au Tableau de bord
            </Text>
          )}
        </Pressable>

        {/* Encart de sécurité SENELEC (5 minutes) */}
        <View style={styles.securityBox}>
          <View style={styles.securityBoxIcon}>
            <LockIcon size={16} color={ADMIN_COLORS.warningText} />
          </View>
          <View style={styles.securityBoxCopy}>
            <Text style={styles.securityBoxTitle}>Connexion sécurisée • SENELEC</Text>
            <Text style={styles.securityBoxText}>
              Ce code à usage unique est valable pendant 5 minutes. Ne le partagez jamais.
            </Text>
          </View>
        </View>

        {/* Retour à la connexion */}
        <View style={styles.backRow}>
          <Pressable
            onPress={handleBackToLogin}
            style={({ hovered }) => [
              styles.backLinkBtn,
              hovered && { opacity: 0.8 },
            ]}
          >
            <ArrowLeftIcon size={15} color={ADMIN_COLORS.royal} />
            <Text style={styles.backLinkText}>Retour à l&apos;écran de connexion</Text>
          </Pressable>
        </View>
      </View>
    </AdminAuthLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 468,
    backgroundColor: ADMIN_COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    padding: 32,
    gap: 18,
    ...ADMIN_CARD_SHADOW,
  },
  cardBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  cardBrandIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: ADMIN_COLORS.royal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBrandTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 14.5,
    lineHeight: 18,
    color: ADMIN_COLORS.textPrimary,
  },
  cardBrandSubtitle: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11.5,
    lineHeight: 15,
    color: ADMIN_COLORS.textSecondary,
  },
  heroCenter: {
    alignItems: 'center',
    gap: 8,
  },
  mailCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: ADMIN_COLORS.softBlueBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  cardTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 22,
    lineHeight: 28,
    color: ADMIN_COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  accountNotice: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 13,
    lineHeight: 19,
    color: ADMIN_COLORS.textSecondary,
    textAlign: 'center',
  },
  accountNoticeBold: {
    fontFamily: ADMIN_FONTS.semiBold,
    color: ADMIN_COLORS.textPrimary,
  },
  cardInstructions: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 13,
    lineHeight: 20,
    color: ADMIN_COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 380,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: ADMIN_COLORS.errorBg,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12.5,
    color: ADMIN_COLORS.errorText,
  },
  successBanner: {
    backgroundColor: ADMIN_COLORS.successBg,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  successBannerText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12.5,
    color: ADMIN_COLORS.successText,
    textAlign: 'center',
  },
  otpSection: {
    alignItems: 'center',
    gap: 8,
  },
  otpRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  otpBox: {
    flex: 1,
    height: 54,
    maxWidth: 58,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: ADMIN_COLORS.border,
    backgroundColor: ADMIN_COLORS.surface,
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 22,
    color: ADMIN_COLORS.textPrimary,
    textAlign: 'center',
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : null),
  },
  otpBoxFilled: {
    borderColor: '#94A3B8',
    backgroundColor: '#F8FAFC',
  },
  otpBoxFocused: {
    borderWidth: 2,
    borderColor: ADMIN_COLORS.royal,
    backgroundColor: ADMIN_COLORS.surface,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0px 0px 0px 3px rgba(0, 71, 171, 0.14)' }
      : null),
  },
  demoHint: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 11.5,
    color: ADMIN_COLORS.textSecondary,
    textAlign: 'center',
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
  },
  timerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timerText: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 12.5,
    color: ADMIN_COLORS.textSecondary,
  },
  timerDigits: {
    fontFamily: ADMIN_FONTS.semiBold,
    color: ADMIN_COLORS.textPrimary,
  },
  resendActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resendActionText: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 12.5,
    color: ADMIN_COLORS.royal,
  },
  spamLinkText: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 12.5,
    color: ADMIN_COLORS.royal,
  },
  spamTipBox: {
    backgroundColor: ADMIN_COLORS.softBlueBg,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  spamTipText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    lineHeight: 17,
    color: ADMIN_COLORS.textPrimary,
  },
  primaryBtn: {
    height: 50,
    borderRadius: 999,
    backgroundColor: ADMIN_COLORS.royal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnHover: {
    backgroundColor: ADMIN_COLORS.royalHover,
  },
  primaryBtnDisabled: {
    backgroundColor: '#94A3B8',
    opacity: 0.72,
  },
  loadingBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryBtnText: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 14.5,
    color: ADMIN_COLORS.white,
  },
  securityBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: ADMIN_COLORS.warningBg,
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 10,
    padding: 12,
  },
  securityBoxIcon: {
    paddingTop: 2,
  },
  securityBoxCopy: {
    flex: 1,
    gap: 2,
  },
  securityBoxTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 12,
    color: ADMIN_COLORS.textPrimary,
  },
  securityBoxText: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 12,
    lineHeight: 17,
    color: ADMIN_COLORS.textPrimary,
  },
  backRow: {
    alignItems: 'center',
    paddingTop: 2,
  },
  backLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  backLinkText: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 13,
    color: ADMIN_COLORS.royal,
  },
});
