import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import BottomSheetModal from './BottomSheetModal';
import BoutonPrincipal from './BoutonPrincipal';

/**
 * Feuille du bas (Open Overlay) · Confirmation crédit d'urgence (Figma 374:12839)
 */
export default function EmergencyCreditConfirmBottomSheet({
  visible,
  meter,
  onClose,
  onConfirm,
  onConfirmForceError,
  bottomInset = 0,
}) {
  if (!visible || !meter) return null;

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      animationMode="dissolve"
      backdropAccessibilityLabel="Fermer la confirmation du crédit d’urgence"
      sheetStyle={[
        styles.sheet,
        { paddingBottom: Math.max(bottomInset + 16, 24) },
      ]}
    >
      {/* Bouton fermer en haut à droite */}
      <View style={styles.closeRow}>
        <Pressable
          onPress={onClose}
          hitSlop={12}
          style={styles.closeBtn}
          accessibilityRole="button"
          accessibilityLabel="Fermer"
        >
          <Text style={styles.closeText}>×</Text>
        </Pressable>
      </View>

      {/* Symbole interrogation */}
      <View style={styles.symbolWrap}>
        <View style={styles.symbolCircle}>
          <Text style={styles.symbolIcon}>?</Text>
        </View>
      </View>

      <Text style={styles.title}>Confirmation de la demande</Text>

      {/* Récapitulatif de la demande */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Compteur</Text>
          <Text style={styles.summaryValue}>{meter.name}</Text>
        </View>
        <Text style={styles.meterNumber}>N° {meter.formattedNumber}</Text>
        <Text style={styles.treatmentText}>
          Traitement : activation automatique à distance
        </Text>
      </View>

      {/* Bouton Principal */}
      <BoutonPrincipal
        label="Confirmer et activer"
        variant="principal"
        fullWidth
        onPress={() => onConfirm?.(meter)}
        onLongPress={() => onConfirmForceError?.(meter)}
        delayLongPress={650}
        style={styles.primaryBtn}
      />

      {/* Bouton Annuler */}
      <BoutonPrincipal
        label="Annuler"
        variant="secondaire"
        fullWidth
        onPress={onClose}
      />
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    paddingTop: 14,
    paddingHorizontal: 24,
    gap: 14,
  },
  closeRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 26,
    lineHeight: 30,
    color: '#64748b',
  },
  symbolWrap: {
    alignItems: 'center',
  },
  symbolCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolIcon: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 32,
    lineHeight: 38,
    color: '#0047ab',
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 32,
    color: '#0a2463',
    textAlign: 'center',
  },
  summaryCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  summaryLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
  },
  summaryValue: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 19,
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
  treatmentText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
    color: '#0a2463',
  },
  primaryBtn: {
    marginTop: 6,
  },
});
