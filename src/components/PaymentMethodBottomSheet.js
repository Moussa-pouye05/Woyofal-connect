import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { formatFcfa } from '../utils/formatters';
import BottomSheetModal from './BottomSheetModal';
import BoutonPrincipal from './BoutonPrincipal';

const logoWave = require('../../assets/payment-wave.png');
const logoOrangeMoney = require('../../assets/payment-orange-money.png');
const logoYas = require('../../assets/payment-yas.png');

const PAYMENT_METHODS = [
  {
    id: 'wave',
    label: 'Wave',
    logo: logoWave,
    logoStyle: { width: 44, height: 44, borderRadius: 10 },
  },
  {
    id: 'orange_money',
    label: 'Orange Money',
    logo: logoOrangeMoney,
    logoStyle: { width: 47, height: 32, borderRadius: 8 },
  },
  {
    id: 'yas',
    label: 'Yas',
    logo: logoYas,
    logoStyle: { width: 44, height: 44, borderRadius: 10 },
  },
];

/**
 * Bottom Sheet · Moyen de paiement (Figma 374:12573 — OPEN OVERLAY)
 * Arrière-plan sombre bloquant tout clic extérieur et fermeture au clic en dehors.
 */
export default function PaymentMethodBottomSheet({
  visible,
  amount,
  selectedMethod = 'wave',
  onSelectMethod,
  onConfirmPayment,
  onClose,
  bottomInset = 0,
}) {
  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      backdropAccessibilityLabel="Fermer le choix du moyen de paiement"
      sheetStyle={[
        styles.sheet,
        { paddingBottom: Math.max(bottomInset + 16, 24) },
      ]}
    >
      {/* Poignée de fermeture */}
      <Pressable
        onPress={onClose}
        style={styles.handleHitArea}
        accessibilityRole="button"
        accessibilityLabel="Fermer"
      >
        <View style={styles.handleBar} />
      </Pressable>

      {/* En-tête : Moyen de paiement + bouton × */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Moyen de paiement</Text>
        <Pressable
          onPress={onClose}
          style={styles.closeBtn}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Fermer"
        >
          <Text style={styles.closeIcon}>×</Text>
        </Pressable>
      </View>

      {/* Liste des 3 moyens de paiement */}
      <View style={styles.methodsList}>
        {PAYMENT_METHODS.map((method) => {
          const isSelected = selectedMethod === method.id;
          return (
            <Pressable
              key={method.id}
              onPress={() => onSelectMethod?.(method.id)}
              style={({ pressed }) => [
                styles.methodRow,
                isSelected && styles.methodRowSelected,
                pressed && styles.methodRowPressed,
              ]}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              accessibilityLabel={method.label}
            >
              <View style={styles.logoSlot}>
                <Image
                  source={method.logo}
                  style={method.logoStyle}
                  resizeMode="contain"
                />
              </View>

              <Text style={styles.methodLabel}>{method.label}</Text>

              <View
                style={[
                  styles.radioOuter,
                  isSelected && styles.radioOuterSelected,
                ]}
              >
                {isSelected && <View style={styles.radioInner} />}
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Bouton principal Payer X FCFA */}
      <BoutonPrincipal
        label={`Payer ${formatFcfa(amount)} FCFA`}
        variant="principal"
        fullWidth
        onPress={() => onConfirmPayment?.(selectedMethod, amount)}
      />
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 16,
  },
  handleHitArea: {
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 24,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#cbd5e1',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 26,
    color: '#0a2463',
  },
  closeBtn: {
    width: 44,
    height: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  closeIcon: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 26,
    lineHeight: 28,
    color: '#64748b',
  },
  methodsList: {
    gap: 12,
  },
  methodRow: {
    height: 64,
    width: '100%',
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  methodRowSelected: {
    borderWidth: 2,
    borderColor: '#0047ab',
  },
  methodRowPressed: {
    backgroundColor: '#f8fafc',
  },
  logoSlot: {
    width: 50,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  methodLabel: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 22,
    color: '#0a2463',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.75,
    borderColor: '#94a3b8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: '#0047ab',
    borderWidth: 2,
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: '#0047ab',
  },
});
