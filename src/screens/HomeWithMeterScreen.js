import React, { useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import IconBellAlert from '../../assets/icon-bell-alert.svg';
import IconChevronRight from '../../assets/icon-chevron-right.svg';
import IconBolt from '../../assets/icon-bolt.svg';
import IconSearch from '../../assets/icon-search.svg';
import BottomNavBar from '../components/BottomNavBar';
import TransactionDetailBottomSheet from '../components/TransactionDetailBottomSheet';
import { formatFcfa } from '../utils/formatters';

const LOW_BALANCE_THRESHOLD_KWH = 10;

function parseKwh(balanceStr) {
  return parseFloat(String(balanceStr ?? '0').replace(',', '.')) || 0;
}

function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function matchesTransaction(tx, rawQuery) {
  const q = normalizeSearchText(rawQuery);
  if (!q) return true;

  const formattedAmount = formatFcfa(tx.amount);
  const meterDigits = String(tx.meterFormattedNumber ?? '').replace(/\D/g, '');
  const fields = [
    tx.meterName,
    tx.methodLabel,
    tx.dateLabel,
    tx.amount,
    formattedAmount,
    `${tx.amount} fcfa`,
    `${formattedAmount} fcfa`,
    tx.meterFormattedNumber,
    meterDigits,
    tx.kwhAdded ? `${tx.kwhAdded} kwh` : '',
    tx.transactionId,
    tx.referenceId,
    tx.id,
  ]
    .map(normalizeSearchText)
    .filter(Boolean);

  const hay = fields.join(' | ');
  if (hay.includes(q)) return true;

  // Regroupe les chiffres séparés par des espaces (ex: "5 000" -> "5000", "0421 8892" -> "04218892")
  const normalizedTokens = q
    .replace(/(\d)\s+(?=\d)/g, '$1')
    .split(' ')
    .filter(Boolean);

  return normalizedTokens.every((token) => hay.includes(token));
}

/**
 * Écran Accueil · Un ou plusieurs compteurs (Figma 374:12504 & 374:12459 — 390×844)
 * - Affiche l'alerte ambre « Crédit faible » dès qu'un compteur est <= 10 kWh,
 *   avec accès direct au bouton « Recharger » pour ce compteur.
 * - Affiche la carte « Dernières transactions » + recherche dès qu'au moins une transaction existe.
 * - Défilement vertical contrôlé uniquement sur le contenu principal au-dessus de BottomNavBar.
 */
export default function HomeWithMeterScreen({
  userName = 'Modou',
  meters = [],
  transactions = [],
  selectedMeterId,
  initialSearchQuery = '',
  onSelectMeter,
  onOpenMeterDetail,
  onAddMeterPress,
  onRechargePress,
  onNotificationsPress,
  onSelectTab,
  topInset = 0,
  bottomInset = 0,
}) {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const scrollViewRef = useRef(null);

  const activeMeter =
    meters.find((m) => m.id === selectedMeterId) ||
    meters[0] || {
      id: 'default',
      name: 'Maison',
      formattedNumber: '0000 0000 000',
      balance: '45,4',
      status: 'Suffisant',
      alertThreshold: LOW_BALANCE_THRESHOLD_KWH,
    };

  // Premier compteur ayant un crédit faible (<= seuil d'alerte) pour la bannière d'alerte (Figma 374:12473)
  const lowCreditMeter = useMemo(
    () =>
      meters.find(
        (m) =>
          m.status === 'Faible' ||
          parseKwh(m.balance) <= (m.alertThreshold ?? LOW_BALANCE_THRESHOLD_KWH)
      ) || null,
    [meters]
  );

  const isActiveMeterLow =
    activeMeter.status === 'Faible' ||
    parseKwh(activeMeter.balance) <=
      (activeMeter.alertThreshold ?? LOW_BALANCE_THRESHOLD_KWH);

  const filteredTransactions = useMemo(
    () => transactions.filter((tx) => matchesTransaction(tx, searchQuery)),
    [transactions, searchQuery]
  );

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollArea}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(topInset + 20, 48) },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header : Bonjour + cloche notifications */}
        <View style={styles.headerRow}>
          <Text style={styles.greeting}>Bonjour, {userName}</Text>
          <Pressable
            onPress={onNotificationsPress}
            hitSlop={8}
            style={({ pressed }) => [
              styles.bellBtn,
              pressed && { opacity: 0.75 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
          >
            <View pointerEvents="none">
              <IconBellAlert width={24.9} height={24.9} />
            </View>
          </Pressable>
        </View>

        {/* Rangée des compteurs + bouton + Ajouter */}
        <View style={styles.metersRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.meterChipsScroll}
            style={styles.meterChipsContainer}
          >
            {meters.map((meter) => {
              const isSelected = meter.id === activeMeter.id;
              return (
                <Pressable
                  key={meter.id}
                  onPress={() => onSelectMeter?.(meter.id)}
                  style={[
                    styles.meterChip,
                    isSelected && styles.meterChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.meterChipText,
                      isSelected && styles.meterChipTextActive,
                    ]}
                  >
                    {meter.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Pressable
            onPress={onAddMeterPress}
            style={({ pressed }) => [
              styles.addChipBtn,
              pressed && styles.addChipBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Ajouter un compteur"
          >
            <Text style={styles.addChipText}>+ Ajouter</Text>
          </Pressable>
        </View>

        {/* Alerte de crédit faible (Figma 374:12473) */}
        {lowCreditMeter && (
          <View style={styles.lowCreditCard} accessibilityRole="alert">
            <View style={styles.lowCreditTextCol}>
              <Text style={styles.lowCreditTitle}>
                Crédit faible : {lowCreditMeter.name}
              </Text>
              <Text style={styles.lowCreditKwh}>
                {lowCreditMeter.balance} kWh
              </Text>
            </View>
            <Pressable
              onPress={() => onRechargePress?.(lowCreditMeter)}
              style={({ pressed }) => [
                styles.lowCreditBtn,
                pressed && styles.lowCreditBtnPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Recharger ${lowCreditMeter.name}`}
            >
              <Text style={styles.lowCreditBtnText}>Recharger</Text>
            </Pressable>
          </View>
        )}

        {/* Carte bleue du solde du compteur actif */}
        <View style={styles.balanceCard}>
          <Pressable
            onPress={() => onOpenMeterDetail?.(activeMeter)}
            hitSlop={10}
            style={({ pressed }) => [
              styles.balanceCardHeaderTouchable,
              pressed && styles.balanceCardHeaderPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Ouvrir les détails du compteur ${activeMeter.name}`}
          >
            <View style={styles.cardTopRow} pointerEvents="none">
              <View style={styles.meterInfoCol}>
                <View style={styles.meterTitleRow}>
                  <Text style={styles.meterName}>{activeMeter.name}</Text>
                  <IconChevronRight width={16} height={16} />
                </View>
                <Text style={styles.meterNumber}>
                  N° {activeMeter.formattedNumber}
                </Text>
              </View>

              <View
                style={[
                  styles.statusBadge,
                  isActiveMeterLow && styles.statusBadgeLow,
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    isActiveMeterLow && styles.statusBadgeTextLow,
                  ]}
                >
                  {isActiveMeterLow ? 'Faible' : 'Suffisant'}
                </Text>
              </View>
            </View>

            <View style={styles.balanceRow} pointerEvents="none">
              <Text style={styles.balanceValue}>{activeMeter.balance}</Text>
              <Text style={styles.balanceUnit}>kWh</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => onRechargePress?.(activeMeter)}
            style={({ pressed }) => [
              styles.rechargeBtn,
              pressed && styles.rechargeBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Recharger le compteur"
          >
            <IconBolt width={21.55} height={24} />
            <Text style={styles.rechargeBtnText}>RECHARGER</Text>
          </Pressable>
        </View>

        {/* Dernières transactions (Figma 374:12487) ou état vide (Figma 374:12543) */}
        {transactions.length === 0 ? (
          <View style={styles.transactionsEmpty}>
            <Text style={styles.transactionsEmptyText}>
              Vos transactions s’affichent ici
            </Text>
          </View>
        ) : (
          <View style={styles.txCard}>
            <Text style={styles.txCardTitle}>Dernières transactions</Text>

            {filteredTransactions.length === 0 ? (
              <Text style={styles.txNoMatch}>
                Aucune transaction trouvée pour « {searchQuery.trim()} ».
              </Text>
            ) : (
              filteredTransactions.map((tx) => (
                <Pressable
                  key={tx.id}
                  onPress={() => setSelectedTransaction(tx)}
                  style={({ pressed }) => [
                    styles.txRow,
                    pressed && styles.txRowPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Voir le détail de la transaction ${tx.meterName}`}
                >
                  <View style={styles.txLeft}>
                    <Text style={styles.txTitle}>
                      {tx.meterName} · {tx.methodLabel}
                    </Text>
                    <Text style={styles.txDate}>{tx.dateLabel}</Text>
                  </View>
                  <View style={styles.txRight}>
                    <Text style={styles.txAmount}>
                      {tx.type === 'emergency'
                        ? 'Dépannage'
                        : `${formatFcfa(tx.amount)} FCFA`}
                    </Text>
                    <Text style={styles.txChevron}>›</Text>
                  </View>
                </Pressable>
              ))
            )}

            {/* Barre de recherche transaction (Figma 374:12499) */}
            <View style={styles.searchBox}>
              <IconSearch width={16} height={16} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                onFocus={() => {
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 120);
                }}
                placeholder="Rechercher une transaction"
                placeholderTextColor="#94a3b8"
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
                style={[
                  styles.searchInput,
                  Platform.OS === 'web' && { outlineStyle: 'none' },
                ]}
                accessibilityLabel="Rechercher une transaction"
              />
              {searchQuery.length > 0 && (
                <Pressable
                  onPress={() => setSearchQuery('')}
                  hitSlop={8}
                  style={styles.clearSearchBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Effacer la recherche"
                >
                  <Text style={styles.clearSearchText}>×</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
      </ScrollView>

      <BottomNavBar
        activeTab="accueil"
        onSelectTab={onSelectTab}
        bottomInset={bottomInset}
      />

      {/* Open Overlay · Détail de la transaction */}
      <TransactionDetailBottomSheet
        visible={Boolean(selectedTransaction)}
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        bottomInset={bottomInset}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f7fa',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  greeting: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
  },
  bellBtn: {
    width: 48,
    height: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  metersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  meterChipsContainer: {
    flex: 1,
  },
  meterChipsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 4,
  },
  meterChip: {
    minWidth: 90,
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  meterChipActive: {
    backgroundColor: '#0047ab',
  },
  meterChipText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 13,
    color: '#0a2463',
  },
  meterChipTextActive: {
    color: '#ffffff',
  },
  addChipBtn: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#e8f0fe',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addChipBtnPressed: {
    opacity: 0.8,
  },
  addChipText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 14,
    color: '#0047ab',
  },

  // Alerte crédit faible (Figma 374:12473)
  lowCreditCard: {
    width: '100%',
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 20,
  },
  lowCreditTextCol: {
    flex: 1,
    gap: 2,
  },
  lowCreditTitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#92400e',
  },
  lowCreditKwh: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#92400e',
    fontVariant: ['tabular-nums'],
  },
  lowCreditBtn: {
    minHeight: 48,
    paddingHorizontal: 8,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  lowCreditBtnPressed: {
    opacity: 0.7,
  },
  lowCreditBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: '#0a2463',
  },

  balanceCard: {
    width: '100%',
    backgroundColor: '#0047ab',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 4,
  },
  balanceCardHeaderTouchable: {
    width: '100%',
  },
  balanceCardHeaderPressed: {
    opacity: 0.85,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  meterInfoCol: {
    flex: 1,
  },
  meterTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  meterName: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#ffffff',
  },
  meterNumber: {
    marginTop: 4,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 18,
    color: '#dce6f7',
    fontVariant: ['tabular-nums'],
  },
  statusBadge: {
    backgroundColor: '#dcfce7',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  statusBadgeLow: {
    backgroundColor: '#fef3c7',
  },
  statusBadgeText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 13,
    color: '#15803d',
  },
  statusBadgeTextLow: {
    color: '#92400e',
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 20,
    marginBottom: 24,
  },
  balanceValue: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 32,
    lineHeight: 38,
    color: '#ffffff',
    fontVariant: ['tabular-nums'],
  },
  balanceUnit: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    color: '#dce6f7',
  },
  rechargeBtn: {
    alignSelf: 'center',
    width: 228,
    maxWidth: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: '#ffb703',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  rechargeBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  rechargeBtnText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    color: '#0a2463',
    letterSpacing: 0.4,
  },
  transactionsEmpty: {
    flex: 1,
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
  },
  transactionsEmptyText: {
    fontFamily: 'PlusJakartaSans_300Light',
    fontWeight: '300',
    fontSize: 17,
    lineHeight: 23,
    color: '#0a2463',
    textAlign: 'center',
  },

  // Carte Dernières transactions (Figma 374:12487)
  txCard: {
    marginTop: 16,
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  txCardTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 23,
    color: '#0a2463',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 10,
  },
  txRowPressed: {
    backgroundColor: '#f5f7fa',
  },
  txLeft: {
    flex: 1,
    gap: 4,
  },
  txRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  txChevron: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 18,
    lineHeight: 20,
    color: '#94a3b8',
  },
  txTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 19,
    color: '#0a2463',
  },
  txDate: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  txAmount: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 19,
    color: '#0a2463',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  txNoMatch: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    color: '#64748b',
    paddingVertical: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f5f7fa',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    color: '#0a2463',
    padding: 0,
  },
  clearSearchBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearSearchText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 17,
    color: '#475569',
  },
});
