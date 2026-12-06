import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { formatMeterNumber } from '../utils/formatters';

const PRESET_NAMES = ['Maison', 'Boutique', 'Parent'];

/**
 * Écran Ajouter un compteur (Figma 374:12386 + état doublon 374:12428 — 390×844)
 * Strictement contenu dans la hauteur visible sans scroll inutile.
 */
export default function AddMeterScreen({
  showSkip = true,
  existingMeters = [],
  onBack,
  onSkip,
  onAddMeter,
  onOpenExistingMeter,
  topInset = 0,
  bottomInset = 0,
}) {
  // Filtrer les propositions pour masquer les noms déjà utilisés par un compteur existant
  const availablePresets = useMemo(() => {
    const usedNames = new Set(
      existingMeters.map((m) => String(m.name || '').trim().toLowerCase())
    );
    return PRESET_NAMES.filter((preset) => !usedNames.has(preset.toLowerCase()));
  }, [existingMeters]);

  const [meterDigits, setMeterDigits] = useState('');
  const [meterName, setMeterName] = useState(() => availablePresets[0] || '');
  const [selectedPreset, setSelectedPreset] = useState(
    () => availablePresets[0] || ''
  );
  const [errorMessage, setErrorMessage] = useState('');

  // Détection en direct d'un numéro de compteur déjà enregistré sur le compte (Figma 374:12428)
  const duplicateMeter = useMemo(() => {
    if (meterDigits.length !== 11) return null;
    return existingMeters.find((m) => m.number === meterDigits) || null;
  }, [meterDigits, existingMeters]);

  const isDuplicate = Boolean(duplicateMeter);

  const handleMeterChange = (text) => {
    setErrorMessage('');
    const digits = text.replace(/\D/g, '').slice(0, 11);
    setMeterDigits(digits);
  };

  const handleNameChange = (text) => {
    setErrorMessage('');
    setMeterName(text);
    const trimmed = text.trim();
    setSelectedPreset(availablePresets.includes(trimmed) ? trimmed : '');
  };

  const handleSelectPreset = (preset) => {
    setErrorMessage('');
    setSelectedPreset(preset);
    setMeterName(preset);
  };

  const handleSubmit = () => {
    if (meterDigits.length < 11) {
      setErrorMessage(
        'Veuillez saisir un numéro de compteur Woyofal valide à 11 chiffres.'
      );
      return;
    }

    if (duplicateMeter) {
      return;
    }

    const cleanName = meterName.trim();
    if (!cleanName) {
      setErrorMessage('Veuillez indiquer un nom pour ce compteur.');
      return;
    }

    const isZeroBalanceDemo =
      existingMeters.length === 2 || meterDigits.endsWith('000');
    const isSecondMeterLowDemo =
      !isZeroBalanceDemo && existingMeters.length === 1;
    const initialBalance = isZeroBalanceDemo
      ? '0'
      : isSecondMeterLowDemo
        ? '5'
        : '45,4';
    const initialStatus =
      isZeroBalanceDemo || isSecondMeterLowDemo ? 'Faible' : 'Suffisant';

    onAddMeter({
      id: `${meterDigits}-${Date.now()}`,
      number: meterDigits,
      formattedNumber: formatMeterNumber(meterDigits),
      name: cleanName,
      balance: initialBalance,
      status: initialStatus,
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.inner,
          {
            paddingTop: Math.max(topInset + 8, 24),
            paddingBottom: Math.max(bottomInset + 16, 24),
          },
        ]}
      >
        {/* Barre supérieure */}
        <View style={styles.topBar}>
          <Pressable
            onPress={onBack}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Retour"
          >
            <Text style={styles.backChevron}>‹</Text>
          </Pressable>

          {showSkip && !isDuplicate ? (
            <Pressable
              onPress={onSkip}
              style={styles.skipBtn}
              accessibilityRole="button"
              accessibilityLabel="Plus tard"
            >
              <Text style={styles.skipText}>Plus tard</Text>
            </Pressable>
          ) : (
            <View style={styles.skipPlaceholder} />
          )}
        </View>

        {/* Contenu principal centré */}
        <View style={styles.mainContent}>
          <View
            style={[
              styles.badgeCircle,
              isDuplicate && styles.badgeCircleCompact,
            ]}
          >
            <Text style={styles.badgeSymbol}>{isDuplicate ? '!' : '+'}</Text>
          </View>

          <Text style={styles.title}>Ajouter un compteur</Text>

          {!isDuplicate && (
            <Text style={styles.subtitle}>
              {'Associez votre compteur Woyofal pour\nle suivre et le recharger à distance'}
            </Text>
          )}

          <View
            style={[
              styles.fieldBlock,
              isDuplicate && styles.fieldBlockTight,
            ]}
          >
            <Text style={styles.label}>Numéro de compteur</Text>
            <TextInput
              value={formatMeterNumber(meterDigits)}
              onChangeText={handleMeterChange}
              placeholder="Ex. : 1447 1587 587"
              placeholderTextColor="#94a3b8"
              keyboardType="number-pad"
              maxLength={13}
              style={[
                styles.input,
                styles.tabularInput,
                isDuplicate && styles.inputDuplicate,
              ]}
              accessibilityLabel="Numéro de compteur"
            />
          </View>

          {/* Carte d'erreur doublon (Figma 374:12428) */}
          {isDuplicate && (
            <View style={styles.duplicateCard} accessibilityRole="alert">
              <Text style={styles.duplicateTitle}>
                Ce compteur est déjà enregistré
              </Text>
              <Text style={styles.duplicateBody}>
                Ce numéro figure déjà dans votre liste{'\n'}sous le nom «{' '}
                {duplicateMeter.name} ».
              </Text>
              <Pressable
                onPress={() => onOpenExistingMeter?.(duplicateMeter)}
                style={styles.duplicateLinkBtn}
                accessibilityRole="button"
                accessibilityLabel={`Ouvrir le compteur ${duplicateMeter.name}`}
              >
                <Text style={styles.duplicateLinkText}>
                  Ouvrir le compteur {duplicateMeter.name} ›
                </Text>
              </Pressable>
            </View>
          )}

          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Nom du compteur</Text>
            <TextInput
              value={meterName}
              onChangeText={handleNameChange}
              placeholder={
                isDuplicate || availablePresets.length === 0
                  ? 'Ex. : Maison 2'
                  : `Ex. : ${availablePresets[0]}`
              }
              placeholderTextColor="#94a3b8"
              maxLength={24}
              style={styles.input}
              accessibilityLabel="Nom du compteur"
            />
          </View>

          {availablePresets.length > 0 && (
            <View
              style={[
                styles.chipsRow,
                availablePresets.length < 3 && styles.chipsRowStart,
              ]}
            >
              {availablePresets.map((preset) => {
                const active = selectedPreset === preset;
                return (
                  <Pressable
                    key={preset}
                    onPress={() => handleSelectPreset(preset)}
                    style={[styles.chip, active && styles.chipActive]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {preset}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {Boolean(errorMessage) && !isDuplicate && (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}
        </View>

        {/* Bouton principal ancré en bas */}
        <Pressable
          onPress={handleSubmit}
          disabled={isDuplicate}
          style={({ pressed }) => [
            styles.ctaButton,
            isDuplicate && styles.ctaButtonDisabled,
            !isDuplicate && pressed && styles.ctaButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityState={{ disabled: isDuplicate }}
          accessibilityLabel="Associer le compteur"
        >
          <Text style={styles.ctaText}>Associer le compteur</Text>
        </Pressable>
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
  inner: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 48,
    height: 48,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  backChevron: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 32,
    lineHeight: 36,
    color: '#0047ab',
  },
  skipBtn: {
    minWidth: 88,
    height: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  skipText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: '#0047ab',
  },
  skipPlaceholder: {
    width: 48,
    height: 48,
  },
  mainContent: {
    width: '100%',
    alignItems: 'center',
  },
  badgeCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  badgeCircleCompact: {
    width: 88,
    height: 88,
    borderRadius: 44,
    marginBottom: 14,
  },
  badgeSymbol: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 40,
    lineHeight: 46,
    color: '#0047ab',
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 32,
    color: '#0a2463',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 24,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
  },
  fieldBlock: {
    width: '100%',
    marginBottom: 16,
  },
  fieldBlockTight: {
    marginTop: 8,
    marginBottom: 12,
  },
  label: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 18,
    color: '#0a2463',
    marginBottom: 8,
  },
  input: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#94a3b8',
    paddingHorizontal: 16,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 16,
    color: '#0a2463',
  },
  inputDuplicate: {
    borderColor: '#dc2626',
    borderWidth: 1.5,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 14,
  },
  tabularInput: {
    fontVariant: ['tabular-nums'],
  },
  duplicateCard: {
    width: '100%',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#dc2626',
    borderRadius: 16,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 14,
    gap: 6,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  duplicateTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
    color: '#dc2626',
  },
  duplicateBody: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
  },
  duplicateLinkBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    marginTop: 2,
  },
  duplicateLinkText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 19,
    color: '#0047ab',
  },
  chipsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    gap: 12,
  },
  chipsRowStart: {
    justifyContent: 'flex-start',
  },
  chip: {
    minWidth: 90,
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: '#0047ab',
  },
  chipText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 13,
    color: '#0a2463',
  },
  chipTextActive: {
    color: '#ffffff',
  },
  errorBanner: {
    width: '100%',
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
  ctaButton: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaButtonDisabled: {
    opacity: 0.45,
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
