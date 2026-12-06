import React, { useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import PaymentMethodBottomSheet from '../components/PaymentMethodBottomSheet';
import { formatFcfa } from '../utils/formatters';

const QUICK_AMOUNT_ROWS = [
  [1000, 2000],
  [5000, 10000],
  [15000, 20000],
];

const MIN_RECHARGE_FCFA = 1000;

/**
 * Écran Recharger le compteur (Figma 374:14607 & 374:14636 — 390×844)
 * Ouvre PaymentMethodBottomSheet (374:12573) en overlay sans changer de page.
 */
export default function RechargeScreen({
  meter,
  onBack,
  onConfirmPayment,
  topInset = 0,
  bottomInset = 0,
}) {
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [customDigits, setCustomDigits] = useState('');
  const [paymentSheetOpen, setPaymentSheetOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('wave');

  const activeMeter = meter || {
    name: 'Maison',
    formattedNumber: '0000 0000 000',
  };

  const customAmount = customDigits ? parseInt(customDigits, 10) : 0;
  const activeAmount = selectedPreset !== null ? selectedPreset : customAmount;
  const isAmountValid = activeAmount >= MIN_RECHARGE_FCFA;
  const isBelowMinimum = customAmount > 0 && customAmount < MIN_RECHARGE_FCFA && selectedPreset === null;

  // Estimation crédit kWh (000 kWh tant qu'aucun montant valide n'est sélectionné)
  const estimatedKwh = isAmountValid
    ? Math.max(1, Math.round((activeAmount / 1000) * 9))
    : null;

  const handleSelectPreset = (value) => {
    Keyboard.dismiss();
    setSelectedPreset(value);
    setCustomDigits('');
  };

  const handleCustomChange = (text) => {
    const clean = text.replace(/\D/g, '').slice(0, 7);
    setCustomDigits(clean);
    const parsed = clean ? parseInt(clean, 10) : 0;
    const flatPresets = QUICK_AMOUNT_ROWS.flat();
    setSelectedPreset(flatPresets.includes(parsed) ? parsed : null);
  };

  const handleOpenPaymentSheet = () => {
    if (!isAmountValid) return;
    Keyboard.dismiss();
    setPaymentSheetOpen(true);
  };

  const handleClosePaymentSheet = () => {
    // Ferme le bottom sheet et conserve le montant saisi
    setPaymentSheetOpen(false);
  };

  const handlePaymentConfirm = (methodId, amount) => {
    setPaymentSheetOpen(false);
    onConfirmPayment?.({
      meter: activeMeter,
      amount,
      methodId,
      estimatedKwh,
    });
  };

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            styles.screen,
            {
              paddingTop: Math.max(topInset + 12, 32),
              paddingBottom: Math.max(bottomInset + 16, 20),
            },
          ]}
        >
          {/* En-tête · Recharger */}
          <View style={styles.headerRow}>
            <Pressable
              onPress={onBack}
              style={styles.backBtn}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Retour"
            >
              <Text style={styles.backChevron}>‹</Text>
            </Pressable>
            <Text style={styles.headerTitle}>Recharger</Text>
          </View>

          {/* Carte compteur sélectionné */}
          <View style={styles.meterCard}>
            <Text style={styles.meterName}>{activeMeter.name}</Text>
            <Text style={styles.meterNumber}>
              N° {activeMeter.formattedNumber}
            </Text>
          </View>

          {/* Carte Choix du montant */}
          <View style={styles.amountCard}>
            <Text style={styles.sectionTitle}>Choisissez un montant</Text>

            {/* Grille 3×2 de montants rapides */}
            <View style={styles.presetsGrid}>
              {QUICK_AMOUNT_ROWS.map((row, rowIdx) => (
                <View key={rowIdx} style={styles.presetsRow}>
                  {row.map((val) => {
                    const isSelected = activeAmount === val;
                    return (
                      <Pressable
                        key={val}
                        onPress={() => handleSelectPreset(val)}
                        style={({ pressed }) => [
                          styles.presetPill,
                          isSelected && styles.presetPillSelected,
                          pressed && !isSelected && styles.presetPillPressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={`${formatFcfa(val)} FCFA`}
                      >
                        <Text
                          style={[
                            styles.presetValue,
                            isSelected && styles.presetValueSelected,
                          ]}
                        >
                          {formatFcfa(val)}
                        </Text>
                        <Text
                          style={[
                            styles.presetCurrency,
                            isSelected && styles.presetCurrencySelected,
                          ]}
                        >
                          FCFA
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>

            {/* Montant personnalisé */}
            <Text style={styles.customLabel}>Montant personnalisé</Text>

            <View
              style={[
                styles.customInputBox,
                customDigits.length > 0 && !isBelowMinimum && styles.customInputBoxActive,
                isBelowMinimum && styles.customInputBoxError,
              ]}
            >
              <TextInput
                value={customDigits ? formatFcfa(customDigits) : ''}
                onChangeText={handleCustomChange}
                placeholder="Ex. : 5 000"
                placeholderTextColor="#64748b"
                keyboardType="number-pad"
                style={styles.customInput}
                accessibilityLabel="Montant personnalisé en FCFA"
              />
              <Text style={styles.customSuffix}>FCFA</Text>
            </View>

            <Text
              style={[
                styles.minHint,
                isBelowMinimum && styles.minHintError,
              ]}
            >
              Montant minimum : 1 000 FCFA
            </Text>

            {/* Crédit estimé */}
            <View style={styles.estimateBanner}>
              <Text style={styles.estimateText}>
                Crédit estimé : {isAmountValid ? `${estimatedKwh} kWh` : '000 kWh'}
              </Text>
            </View>

            {/* Bouton Payer */}
            <Pressable
              onPress={handleOpenPaymentSheet}
              disabled={!isAmountValid}
              style={({ pressed }) => [
                styles.payButton,
                !isAmountValid && styles.payButtonDisabled,
                isAmountValid && pressed && styles.payButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ disabled: !isAmountValid }}
              accessibilityLabel={
                isAmountValid ? `Payer ${formatFcfa(activeAmount)} FCFA` : 'Payer'
              }
            >
              <Text
                style={[
                  styles.payButtonText,
                  !isAmountValid && styles.payButtonTextDisabled,
                ]}
              >
                {isAmountValid
                  ? `Payer ${formatFcfa(activeAmount)} FCFA`
                  : 'Payer'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Bottom Sheet Moyen de paiement (OPEN OVERLAY sans changer de page) */}
      <PaymentMethodBottomSheet
        visible={paymentSheetOpen}
        amount={activeAmount}
        selectedMethod={paymentMethod}
        onSelectMethod={setPaymentMethod}
        onConfirmPayment={handlePaymentConfirm}
        onClose={handleClosePaymentSheet}
        bottomInset={bottomInset}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'relative',
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f7fa',
    overflow: 'hidden',
  },
  flexOne: {
    flex: 1,
  },
  screen: {
    flex: 1,
    paddingHorizontal: 16,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
  },
  backBtn: {
    width: 36,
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
  headerTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 26,
    color: '#0a2463',
  },
  meterCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 4,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 2,
  },
  meterName: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 23,
    color: '#0a2463',
  },
  meterNumber: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  amountCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
  },
  presetsGrid: {
    gap: 12,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  presetPill: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#94a3b8',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  presetPillSelected: {
    backgroundColor: '#0047ab',
    borderColor: '#0047ab',
  },
  presetPillPressed: {
    backgroundColor: '#f8fafc',
  },
  presetValue: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 19,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  presetValueSelected: {
    color: '#ffffff',
  },
  presetCurrency: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 10,
    lineHeight: 13,
    color: '#5f6b7a',
  },
  presetCurrencySelected: {
    color: '#ffffff',
  },
  customLabel: {
    marginTop: 2,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
    color: '#0a2463',
  },
  customInputBox: {
    height: 52,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  customInputBoxActive: {
    borderColor: '#0047ab',
    borderWidth: 1.5,
  },
  customInputBoxError: {
    borderColor: '#dc2626',
    borderWidth: 1.5,
    backgroundColor: '#fef2f2',
  },
  customInput: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 16,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  customSuffix: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#0a2463',
  },
  minHint: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: '#64748b',
  },
  minHintError: {
    color: '#dc2626',
  },
  estimateBanner: {
    width: '100%',
    backgroundColor: '#e8f0fe',
    borderRadius: 12,
    padding: 12,
  },
  estimateText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#0047ab',
    fontVariant: ['tabular-nums'],
  },
  payButton: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    backgroundColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  payButtonDisabled: {
    backgroundColor: '#e2e8f0',
  },
  payButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  payButtonText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    color: '#ffffff',
    fontVariant: ['tabular-nums'],
  },
  payButtonTextDisabled: {
    color: '#4b5563',
  },
});
