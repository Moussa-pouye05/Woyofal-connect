import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import IconBoltAccent from '../../assets/icon-bolt-accent.svg';
import RemoveMeterBottomSheet from '../components/RemoveMeterBottomSheet';

const CONSUMPTION_BY_PERIOD = {
  '7j': {
    kwhLabel: '48,34 kWh',
    fcfaLabel: '12 000 FCFA',
    days: [
      { key: 'L', label: 'L', value: '5,8' },
      { key: 'M1', label: 'M', value: '6,4' },
      { key: 'M2', label: 'M', value: '6,1' },
      { key: 'J', label: 'J', value: '7,2' },
      { key: 'V', label: 'V', value: '6,9' },
      { key: 'S', label: 'S', value: '8,1' },
      { key: 'D', label: 'D', value: '7,8' },
    ],
  },
  '30j': {
    kwhLabel: '186,20 kWh',
    fcfaLabel: '45 000 FCFA',
    days: [
      { key: 'L', label: 'L', value: '24,5' },
      { key: 'M1', label: 'M', value: '27,8' },
      { key: 'M2', label: 'M', value: '25,1' },
      { key: 'J', label: 'J', value: '28,4' },
      { key: 'V', label: 'V', value: '26,9' },
      { key: 'S', label: 'S', value: '27,3' },
      { key: 'D', label: 'D', value: '26,2' },
    ],
  },
};

/**
 * Écran Mon compteur · Détail (Figma 374:12637 — 390×844)
 * - Strictement contenu dans la hauteur visible sans scroll
 * - Bouton « Supprimer » ouvre RemoveMeterBottomSheet en Open Overlay sur l'écran courant
 */
export default function MeterDetailScreen({
  meter,
  onBack,
  onEditPress,
  onConfirmRemove,
  onRechargePress,
  onEmergencyCreditPress,
  onConsultInfoPress,
  topInset = 0,
  bottomInset = 0,
}) {
  const [period, setPeriod] = useState('7j');
  const [selectedDayIndex, setSelectedDayIndex] = useState(1);
  const [showRemoveSheet, setShowRemoveSheet] = useState(false);

  const activeMeter = meter || {
    id: 'default',
    name: 'Maison',
    formattedNumber: '0000 0000 000',
    balance: '4,3',
    status: 'Suffisant',
    alertThreshold: 10,
  };

  const currentBalanceNum =
    parseFloat(String(activeMeter.balance ?? '0').replace(',', '.')) || 0;
  const isEmergencyCreditEnabled = currentBalanceNum <= 0;

  const periodData = CONSUMPTION_BY_PERIOD[period];

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.content,
          {
            paddingTop: Math.max(topInset + 10, 40),
            paddingBottom: Math.max(bottomInset + 16, 24),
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
          <Text style={styles.headerTitle}>Mon compteur</Text>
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

          <View style={styles.manageRow}>
            <Pressable
              onPress={() => onEditPress?.(activeMeter)}
              hitSlop={8}
              style={styles.manageBtn}
              accessibilityRole="button"
              accessibilityLabel="Modifier le compteur"
            >
              <Text style={styles.editText}>Modifier</Text>
            </Pressable>

            <Pressable
              onPress={() => setShowRemoveSheet(true)}
              hitSlop={8}
              style={styles.manageBtn}
              accessibilityRole="button"
              accessibilityLabel="Supprimer le compteur"
            >
              <Text style={styles.deleteText}>Supprimer</Text>
            </Pressable>
          </View>
        </View>

        {/* Carte Consommation */}
        <View style={styles.card}>
          <View style={styles.consumptionHeader}>
            <Text style={styles.sectionTitle}>Consommation</Text>
            <View style={styles.periodToggle}>
              <Pressable
                onPress={() => setPeriod('7j')}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.periodLabel,
                    period === '7j' && styles.periodLabelActive,
                  ]}
                >
                  7 j
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setPeriod('30j')}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.periodLabel,
                    period === '30j' && styles.periodLabelActive,
                  ]}
                >
                  30 j
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.indicatorsRow}>
            <Text style={styles.kwhTotal}>{periodData.kwhLabel}</Text>
            <Text style={styles.fcfaTotal}>{periodData.fcfaLabel}</Text>
          </View>

          <View style={styles.barsRow}>
            {periodData.days.map((day, idx) => {
              const isSelected = idx === selectedDayIndex;
              return (
                <Pressable
                  key={day.key}
                  onPress={() => setSelectedDayIndex(idx)}
                  style={styles.barCol}
                  accessibilityRole="button"
                  accessibilityLabel={`${day.label} : ${day.value} kWh`}
                >
                  <Text
                    style={[
                      styles.barValue,
                      !isSelected && styles.barValueHidden,
                    ]}
                  >
                    {day.value}
                  </Text>
                  <View
                    style={[
                      styles.barPill,
                      isSelected ? styles.barPillActive : styles.barPillIdle,
                    ]}
                  />
                  <Text style={styles.barDayLabel}>{day.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Bouton secondaire d'action */}
        <Pressable
          onPress={() => onConsultInfoPress?.(activeMeter)}
          style={({ pressed }) => [
            styles.outlineBtn,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
        >
          <Text style={styles.outlineBtnText}>
            Consulter les infos du compteur
          </Text>
        </Pressable>

        <View style={styles.spacer} />

        {/* Barre inférieure : Recharger + Crédit d'urgence */}
        <View style={styles.bottomActionsRow}>
          <Pressable
            onPress={() => onRechargePress?.(activeMeter)}
            style={({ pressed }) => [
              styles.rechargeBtn,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Recharger"
          >
            <IconBoltAccent width={15} height={22} />
            <Text style={styles.rechargeBtnText}>Recharger</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              if (!isEmergencyCreditEnabled) return;
              onEmergencyCreditPress?.(activeMeter);
            }}
            disabled={!isEmergencyCreditEnabled}
            style={({ pressed }) => [
              styles.emergencyBtn,
              !isEmergencyCreditEnabled && styles.emergencyBtnDisabled,
              pressed && isEmergencyCreditEnabled && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Crédit d’urgence"
            accessibilityState={{ disabled: !isEmergencyCreditEnabled }}
          >
            <Text
              style={[
                styles.emergencyBtnText,
                !isEmergencyCreditEnabled && styles.emergencyBtnTextDisabled,
              ]}
            >
              Crédit d’urgence
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Open Overlay · Retirer ce compteur (Figma 374:12865) */}
      <RemoveMeterBottomSheet
        visible={showRemoveSheet}
        meter={activeMeter}
        onClose={() => setShowRemoveSheet(false)}
        onConfirmRemove={(m) => {
          setShowRemoveSheet(false);
          onConfirmRemove?.(m);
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
    gap: 12,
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
  card: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 10,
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
    lineHeight: 18,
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
  manageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
  },
  manageBtn: {
    minHeight: 36,
    justifyContent: 'center',
  },
  editText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 19,
    color: '#0047ab',
  },
  deleteText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 19,
    color: '#dc2626',
  },
  consumptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
  },
  periodToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
  },
  periodLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
  },
  periodLabelActive: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    color: '#0047ab',
  },
  indicatorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kwhTotal: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  fcfaTotal: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  barCol: {
    width: 34,
    alignItems: 'center',
    gap: 6,
  },
  barValue: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 15,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  barValueHidden: {
    opacity: 0,
  },
  barPill: {
    width: 12,
    height: 64,
    borderRadius: 6,
  },
  barPillIdle: {
    backgroundColor: '#e8f0fe',
  },
  barPillActive: {
    backgroundColor: '#0047ab',
  },
  barDayLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#64748b',
  },
  outlineBtn: {
    width: '100%',
    height: 48,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#0047ab',
  },
  spacer: {
    flex: 1,
  },
  bottomActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rechargeBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#ffb703',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  rechargeBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#0047ab',
  },
  emergencyBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emergencyBtnDisabled: {
    backgroundColor: '#e2e8f0',
    borderColor: '#cbd5e1',
  },
  emergencyBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#0047ab',
  },
  emergencyBtnTextDisabled: {
    color: '#94a3b8',
  },
  pressed: {
    opacity: 0.88,
  },
});
