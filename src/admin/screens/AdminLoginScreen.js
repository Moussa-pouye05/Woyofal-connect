import React, { useState } from 'react';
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
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  ZapIcon,
} from '../components/AdminIcons';
import { ADMIN_CARD_SHADOW, ADMIN_COLORS, ADMIN_FONTS } from '../adminTheme';
import { startPendingAdmin2FA } from '../adminAuth';

export default function AdminLoginScreen({ onNavigate }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [forgotInfoVisible, setForgotInfoVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = () => {
    if (isSubmitting) return;
    const cleanId = identifier.trim();
    if (cleanId.length < 3) {
      setErrorMessage(
        'Veuillez saisir une adresse e-mail ou un identifiant SENELEC valide.'
      );
      return;
    }
    if (password.trim().length < 4) {
      setErrorMessage('Veuillez saisir votre mot de passe (4 caractères minimum).');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    setTimeout(() => {
      startPendingAdmin2FA({
        identifier: cleanId,
        rememberMe,
      });
      setIsSubmitting(false);
      onNavigate('/portail-senelec/2fa');
    }, 320);
  };

  return (
    <AdminAuthLayout
      featurePills={['Gestion des comptes clients', 'Supervision en temps réel']}
    >
      <View style={styles.card}>
        {/* En-tête Back-Office */}
        <View style={styles.cardBrandRow}>
          <View style={styles.cardBrandIcon}>
            <ZapIcon size={20} color={ADMIN_COLORS.white} filled />
          </View>
          <View>
            <Text style={styles.cardBrandTitle}>WoyofalConnect</Text>
            <Text style={styles.cardBrandSubtitle}>Back-Office Admin</Text>
          </View>
        </View>

        {/* Titre & Sous-titre */}
        <View style={styles.headingBlock}>
          <Text style={styles.cardTitle}>Connexion Administrateur</Text>
          <Text style={styles.cardSubtitle}>
            Veuillez saisir vos identifiants pour accéder à la plateforme
          </Text>
        </View>

        {/* Badge Accès sécurisé */}
        <View style={styles.securityPill}>
          <LockIcon size={13} color={ADMIN_COLORS.royal} />
          <Text style={styles.securityPillText}>Accès sécurisé • SENELEC</Text>
        </View>

        {/* Erreur inline */}
        {Boolean(errorMessage) && (
          <View style={styles.errorBanner}>
            <AlertTriangleIcon size={16} color={ADMIN_COLORS.errorText} />
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        )}

        {/* Champ 1 : Identifiant / E-mail */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Adresse e-mail ou Identifiant SENELEC</Text>
          <View
            style={[
              styles.inputWrapper,
              focusedField === 'identifier' && styles.inputWrapperFocused,
            ]}
          >
            <MailIcon
              size={17}
              color={
                focusedField === 'identifier'
                  ? ADMIN_COLORS.royal
                  : ADMIN_COLORS.textSecondary
              }
            />
            <TextInput
              value={identifier}
              onChangeText={(text) => {
                setIdentifier(text);
                if (errorMessage) setErrorMessage('');
              }}
              onFocus={() => setFocusedField('identifier')}
              onBlur={() => setFocusedField(null)}
              placeholder="agent.diop@senelec.sn"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              returnKeyType="next"
              style={styles.textInput}
            />
          </View>
        </View>

        {/* Champ 2 : Mot de passe */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Mot de passe</Text>
          <View
            style={[
              styles.inputWrapper,
              focusedField === 'password' && styles.inputWrapperFocused,
            ]}
          >
            <LockIcon
              size={17}
              color={
                focusedField === 'password'
                  ? ADMIN_COLORS.royal
                  : ADMIN_COLORS.textSecondary
              }
            />
            <TextInput
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errorMessage) setErrorMessage('');
              }}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              onSubmitEditing={handleSubmit}
              placeholder="••••••••••••"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              style={styles.textInput}
            />
            <Pressable
              onPress={() => setShowPassword((prev) => !prev)}
              style={styles.eyeToggleBtn}
              accessibilityLabel={
                showPassword
                  ? 'Masquer le mot de passe'
                  : 'Afficher le mot de passe'
              }
            >
              {showPassword ? (
                <EyeOffIcon size={17} color={ADMIN_COLORS.textSecondary} />
              ) : (
                <EyeIcon size={17} color={ADMIN_COLORS.textSecondary} />
              )}
            </Pressable>
          </View>
        </View>

        {/* Options : Se souvenir de moi & Mot de passe oublié */}
        <View style={styles.optionsRow}>
          <Pressable
            onPress={() => setRememberMe((prev) => !prev)}
            style={styles.checkboxRow}
          >
            <View
              style={[
                styles.checkboxBox,
                rememberMe && styles.checkboxBoxChecked,
              ]}
            >
              {rememberMe && <CheckIcon size={11} color={ADMIN_COLORS.white} />}
            </View>
            <Text style={styles.checkboxLabel}>Se souvenir de moi</Text>
          </Pressable>

          <Pressable
            onPress={() => setForgotInfoVisible((prev) => !prev)}
            style={({ hovered }) => [
              styles.forgotLinkBtn,
              hovered && { opacity: 0.8 },
            ]}
          >
            <Text style={styles.forgotLinkText}>Mot de passe oublié ?</Text>
          </Pressable>
        </View>

        {forgotInfoVisible && (
          <View style={styles.infoNoteBanner}>
            <Text style={styles.infoNoteText}>
              Pour réinitialiser vos accès administrateur, veuillez soumettre un ticket
              auprès de la DSI SENELEC (support-dsi@senelec.sn).
            </Text>
          </View>
        )}

        {/* CTA Principal */}
        <Pressable
          onPress={handleSubmit}
          disabled={isSubmitting}
          style={({ hovered, pressed }) => [
            styles.primaryBtn,
            (hovered || pressed) && !isSubmitting && styles.primaryBtnHover,
            isSubmitting && styles.primaryBtnDisabled,
          ]}
        >
          {isSubmitting ? (
            <View style={styles.loadingBtnRow}>
              <ActivityIndicator size="small" color={ADMIN_COLORS.white} />
              <Text style={styles.primaryBtnText}>Vérification en cours...</Text>
            </View>
          ) : (
            <Text style={styles.primaryBtnText}>Se connecter</Text>
          )}
        </Pressable>

        {/* Encart d'alerte doux 2FA */}
        <View style={styles.alertNoticeBox}>
          <View style={styles.alertNoticeIcon}>
            <AlertTriangleIcon size={17} color={ADMIN_COLORS.warningText} />
          </View>
          <Text style={styles.alertNoticeText}>
            Accès réservé au personnel habilité SENELEC. Une vérification 2FA (double
            authentification) sera requise après connexion.
          </Text>
        </View>
      </View>
    </AdminAuthLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 456,
    backgroundColor: ADMIN_COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    padding: 32,
    gap: 16,
    ...ADMIN_CARD_SHADOW,
  },
  cardBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardBrandIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: ADMIN_COLORS.royal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBrandTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 15,
    lineHeight: 20,
    color: ADMIN_COLORS.textPrimary,
  },
  cardBrandSubtitle: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    lineHeight: 16,
    color: ADMIN_COLORS.textSecondary,
  },
  headingBlock: {
    gap: 6,
    marginTop: 2,
  },
  cardTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 24,
    lineHeight: 30,
    color: ADMIN_COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  cardSubtitle: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: ADMIN_COLORS.textSecondary,
  },
  securityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    backgroundColor: ADMIN_COLORS.softBlueBg,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  securityPillText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    color: ADMIN_COLORS.royal,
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
    lineHeight: 18,
    color: ADMIN_COLORS.errorText,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 13,
    lineHeight: 18,
    color: ADMIN_COLORS.textPrimary,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    backgroundColor: ADMIN_COLORS.surface,
    paddingHorizontal: 12,
  },
  inputWrapperFocused: {
    borderColor: ADMIN_COLORS.royal,
    borderWidth: 1.5,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0px 0px 0px 3px rgba(0, 71, 171, 0.12)' }
      : null),
  },
  textInput: {
    flex: 1,
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 14,
    color: ADMIN_COLORS.textPrimary,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : null),
  },
  eyeToggleBtn: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkboxBox: {
    width: 17,
    height: 17,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: ADMIN_COLORS.border,
    backgroundColor: ADMIN_COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBoxChecked: {
    borderColor: ADMIN_COLORS.royal,
    backgroundColor: ADMIN_COLORS.royal,
  },
  checkboxLabel: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
  },
  forgotLinkBtn: {
    paddingVertical: 2,
  },
  forgotLinkText: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 13,
    color: ADMIN_COLORS.royal,
  },
  infoNoteBanner: {
    backgroundColor: ADMIN_COLORS.softBlueBg,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  infoNoteText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    lineHeight: 18,
    color: ADMIN_COLORS.textPrimary,
  },
  primaryBtn: {
    height: 50,
    borderRadius: 999,
    backgroundColor: ADMIN_COLORS.royal,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryBtnHover: {
    backgroundColor: ADMIN_COLORS.royalHover,
  },
  primaryBtnDisabled: {
    opacity: 0.8,
  },
  loadingBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryBtnText: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 15,
    color: ADMIN_COLORS.white,
  },
  alertNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: ADMIN_COLORS.warningBg,
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 10,
    padding: 12,
  },
  alertNoticeIcon: {
    paddingTop: 1,
  },
  alertNoticeText: {
    flex: 1,
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    lineHeight: 18,
    color: ADMIN_COLORS.textPrimary,
  },
});
