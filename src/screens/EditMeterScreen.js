import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import IconChevronLeftBlue from '../../assets/icon-chevron-left-blue.svg';
import BoutonPrincipal from '../components/BoutonPrincipal';

const NAME_PRESETS = ['Maison', 'Boutique', 'Parent'];
const ALERT_THRESHOLDS = [5, 10, 15];
const SAVE_DELAY_MS = 1200;

function normalizeName(value) {
  return String(value ?? '').trim().toLowerCase();
}

/**
 * Écran Modifier le compteur (Figma 374:12699 — 390×844)
 * - Numéro de compteur affiché en lecture seule (« Non modifiable »)
 * - Modification du nom + propositions filtrant les noms déjà utilisés par d'autres compteurs
 * - Choix du seuil d'alerte crédit faible (5 kWh, 10 kWh, 15 kWh)
 * - Strictement contenu dans la hauteur visible sans scroll
 */
export default function EditMeterScreen({
  meter,
  existingMeters = [],
  onBack,
  onSave,
  topInset = 0,
  bottomInset = 0,
}) {
  const activeMeter = meter || {
    id: 'default',
    name: 'Maison',
    formattedNumber: '0000 0000 000',
    alertThreshold: 5,
  };

  const [name, setName] = useState(activeMeter.name || '');
  const [threshold, setThreshold] = useState(activeMeter.alertThreshold ?? 5);
  const [nameFocused, setNameFocused] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const saveTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const otherUsedNames = useMemo(
    () =>
      existingMeters
        .filter((m) => m.id !== activeMeter.id)
        .map((m) => normalizeName(m.name)),
    [existingMeters, activeMeter.id]
  );

  const availablePresets = useMemo(
    () =>
      NAME_PRESETS.filter(
        (preset) => !otherUsedNames.includes(normalizeName(preset))
      ),
    [otherUsedNames]
  );

  const trimmedName = name.trim();
  const isDuplicateName =
    trimmedName.length > 0 && otherUsedNames.includes(normalizeName(trimmedName));
  const canSave = trimmedName.length > 0 && !isDuplicateName;

  const handleSave = () => {
    if (!canSave || isSaving) return;
    setIsSaving(true);
    saveTimerRef.current = setTimeout(() => {
      setIsSaving(false);
      onSave?.({
        ...activeMeter,
        name: trimmedName,
        alertThreshold: threshold,
      });
    }, SAVE_DELAY_MS);
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(topInset + 10, 44),
          paddingBottom: Math.max(bottomInset + 20, 24),
        },
      ]}
    >
      {/* En-tête · Retour (fixe) */}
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
        <Text style={styles.headerTitle}>Modifier le compteur</Text>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled"
      >
      {/* Formulaire */}
      <View style={styles.formCard}>
        {/* Numéro de compteur (non modifiable) */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Numéro de compteur</Text>
          <View style={styles.disabledInput}>
            <Text style={styles.disabledInputText}>
              N° {activeMeter.formattedNumber}
            </Text>
          </View>
          <Text style={styles.helperText}>Non modifiable</Text>
        </View>

        {/* Nom du compteur */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Nom du compteur</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            editable={!isSaving}
            onFocus={() => setNameFocused(true)}
            onBlur={() => setNameFocused(false)}
            placeholder="Ex : Maison"
            placeholderTextColor="#94a3b8"
            style={[
              styles.textInput,
              nameFocused && styles.textInputFocused,
              isDuplicateName && styles.textInputError,
              Platform.OS === 'web' && { outlineStyle: 'none' },
            ]}
            accessibilityLabel="Nom du compteur"
          />
          {isDuplicateName ? (
            <Text style={styles.errorText}>
              Un autre compteur porte déjà ce nom.
            </Text>
          ) : null}
        </View>

        {/* Propositions de catégorie */}
        {availablePresets.length > 0 && (
          <View style={styles.chipsRow}>
            {availablePresets.map((preset) => {
              const isSelected = normalizeName(name) === normalizeName(preset);
              return (
                <BoutonPrincipal
                  key={preset}
                  label={preset}
                  variant={isSelected ? 'filtreActive' : 'filtreDesactive'}
                  compact
                  disabled={isSaving}
                  onPress={() => setName(preset)}
                  accessibilityState={{ selected: isSelected }}
                  style={styles.choiceChip}
                />
              );
            })}
          </View>
        )}

        {/* Alerte crédit faible */}
        <Text style={styles.sectionSubTitle}>Alerte crédit faible</Text>

        <View style={styles.chipsRow}>
          {ALERT_THRESHOLDS.map((val) => {
            const isSelected = threshold === val;
            return (
              <BoutonPrincipal
                key={val}
                label={`${val} kWh`}
                variant={isSelected ? 'filtreActive' : 'filtreDesactive'}
                compact
                disabled={isSaving}
                onPress={() => setThreshold(val)}
                accessibilityState={{ selected: isSelected }}
                style={styles.choiceChip}
              />
            );
          })}
        </View>
      </View>

      {/* Bouton principal */}
      <BoutonPrincipal
        label="Enregistrer les modifications"
        loadingLabel="Enregistrement…"
        variant="principal"
        fullWidth
        disabled={!canSave}
        loading={isSaving}
        onPress={handleSave}
        style={styles.primaryBtn}
      />
      </ScrollView>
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
    gap: 16,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 40,
  },
  backBtn: {
    width: 36,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    gap: 16,
    paddingBottom: 12,
  },
  formCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 13,
    color: '#0a2463',
  },
  disabledInput: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  disabledInputText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 14,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  helperText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    color: '#5f6b7a',
  },
  textInput: {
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
  textInputFocused: {
    borderColor: '#0047ab',
    borderWidth: 1.5,
  },
  textInputError: {
    borderColor: '#dc2626',
    borderWidth: 1.5,
  },
  errorText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    color: '#dc2626',
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  choiceChip: {
    flex: 1,
  },
  sectionSubTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
    color: '#0a2463',
    marginTop: 2,
  },
  primaryBtn: {
    marginTop: 4,
  },
  disabledControl: {
    opacity: 0.45,
  },
});
