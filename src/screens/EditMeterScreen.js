import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const NAME_PRESETS = ['Maison', 'Boutique', 'Parent'];
const ALERT_THRESHOLDS = [5, 10, 15];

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
    if (!canSave) return;
    onSave?.({
      ...activeMeter,
      name: trimmedName,
      alertThreshold: threshold,
    });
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
      {/* En-tête · Retour */}
      <View style={styles.headerRow}>
        <Pressable
          onPress={onBack}
          hitSlop={12}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <Text style={styles.backChevron}>‹</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Modifier le compteur</Text>
      </View>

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
                <Pressable
                  key={preset}
                  onPress={() => setName(preset)}
                  style={[
                    styles.choiceChip,
                    isSelected && styles.choiceChipSelected,
                  ]}
                  accessibilityRole="button"
                >
                  <Text
                    style={[
                      styles.choiceChipText,
                      isSelected && styles.choiceChipTextSelected,
                    ]}
                  >
                    {preset}
                  </Text>
                </Pressable>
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
              <Pressable
                key={val}
                onPress={() => setThreshold(val)}
                style={[
                  styles.choiceChip,
                  isSelected && styles.choiceChipSelected,
                ]}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.choiceChipText,
                    isSelected && styles.choiceChipTextSelected,
                  ]}
                >
                  {val} kWh
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Bouton principal */}
      <Pressable
        onPress={handleSave}
        disabled={!canSave}
        style={({ pressed }) => [
          styles.primaryBtn,
          !canSave && styles.primaryBtnDisabled,
          pressed && canSave && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Enregistrer les modifications"
      >
        <Text style={styles.primaryBtnText}>Enregistrer les modifications</Text>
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
    gap: 16,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 40,
  },
  backBtn: {
    width: 36,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  backChevron: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 34,
    lineHeight: 38,
    color: '#0047ab',
  },
  headerTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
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
    height: 48,
    borderRadius: 20,
    backgroundColor: '#e5e9f0',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  choiceChipSelected: {
    backgroundColor: '#0047ab',
  },
  choiceChipText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    color: '#0a2463',
  },
  choiceChipTextSelected: {
    color: '#ffffff',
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
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryBtnDisabled: {
    backgroundColor: '#94a3b8',
  },
  primaryBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#ffffff',
  },
  pressed: {
    opacity: 0.9,
  },
});
