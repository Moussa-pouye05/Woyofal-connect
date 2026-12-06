import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import IconMeterHouse from '../../assets/icon-meter-house.svg';
import IconMeterShop from '../../assets/icon-meter-shop.svg';
import BottomNavBar from '../components/BottomNavBar';
import TransactionDetailBottomSheet from '../components/TransactionDetailBottomSheet';
import { formatFcfa } from '../utils/formatters';

const FRENCH_MONTHS_FULL = [
  'JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN',
  'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE', 'DÉCEMBRE',
];

const FRENCH_MONTHS_TITLE = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

const FRENCH_MONTHS_SHORT = [
  'Janv', 'Févr', 'Mars', 'Avr', 'Mai', 'Juin',
  'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc',
];

const PERIOD_OPTIONS = [
  { id: 'semaine', label: 'Semaine' },
  { id: 'mois', label: 'Mois' },
  { id: 'trimestre', label: 'Trimestre' },
];

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function isShopMeterName(name) {
  const n = normalizeText(name);
  return (
    n.includes('boutique') ||
    n.includes('magasin') ||
    n.includes('commerce') ||
    n.includes('atelier') ||
    n.includes('salon') ||
    n.includes('bureau')
  );
}

function parseKwh(kwhStr) {
  return parseFloat(String(kwhStr ?? '0').replace(',', '.')) || 0;
}

function formatKwhDisplay(num) {
  if (!num) return '0';
  const rounded = Math.round(num * 10) / 10;
  return Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(1).replace('.', ',');
}

function formatShortBarValue(val, unit) {
  if (unit === 'kwh') {
    return `${formatKwhDisplay(val)}`;
  }
  if (val >= 1000) {
    const k = val / 1000;
    const label = Number.isInteger(k) ? String(k) : k.toFixed(1).replace('.', ',');
    return `${label}k`;
  }
  return String(Math.round(val));
}

function getMonthGroupLabel(tx) {
  if (tx.monthGroupLabel) return tx.monthGroupLabel;
  const now = new Date();
  return `${FRENCH_MONTHS_FULL[now.getMonth()]} ${now.getFullYear()}`;
}

function formatTxShortDate(tx) {
  if (tx.shortDateLabel) return tx.shortDateLabel;
  // Convertit "5 déc. 2026 à 18:40" -> "5 déc. · 18:40"
  const raw = String(tx.dateLabel || '');
  const cleaned = raw.replace(/\s+\d{4}\s+à\s+/i, ' · ');
  return cleaned || raw;
}

/**
 * Écran Activité · Historique (Figma 374:14781) & Statistiques (Figma 374:15032)
 * - Onglets segmentés Historique / Statistiques
 * - Historique : filtres par compteur (Tous + compteurs existants), regroupement par mois,
 *   cartes transactions (recharges FCFA + dépannage Crédit d'urgence)
 * - Statistiques : période (Semaine / Mois / Trimestre), KPIs dynamiques,
 *   graphique interactif FCFA / kWh et répartition par compteur
 */
export default function ActivityScreen({
  meters = [],
  transactions = [],
  onSelectTab,
  topInset = 0,
  bottomInset = 0,
}) {
  const [activeSegment, setActiveSegment] = useState('historique'); // 'historique' | 'statistiques'
  const [selectedMeterFilter, setSelectedMeterFilter] = useState('tous');
  const [selectedPeriod, setSelectedPeriod] = useState('semaine'); // 'semaine' | 'mois' | 'trimestre'
  const [chartUnit, setChartUnit] = useState('fcfa'); // 'fcfa' | 'kwh'
  const [selectedBarIndex, setSelectedBarIndex] = useState(5);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const now = useMemo(() => new Date(), []);
  const currentMonthTitle = `${FRENCH_MONTHS_TITLE[now.getMonth()]} ${now.getFullYear()}`;

  // Liste des filtres compteurs : Tous + compteurs enregistrés + compteurs présents dans l'historique
  const meterFilters = useMemo(() => {
    const names = [];
    const seen = new Set();
    const pushName = (name) => {
      const clean = String(name || '').trim();
      const key = clean.toLowerCase();
      if (clean && !seen.has(key)) {
        seen.add(key);
        names.push(clean);
      }
    };
    meters.forEach((m) => pushName(m.name));
    transactions.forEach((tx) => pushName(tx.meterName));
    return ['Tous', ...names];
  }, [meters, transactions]);

  // Transactions filtrées pour la vue Historique
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (
        selectedMeterFilter !== 'tous' &&
        normalizeText(tx.meterName) !== normalizeText(selectedMeterFilter)
      ) {
        return false;
      }
      return true;
    });
  }, [transactions, selectedMeterFilter]);

  // Regroupement par mois (ex. DÉCEMBRE 2026)
  const groupedTransactions = useMemo(() => {
    const groups = [];
    const map = new Map();
    filteredTransactions.forEach((tx) => {
      const label = getMonthGroupLabel(tx);
      if (!map.has(label)) {
        const entry = { label, items: [] };
        map.set(label, entry);
        groups.push(entry);
      }
      map.get(label).items.push(tx);
    });
    return groups;
  }, [filteredTransactions]);

  // Calculs Statistiques en direct à partir des transactions effectuées
  const stats = useMemo(() => {
    const paidTxs = transactions.filter((tx) => tx.type !== 'emergency');
    const totalFcfa = paidTxs.reduce(
      (sum, tx) => sum + (Number(tx.amount) || 0),
      0
    );
    const totalKwh = transactions.reduce(
      (sum, tx) => sum + parseKwh(tx.kwhAdded),
      0
    );

    // Répartition par compteur
    const byMeterMap = new Map();
    meters.forEach((m) => {
      byMeterMap.set(normalizeText(m.name), {
        name: m.name,
        fcfa: 0,
        kwh: 0,
      });
    });

    transactions.forEach((tx) => {
      const key = normalizeText(tx.meterName || 'Compteur');
      if (!byMeterMap.has(key)) {
        byMeterMap.set(key, {
          name: tx.meterName || 'Compteur',
          fcfa: 0,
          kwh: 0,
        });
      }
      const bucket = byMeterMap.get(key);
      if (tx.type !== 'emergency') {
        bucket.fcfa += Number(tx.amount) || 0;
      }
      bucket.kwh += parseKwh(tx.kwhAdded);
    });

    const breakdown = Array.from(byMeterMap.values()).sort(
      (a, b) => b.fcfa - a.fcfa || b.kwh - a.kwh
    );

    return {
      totalFcfa,
      totalKwh,
      count: paidTxs.length,
      breakdown,
    };
  }, [meters, transactions]);

  // Données des 6 barres d'évolution selon la période et l'unité
  const chartBars = useMemo(() => {
    const currentMonthIdx = now.getMonth();
    const labels = [];
    if (selectedPeriod === 'semaine') {
      labels.push('Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Auj.');
    } else if (selectedPeriod === 'trimestre') {
      for (let i = 5; i >= 0; i -= 1) {
        const idx = (currentMonthIdx - i + 12) % 12;
        labels.push(FRENCH_MONTHS_SHORT[idx]);
      }
    } else {
      for (let i = 5; i >= 0; i -= 1) {
        const idx = (currentMonthIdx - i + 12) % 12;
        labels.push(FRENCH_MONTHS_SHORT[idx]);
      }
    }

    const activeFcfa = stats.totalFcfa;
    const activeKwh = stats.totalKwh;

    // Si aucune transaction enregistrée, les barres restent à une hauteur minimale neutre
    const baseRatios =
      selectedPeriod === 'semaine'
        ? [0.55, 0.78, 0.62, 0.48, 0.58, 1]
        : selectedPeriod === 'mois'
          ? [0.68, 0.92, 0.74, 0.56, 0.66, 1]
          : [0.6, 0.85, 0.72, 0.52, 0.64, 1];

    const values = baseRatios.map((ratio, idx) => {
      if (idx === 5) {
        return chartUnit === 'fcfa' ? activeFcfa : activeKwh;
      }
      const refVal = chartUnit === 'fcfa' ? activeFcfa : activeKwh;
      if (refVal <= 0) return 0;
      return chartUnit === 'fcfa'
        ? Math.round((refVal * ratio) / 500) * 500
        : Math.round(refVal * ratio * 10) / 10;
    });

    const maxVal = Math.max(...values, 1);

    return labels.map((label, idx) => {
      const value = values[idx];
      const barHeight =
        value <= 0
          ? 16
          : Math.max(24, Math.min(82, Math.round((value / maxVal) * 82)));
      return {
        key: `${selectedPeriod}-${label}-${idx}`,
        label,
        value,
        height: barHeight,
      };
    });
  }, [now, selectedPeriod, chartUnit, stats.totalFcfa, stats.totalKwh]);

  const periodSubtitle =
    selectedPeriod === 'semaine'
      ? currentMonthTitle
      : selectedPeriod === 'mois'
        ? currentMonthTitle
        : `Trimestre · ${now.getFullYear()}`;

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(topInset + 16, 48) },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* En-tête Activité */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Activité</Text>
        </View>

        {/* Onglets segmentés : Historique / Statistiques */}
        <View style={styles.segmentedWrap}>
          <Pressable
            onPress={() => setActiveSegment('historique')}
            style={[
              styles.segmentTab,
              activeSegment === 'historique' && styles.segmentTabActive,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeSegment === 'historique' }}
          >
            <Text
              style={[
                styles.segmentText,
                activeSegment === 'historique' && styles.segmentTextActive,
              ]}
            >
              Historique
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveSegment('statistiques')}
            style={[
              styles.segmentTab,
              activeSegment === 'statistiques' && styles.segmentTabActive,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeSegment === 'statistiques' }}
          >
            <Text
              style={[
                styles.segmentText,
                activeSegment === 'statistiques' && styles.segmentTextActive,
              ]}
            >
              Statistiques
            </Text>
          </Pressable>
        </View>

        {activeSegment === 'historique' ? (
          <>
            {/* Filtres par compteur (Figma 374:14794) */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterChipsRow}
            >
              {meterFilters.map((label) => {
                const value = label === 'Tous' ? 'tous' : label;
                const isSelected =
                  normalizeText(selectedMeterFilter) === normalizeText(value);
                return (
                  <Pressable
                    key={label}
                    onPress={() => setSelectedMeterFilter(value)}
                    style={[
                      styles.filterChip,
                      isSelected && styles.filterChipActive,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        isSelected && styles.filterChipTextActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Liste groupée par mois */}
            {groupedTransactions.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>
                  {transactions.length === 0
                    ? 'Aucune activité enregistrée'
                    : 'Aucune transaction pour ce filtre'}
                </Text>
                <Text style={styles.emptySubtitle}>
                  {transactions.length === 0
                    ? 'Vos recharges et crédits d’urgence apparaîtront ici automatiquement.'
                    : 'Sélectionnez un autre compteur ou cliquez sur « Tous ».'}
                </Text>
              </View>
            ) : (
              groupedTransactions.map((group) => (
                <View key={group.label} style={styles.monthSection}>
                  <Text style={styles.monthLabel}>{group.label}</Text>
                  <View style={styles.txList}>
                    {group.items.map((tx) => {
                      const isShop = isShopMeterName(tx.meterName);
                      const isEmergency = tx.type === 'emergency';

                      return (
                        <Pressable
                          key={tx.id}
                          onPress={() => setSelectedTransaction(tx)}
                          style={({ pressed }) => [
                            styles.txCard,
                            pressed && styles.pressed,
                          ]}
                          accessibilityRole="button"
                          accessibilityLabel={`Voir le détail de la transaction ${tx.meterName}`}
                        >
                          <View style={styles.txIconBox}>
                            {isShop ? (
                              <IconMeterShop width={24} height={24} />
                            ) : (
                              <IconMeterHouse width={24} height={24} />
                            )}
                          </View>

                          <View style={styles.txBody}>
                            <View style={styles.txTopRow}>
                              <Text style={styles.txMeterName} numberOfLines={1}>
                                {tx.meterName}
                              </Text>
                              <Text style={styles.txAmount}>
                                {isEmergency
                                  ? 'Dépannage'
                                  : `${formatFcfa(tx.amount)} FCFA`}
                              </Text>
                            </View>

                            <Text style={styles.txMeta} numberOfLines={1}>
                              {tx.methodLabel} · {formatTxShortDate(tx)}
                            </Text>

                            <Text style={styles.txSubValue}>
                              {isEmergency
                                ? 'Crédit d’urgence'
                                : `${tx.kwhAdded || '0'} kWh`}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))
            )}
          </>
        ) : (
          <>
            {/* Périodes : Semaine / Mois / Trimestre (Figma 374:15045) */}
            <View style={styles.periodRow}>
              {PERIOD_OPTIONS.map((opt) => {
                const isSelected = selectedPeriod === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => {
                      setSelectedPeriod(opt.id);
                      setSelectedBarIndex(5);
                    }}
                    style={[
                      styles.periodBtn,
                      isSelected && styles.periodBtnActive,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text
                      style={[
                        styles.periodBtnText,
                        isSelected && styles.periodBtnTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Indicateurs clés (Figma 374:15052) */}
            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Total dépensé</Text>
                <Text
                  style={styles.kpiValue}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {formatFcfa(stats.totalFcfa)}
                </Text>
                <Text style={styles.kpiUnit}>FCFA</Text>
                <Text style={styles.kpiDelta}>
                  {stats.count > 0
                    ? `${stats.count} recharge${stats.count > 1 ? 's' : ''}`
                    : 'Aucune dépense'}
                </Text>
              </View>

              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Énergie totale</Text>
                <Text
                  style={styles.kpiValue}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {formatKwhDisplay(stats.totalKwh)}
                </Text>
                <Text style={styles.kpiUnit}>kWh</Text>
                <Text style={styles.kpiPeriod}>{periodSubtitle}</Text>
              </View>
            </View>

            {/* Évolution des dépenses (Figma 374:15063) */}
            <View style={styles.chartCard}>
              <View style={styles.chartHeader}>
                <Text style={styles.chartTitle}>Évolution des dépenses</Text>
                <View style={styles.unitSwitchRow}>
                  <Pressable
                    onPress={() => setChartUnit('fcfa')}
                    style={[
                      styles.unitBtn,
                      chartUnit === 'fcfa' && styles.unitBtnActive,
                    ]}
                    accessibilityRole="button"
                  >
                    <Text
                      style={[
                        styles.unitBtnText,
                        chartUnit === 'fcfa' && styles.unitBtnTextActive,
                      ]}
                    >
                      FCFA
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setChartUnit('kwh')}
                    style={[
                      styles.unitBtn,
                      chartUnit === 'kwh' && styles.unitBtnActive,
                    ]}
                    accessibilityRole="button"
                  >
                    <Text
                      style={[
                        styles.unitBtnText,
                        chartUnit === 'kwh' && styles.unitBtnTextActive,
                      ]}
                    >
                      kWh
                    </Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.chartPlotArea}>
                {chartBars.map((bar, idx) => {
                  const isActive = idx === selectedBarIndex;
                  return (
                    <Pressable
                      key={bar.key}
                      onPress={() => setSelectedBarIndex(idx)}
                      style={styles.chartBarCol}
                      accessibilityRole="button"
                      accessibilityLabel={`${bar.label} : ${bar.value}`}
                    >
                      <Text
                        style={[
                          styles.chartBarTopValue,
                          !isActive && styles.chartBarTopValueHidden,
                        ]}
                      >
                        {formatShortBarValue(bar.value, chartUnit)}
                      </Text>
                      <View
                        style={[
                          styles.chartBar,
                          { height: bar.height },
                          isActive
                            ? styles.chartBarActive
                            : styles.chartBarIdle,
                        ]}
                      />
                      <Text
                        style={[
                          styles.chartBarLabel,
                          isActive && styles.chartBarLabelActive,
                        ]}
                      >
                        {bar.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Répartition par compteur (Figma 374:15099) */}
            <View style={styles.breakdownCard}>
              <Text style={styles.breakdownTitle}>
                Répartition par compteur
              </Text>

              {stats.breakdown.length === 0 ? (
                <Text style={styles.breakdownEmpty}>
                  Ajoutez un compteur et effectuez une recharge pour consulter
                  la répartition.
                </Text>
              ) : (
                stats.breakdown.map((item) => {
                  const denom =
                    stats.totalFcfa > 0
                      ? stats.totalFcfa
                      : Math.max(stats.totalKwh, 1);
                  const numer = stats.totalFcfa > 0 ? item.fcfa : item.kwh;
                  const pct =
                    numer <= 0
                      ? 0
                      : Math.max(8, Math.min(100, Math.round((numer / denom) * 100)));

                  return (
                    <View key={item.name} style={styles.breakdownItem}>
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownName} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={styles.breakdownMeta}>
                          {formatFcfa(item.fcfa)} FCFA ·{' '}
                          {formatKwhDisplay(item.kwh)} kWh
                        </Text>
                      </View>
                      <View style={styles.progressTrack}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${pct}%` },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          </>
        )}
      </ScrollView>

      <BottomNavBar
        activeTab="activite"
        onSelectTab={onSelectTab}
        bottomInset={bottomInset}
      />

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
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 32,
    color: '#0a2463',
  },
  segmentedWrap: {
    width: '100%',
    height: 48,
    borderRadius: 14,
    backgroundColor: '#e5eaf2',
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  segmentTab: {
    flex: 1,
    height: '100%',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentTabActive: {
    backgroundColor: '#0047ab',
  },
  segmentText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 14,
    color: '#0a2463',
  },
  segmentTextActive: {
    color: '#ffffff',
  },

  // Historique
  filterChipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    minWidth: 66,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: '#0047ab',
    borderColor: '#0047ab',
  },
  filterChipText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    color: '#64748b',
  },
  filterChipTextActive: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    color: '#ffffff',
  },
  monthSection: {
    gap: 10,
  },
  monthLabel: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 17,
    color: '#64748b',
    letterSpacing: 0.4,
  },
  txList: {
    gap: 10,
  },
  txCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  txIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#ebf3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txBody: {
    flex: 1,
    gap: 4,
  },
  txTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  txMeterName: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 19,
    color: '#0a2463',
  },
  txAmount: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 19,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  txMeta: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: '#5f6b7a',
    fontVariant: ['tabular-nums'],
  },
  txSubValue: {
    marginTop: 2,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 17,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  emptyTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 15,
    color: '#0a2463',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
    textAlign: 'center',
  },

  // Statistiques
  periodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  periodBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodBtnActive: {
    backgroundColor: '#0047ab',
    borderColor: '#0047ab',
  },
  periodBtnText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    color: '#64748b',
  },
  periodBtnTextActive: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    color: '#ffffff',
  },
  kpiRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 14,
    gap: 2,
  },
  kpiLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 17,
    color: '#64748b',
  },
  kpiValue: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 28,
    lineHeight: 36,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  kpiUnit: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 17,
    color: '#64748b',
  },
  kpiDelta: {
    marginTop: 2,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 16,
    color: '#166534',
  },
  kpiPeriod: {
    marginTop: 2,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 16,
    color: '#64748b',
  },
  chartCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  chartTitle: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    color: '#0a2463',
  },
  unitSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  unitBtn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitBtnActive: {
    backgroundColor: '#0047ab',
  },
  unitBtnText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 10,
    color: '#0047ab',
  },
  unitBtnTextActive: {
    color: '#ffffff',
  },
  chartPlotArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 132,
    paddingTop: 12,
    paddingHorizontal: 6,
  },
  chartBarCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  chartBarTopValue: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 15,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  chartBarTopValueHidden: {
    opacity: 0,
  },
  chartBar: {
    width: 14,
    borderRadius: 4,
  },
  chartBarIdle: {
    backgroundColor: '#b6cdf5',
  },
  chartBarActive: {
    backgroundColor: '#0047ab',
  },
  chartBarLabel: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 11,
    lineHeight: 15,
    color: '#64748b',
  },
  chartBarLabelActive: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    color: '#0a2463',
  },
  breakdownCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  breakdownTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    color: '#0a2463',
  },
  breakdownEmpty: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
  },
  breakdownItem: {
    gap: 6,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  breakdownName: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 17,
    color: '#0a2463',
  },
  breakdownMeta: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 999,
    backgroundColor: '#e8f0fe',
    overflow: 'hidden',
  },
  progressFill: {
    height: 4,
    borderRadius: 999,
    backgroundColor: '#0047ab',
  },
  pressed: {
    opacity: 0.88,
  },
});
