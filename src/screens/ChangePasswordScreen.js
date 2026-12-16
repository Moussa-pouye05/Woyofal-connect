import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import IconChevronLeftBlue from '../../assets/icon-chevron-left-blue.svg';
import BoutonPrincipal from '../components/BoutonPrincipal';

const PASSWORD_SAVE_DELAY_MS = 1100;

/**
 * Écran Modifier le mot de passe (Design System WoyofalConnect — 390×844)
 * Champs : Mot de passe actuel, Nouveau mot de passe, Confirmation mot de passe.
 * Strictement contenu dans la hauteur visible sans scroll.
 */
export default function ChangePasswordScreen({
  currentPassword = '',
  onBack,
  onPasswordChanged,
  topInset = 0,
  bottomInset = 0,
}) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const saveTimerRef = useRef(null);
  const doneTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
    };
  }, []);

  const canSubmit =
    oldPassword.trim().length > 0 &&
    newPassword.trim().length > 0 &&
    confirmPassword.trim().length > 0;

  const handleNumericChange = (setter) => (text) => {
    setErrorMessage('');
    const digitsOnly = text.replace(/\D/g, '');
    setter(digitsOnly);
  };

  const handleSubmit = () => {
    if (isSaving || Boolean(successMessage)) return;
    setErrorMessage('');
    setSuccessMessage('');

    if (currentPassword && oldPassword !== currentPassword) {
      setErrorMessage('Le mot de passe actuel est incorrect.');
      return;
    }

    if (!/^\d{4,}$/.test(newPassword)) {
      setErrorMessage(
        'Le nouveau mot de passe doit contenir au moins 4 chiffres.'
      );
      return;
    }

    if (newPassword === oldPassword) {
      setErrorMessage(
        'Le nouveau mot de passe doit être différent du mot de passe actuel.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('La confirmation du mot de passe ne correspond pas.');
      return;
    }

    setIsSaving(true);
    saveTimerRef.current = setTimeout(() => {
      setIsSaving(false);
      setSuccessMessage('Votre mot de passe a été modifié avec succès.');
      doneTimerRef.current = setTimeout(() => {
        onPasswordChanged?.(newPassword);
      }, 800);
    }, PASSWORD_SAVE_DELAY_MS);
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.content,
          {
            paddingTop: Math.max(topInset + 14, 44),
            paddingBottom: Math.max(bottomInset + 20, 24),
          },
        ]}
      >
        {/* En-tête : Retour + Titre centré */}
        <View style={styles.headerRow}>
          <Pressable
            onPress={isSaving ? undefined : onBack}
            disabled={isSaving}
            hitSlop={12}
            style={[styles.backBtn, isSaving && styles.disabledControl]}
            accessibilityRole="button"
            accessibilityLabel="Retour"
          >
            <IconChevronLeftBlue width={24} height={24} />
          </Pressable>
          <Text style={styles.headerTitle}>Modifier le mot de passe</Text>
          <View style={styles.headerRightSpacer} />
        </View>

        {/* Carte Formulaire */}
        <View style={styles.formCard}>
          {/* Champ 1 : Mot de passe actuel */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Mot de passe actuel</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === 'old' && styles.inputWrapFocused,
              ]}
            >
              <TextInput
                value={oldPassword}
                onChangeText={handleNumericChange(setOldPassword)}
                editable={!isSaving}
                onFocus={() => setFocusedField('old')}
                onBlur={() => setFocusedField(null)}
                placeholder="Ex : 1234"
                placeholderTextColor="#94a3b8"
                keyboardType="number-pad"
                inputMode="numeric"
                secureTextEntry={!showOld}
                autoCapitalize="none"
                autoCorrect={false}
                style={[
                  styles.input,
                  Platform.OS === 'web' && { outlineStyle: 'none' },
                ]}
                accessibilityLabel="Mot de passe actuel"
              />
              <Pressable
                onPress={() => setShowOld((v) => !v)}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text style={styles.toggleText}>
                  {showOld ? 'Masquer' : 'Afficher'}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Champ 2 : Nouveau mot de passe */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Nouveau mot de passe</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === 'new' && styles.inputWrapFocused,
              ]}
            >
              <TextInput
                value={newPassword}
                onChangeText={handleNumericChange(setNewPassword)}
                editable={!isSaving}
                onFocus={() => setFocusedField('new')}
                onBlur={() => setFocusedField(null)}
                placeholder="Saisir uniquement des chiffres"
                placeholderTextColor="#94a3b8"
                keyboardType="number-pad"
                inputMode="numeric"
                secureTextEntry={!showNew}
                autoCapitalize="none"
                autoCorrect={false}
                style={[
                  styles.input,
                  Platform.OS === 'web' && { outlineStyle: 'none' },
                ]}
                accessibilityLabel="Nouveau mot de passe"
              />
              <Pressable
                onPress={() => setShowNew((v) => !v)}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text style={styles.toggleText}>
                  {showNew ? 'Masquer' : 'Afficher'}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Champ 3 : Confirmation mot de passe */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Confirmation mot de passe</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === 'confirm' && styles.inputWrapFocused,
              ]}
            >
              <TextInput
                value={confirmPassword}
                onChangeText={handleNumericChange(setConfirmPassword)}
                editable={!isSaving}
                onFocus={() => setFocusedField('confirm')}
                onBlur={() => setFocusedField(null)}
                placeholder="Confirmer avec les mêmes chiffres"
                placeholderTextColor="#94a3b8"
                keyboardType="number-pad"
                inputMode="numeric"
                secureTextEntry={!showConfirm}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={() => {
                  if (canSubmit) handleSubmit();
                }}
                style={[
                  styles.input,
                  Platform.OS === 'web' && { outlineStyle: 'none' },
                ]}
                accessibilityLabel="Confirmation mot de passe"
              />
              <Pressable
                onPress={() => setShowConfirm((v) => !v)}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text style={styles.toggleText}>
                  {showConfirm ? 'Masquer' : 'Afficher'}
                </Text>
              </Pressable>
            </View>
          </View>

          {errorMessage ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {successMessage ? (
            <View style={styles.successBanner} accessibilityRole="alert">
              <Text style={styles.successText}>{successMessage}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.spacer} />

        {/* Bouton Enregistrer */}
        <BoutonPrincipal
          label="Enregistrer le mot de passe"
          loadingLabel="Modification en cours…"
          variant="principal"
          fullWidth
          disabled={!canSubmit || Boolean(successMessage)}
          loading={isSaving}
          onPress={handleSubmit}
        />
      </View>
    </KeyboardAvoidingView>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 19,
    lineHeight: 24,
    color: '#0a2463',
    textAlign: 'center',
    letterSpacing: -0.3,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  headerRightSpacer: {
    width: 40,
  },
  formCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 20,
    padding: 20,
    gap: 16,
    shadowColor: '#0d1b3e',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 18,
    color: '#0a2463',
  },
  inputWrap: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputWrapFocused: {
    borderColor: '#0047ab',
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    color: '#0a2463',
    padding: 0,
    fontVariant: ['tabular-nums'],
  },
  toggleText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 12,
    color: '#0047ab',
  },
  errorBanner: {
    width: '100%',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  errorText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 18,
    color: '#dc2626',
  },
  successBanner: {
    width: '100%',
    backgroundColor: '#dcfce7',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  successText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 18,
    color: '#15803d',
  },
  spacer: {
    flex: 1,
  },
  disabledControl: {
    opacity: 0.45,
  },
});
