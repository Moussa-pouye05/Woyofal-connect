import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import IconChevronLeftBlue from '../../assets/icon-chevron-left-blue.svg';
import EmergencyCreditConfirmBottomSheet from '../components/EmergencyCreditConfirmBottomSheet';
import BoutonPrincipal from '../components/BoutonPrincipal';

/**
 * Écran Crédit d'urgence · Demande-crédit (Figma 374:12730 — 390×844)
 * - Strictement contenu dans la hauteur visible sans scroll
 * - Le clic sur « Demander le crédit d’urgence » ouvre EmergencyCreditConfirmBottomSheet en Open Overlay
 */
export default function EmergencyCreditScreen({
  meter,
  onBack,
  onConfirmRequest,
  onConfirmForceError,
  topInset = 0,
  bottomInset = 0,
}) {
  const [showConfirmSheet, setShowConfirmSheet] = useState(false);

  const activeMeter = meter || {
    id: 'default',
    name: 'Maison',
    formattedNumber: '0000 0000 000',
    balance: '0',
    hasActiveEmergencyCredit: false,
  };

  const currentBalanceNum =
    parseFloat(String(activeMeter.balance ?? '0').replace(',', '.')) || 0;
  const isZeroBalance = currentBalanceNum <= 0;

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.content,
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
            <IconChevronLeftBlue width={24} height={24} />
          </Pressable>
          <Text style={styles.headerTitle}>Crédit d’urgence</Text>
        </View>

        {/* Carte Compteur */}
        <View style={styles.card}>
          <View style={styles.cardTopRow}>
            <Text style={styles.meterName}>{activeMeter.name}</Text>
            <View style={styles.activePill}>
              <Text style={styles.activePillText}>Actif</Text>
            </View>
          </View>

          <Text style={styles.meterNumber}>
            N° {activeMeter.formattedNumber}
          </Text>

          <View style={styles.balanceRow}>
            <Text style={styles.balanceLabel}>Solde actuel</Text>
            <Text style={styles.balanceValue}>{activeMeter.balance} kWh</Text>
          </View>
        </View>

        {/* Carte Conditions du crédit d'urgence */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Besoin d’électricité à distance</Text>
          <Text style={styles.cardSubtitle}>
            Vous pouvez demander un crédit d’urgence directement depuis votre
            application.
          </Text>

          <View style={styles.divider} />

          <Text style={styles.conditionsTitle}>Conditions vérifiées</Text>

          <View style={styles.conditionRow}>
            <Text style={styles.checkIcon}>✓</Text>
            <Text style={styles.conditionText}>
              Aucun crédit d’urgence en cours
            </Text>
          </View>

          <View style={styles.conditionRow}>
            <Text style={styles.checkIcon}>✓</Text>
            <Text style={styles.conditionText}>
              Remboursement automatique lors de votre prochaine recharge
            </Text>
          </View>
        </View>

        <View style={styles.spacer} />

        {/* Bouton principal */}
        <BoutonPrincipal
          label="Demander le crédit d’urgence"
          variant="principal"
          fullWidth
          disabled={!isZeroBalance}
          onPress={() => {
            if (!isZeroBalance) return;
            setShowConfirmSheet(true);
          }}
        />
      </View>

      {/* Open Overlay · Confirmation de la demande (Figma 374:12839) */}
      <EmergencyCreditConfirmBottomSheet
        visible={showConfirmSheet}
        meter={activeMeter}
        onClose={() => setShowConfirmSheet(false)}
        onConfirm={(m) => {
          setShowConfirmSheet(false);
          onConfirmRequest?.(m);
        }}
        onConfirmForceError={(m) => {
          setShowConfirmSheet(false);
          onConfirmForceError?.(m);
        }}
        bottomInset={bottomInset}
      />
    </View>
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
    gap: 16,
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
  card: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  meterName: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
  },
  activePill: {
    backgroundColor: '#dcfce7',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  activePillText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#16a34a',
  },
  meterNumber: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceLabel: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
  },
  balanceValue: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 32,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  cardTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 26,
    color: '#0a2463',
  },
  cardSubtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 15,
    lineHeight: 21,
    color: '#64748b',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#e2e8f0',
  },
  conditionsTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 23,
    color: '#0a2463',
  },
  conditionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkIcon: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 22,
    color: '#16a34a',
    width: 18,
  },
  conditionText: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 15,
    lineHeight: 22,
    color: '#0a2463',
  },
  spacer: {
    flex: 1,
  },
});
