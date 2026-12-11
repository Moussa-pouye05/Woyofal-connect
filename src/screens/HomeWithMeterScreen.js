import React, { useEffect, useMemo, useState } from 'react';
import {
  AppState,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import IconBellAlert from '../../assets/icon-bell-alert.svg';
import IconChevronRight from '../../assets/icon-chevron-right.svg';
import IconBolt from '../../assets/icon-bolt.svg';
import BottomNavBar from '../components/BottomNavBar';
import BoutonPrincipal from '../components/BoutonPrincipal';
import MeterStatusBadge from '../components/MeterStatusBadge';
import TransactionDetailBottomSheet from '../components/TransactionDetailBottomSheet';
import { formatFcfa } from '../utils/formatters';

const LOW_BALANCE_THRESHOLD_KWH = 10;

function parseKwh(balanceStr) {
  return parseFloat(String(balanceStr ?? '0').replace(',', '.')) || 0;
}

function getTimeGreeting() {
  const hour = new Date().getHours();
  return hour >= 18 || hour < 5 ? 'Bonsoir' : 'Bonjour';
}

function SearchBlueIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 20 20" fill="none">
      <Circle
        cx={9.2}
        cy={9.2}
        r={5.8}
        stroke="#0047AB"
        strokeWidth={2}
      />
      <Path
        d="M13.6 13.6L17.2 17.2"
        stroke="#0047AB"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/**
 * Écran Accueil · Un ou plusieurs compteurs (Figma 374:12504 & 374:12459 — 390×844)
 * - En-tête fixe : Bonjour/Bonsoir, Modou + cloche notifications
 * - Badge de statut unifié (Suffisant / Faible) sur la carte bleu marine
 * - Bouton « Rechercher » avec icône loupe ouvrant la page dédiée TransactionSearchScreen
 */
export default function HomeWithMeterScreen({
  userName = 'Modou',
  meters = [],
  transactions = [],
  selectedMeterId,
  onSelectMeter,
  onOpenMeterDetail,
  onAddMeterPress,
  onRechargePress,
  onNotificationsPress,
  onOpenTransactionSearch,
  onSelectTab,
  topInset = 0,
  bottomInset = 0,
}) {
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [greetingLabel, setGreetingLabel] = useState(getTimeGreeting);

  useEffect(() => {
    const updateGreeting = () => setGreetingLabel(getTimeGreeting());
    const intervalId = setInterval(updateGreeting, 60 * 1000);
    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') updateGreeting();
    });
    return () => {
      clearInterval(intervalId);
      appStateSub?.remove?.();
    };
  }, []);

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

  return (
    <View style={styles.screen}>
      {/* En-tête fixe : Bonjour / Bonsoir + cloche notifications */}
      <View
        style={[
          styles.fixedHeader,
          { paddingTop: Math.max(topInset + 14, 44) },
        ]}
      >
        <View style={styles.headerRow}>
          <Text style={styles.greeting}>
            {greetingLabel}, {userName}
          </Text>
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
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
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
                <BoutonPrincipal
                  key={meter.id}
                  label={meter.name}
                  variant={isSelected ? 'filtreActive' : 'filtreDesactive'}
                  onPress={() => onSelectMeter?.(meter.id)}
                  accessibilityState={{ selected: isSelected }}
                />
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

        {/* Alerte de crédit faible */}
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

        {/* Carte bleu marine du solde du compteur actif */}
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

              <MeterStatusBadge isLow={isActiveMeterLow} />
            </View>

            <View style={styles.balanceRow} pointerEvents="none">
              <Text style={styles.balanceValue}>{activeMeter.balance}</Text>
              <Text style={styles.balanceUnit}>kWh</Text>
            </View>
          </Pressable>

          <BoutonPrincipal
            label="RECHARGER"
            variant="accent"
            icon={<IconBolt width={21.55} height={24} />}
            onPress={() => onRechargePress?.(activeMeter)}
            accessibilityLabel="Recharger le compteur"
          />
        </View>

        {/* Dernières transactions ou état vide */}
        {transactions.length === 0 ? (
          <View style={styles.transactionsEmpty}>
            <Text style={styles.transactionsEmptyText}>
              Vos transactions s’affichent ici
            </Text>
          </View>
        ) : (
          <View style={styles.txCard}>
            <Text style={styles.txCardTitle}>Dernières transactions</Text>

            {transactions.map((tx) => (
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
            ))}

            {/* Bouton Rechercher ouvrant la page dédiée de recherche */}
            <BoutonPrincipal
              label="Rechercher"
              variant="secondaire"
              fullWidth
              icon={<SearchBlueIcon />}
              onPress={onOpenTransactionSearch}
              accessibilityLabel="Rechercher une transaction"
              style={styles.searchTriggerBtn}
            />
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f7fa',
  },
  fixedHeader: {
    backgroundColor: '#f5f7fa',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  greeting: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
  },
  bellBtn: {
    width: 44,
    height: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 24,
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
  addChipBtn: {
    height: 42,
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
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13.5,
    color: '#0047ab',
  },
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
    minHeight: 44,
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
  searchTriggerBtn: {
    marginTop: 4,
  },
});
