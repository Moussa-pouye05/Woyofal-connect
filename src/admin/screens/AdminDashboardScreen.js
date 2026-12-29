import React, { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import {
  ADMIN_CARD_SHADOW,
  ADMIN_COLORS,
  ADMIN_FONTS,
  ADMIN_TOOLTIP_SHADOW,
  TABULAR_NUMS_STYLE,
} from '../adminTheme';
import { exportDashboardCsvReport } from '../adminMockData';
import { DownloadIcon, TrendingUpIcon, ZapIcon } from '../components/AdminIcons';

function StatusBadge({ label, type }) {
  const palette =
    type === 'success'
      ? { bg: ADMIN_COLORS.successBg, text: ADMIN_COLORS.successText }
      : type === 'warning'
        ? { bg: ADMIN_COLORS.warningBg, text: ADMIN_COLORS.warningText }
        : type === 'info'
          ? { bg: ADMIN_COLORS.softBlueBg, text: ADMIN_COLORS.royal }
          : { bg: ADMIN_COLORS.errorBg, text: ADMIN_COLORS.errorText };

  return (
    <View style={[styles.statusPill, { backgroundColor: palette.bg }]}>
      <Text style={[styles.statusPillText, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

function OperatorDonutChart({ distribution, selectedOperatorId, onSelectOperator }) {
  const size = 132;
  const strokeWidth = 17;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;
  const activeSegment = distribution.segments.find(
    (s) => s.id === selectedOperatorId
  );

  return (
    <View style={styles.donutContainer}>
      <View style={styles.donutSvgWrap}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#EEF2F7"
              strokeWidth={strokeWidth}
              fill="none"
            />
            {distribution.hasData &&
              distribution.segments.map((segment) => {
                if (segment.percentage <= 0) return null;
                const activeCount = distribution.segments.filter((s) => s.percentage > 0).length;
                const gapArc = activeCount > 1 ? 4 : 0;
                const segmentLength = Math.max(
                  0,
                  (segment.percentage / 100) * circumference - gapArc
                );
                const dashOffset = -((cumulativePercent / 100) * circumference);
                cumulativePercent += segment.percentage;
                const isDimmed =
                  selectedOperatorId && selectedOperatorId !== segment.id;

                return (
                  <Circle
                    key={segment.id}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={segment.color}
                    strokeWidth={
                      selectedOperatorId === segment.id ? strokeWidth + 3 : strokeWidth
                    }
                    strokeDasharray={`${segmentLength} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="butt"
                    fill="none"
                    opacity={isDimmed ? 0.35 : 1}
                  />
                );
              })}
          </G>
        </Svg>

        <View style={styles.donutCenterText} pointerEvents="none">
          <Text style={styles.donutCenterLabel}>
            {activeSegment ? activeSegment.label : distribution.centerLabel}
          </Text>
          <Text style={[styles.donutCenterValue, TABULAR_NUMS_STYLE]}>
            {activeSegment
              ? `${activeSegment.percentage} %`
              : distribution.centerValue}
          </Text>
        </View>
      </View>

      <View style={styles.legendRow}>
        {distribution.segments.map((segment) => {
          const isSelected = selectedOperatorId === segment.id;
          return (
            <Pressable
              key={segment.id}
              onPress={() => onSelectOperator(isSelected ? null : segment.id)}
              style={({ hovered }) => [
                styles.legendItem,
                isSelected && styles.legendItemSelected,
                hovered && styles.legendItemHover,
              ]}
            >
              <View
                style={[styles.legendDot, { backgroundColor: segment.color }]}
              />
              <Text style={styles.legendLabel}>{segment.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function AdminDashboardScreen({ snapshot, searchQuery, onNavigate }) {
  const { width } = useWindowDimensions();
  const isStackedKpis = width < 760;
  const isStackedCharts = width < 1040;

  const [period, setPeriod] = useState('semaine');
  const [selectedBarIndex, setSelectedBarIndex] = useState(
    snapshot.charts.semaine.defaultSelectedIndex
  );
  const [selectedOperatorId, setSelectedOperatorId] = useState(null);
  const [exportToast, setExportToast] = useState('');

  const activeSeries = snapshot.charts[period];
  const safeBarIndex =
    selectedBarIndex < activeSeries.items.length
      ? selectedBarIndex
      : activeSeries.defaultSelectedIndex;
  const activeBarItem = activeSeries.items[safeBarIndex];

  const recentTransactions = useMemo(
    () => snapshot.transactions.slice(0, 5),
    [snapshot.transactions]
  );

  const filteredTransactions = useMemo(() => {
    const q = String(searchQuery || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '');
    if (!q) return recentTransactions;

    return snapshot.transactions.filter((tx) => {
      const haystack = `${tx.phone}${tx.meterNumber}${tx.operator}${tx.status}${tx.id}`
        .toLowerCase()
        .replace(/\s+/g, '');
      return haystack.includes(q);
    });
  }, [recentTransactions, snapshot.transactions, searchQuery]);

  const handlePeriodSwitch = (nextPeriod) => {
    setPeriod(nextPeriod);
    setSelectedBarIndex(snapshot.charts[nextPeriod].defaultSelectedIndex);
  };

  const handleExportReport = () => {
    exportDashboardCsvReport(filteredTransactions);
    setExportToast('Rapport CSV exporté');
    setTimeout(() => setExportToast(''), 3200);
  };

  const CHART_BAR_MAX_HEIGHT = 110;
  const { volumeJour, energieDistribuee } = snapshot.dashboardKpis;

  return (
    <View style={styles.pageStack}>
      {/* En-tête de page simple : 1 titre + 1 action principale */}
      <View style={styles.pageHeader}>
        <Text style={styles.pageTitle}>Tableau de bord</Text>

        <View style={styles.headerActions}>
          {Boolean(exportToast) && (
            <View style={styles.exportToastBadge}>
              <Text style={styles.exportToastText}>{exportToast}</Text>
            </View>
          )}
          <Pressable
            onPress={handleExportReport}
            style={({ hovered, pressed }) => [
              styles.exportBtn,
              (hovered || pressed) && styles.exportBtnHover,
            ]}
          >
            <DownloadIcon size={16} color={ADMIN_COLORS.white} />
            <Text style={styles.exportBtnText}>Exporter le rapport</Text>
          </Pressable>
        </View>
      </View>

      {/* Grille KPI équilibrée 2 colonnes égales (100% largeur, zéro trou) */}
      <View style={[styles.kpiGrid2, isStackedKpis && styles.kpiGridStacked]}>
        <View style={styles.kpiCard}>
          <View style={styles.kpiTopRow}>
            <Text style={styles.kpiLabel}>{volumeJour.title}</Text>
            <View style={[styles.kpiIconBox, { backgroundColor: ADMIN_COLORS.softBlueBg }]}>
              <TrendingUpIcon size={16} color={ADMIN_COLORS.royal} />
            </View>
          </View>

          <View style={styles.kpiValueRow}>
            <Text style={[styles.kpiValue, TABULAR_NUMS_STYLE]}>
              {volumeJour.value}
            </Text>
            <Text style={styles.kpiUnit}>{volumeJour.unit}</Text>
          </View>

          <Text style={[styles.kpiSecondary, TABULAR_NUMS_STYLE]}>
            {volumeJour.secondary}
          </Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={styles.kpiTopRow}>
            <Text style={styles.kpiLabel}>{energieDistribuee.title}</Text>
            <View style={[styles.kpiIconBox, { backgroundColor: ADMIN_COLORS.navy }]}>
              <ZapIcon size={15} color={ADMIN_COLORS.amber} filled />
            </View>
          </View>

          <View style={styles.kpiValueRow}>
            <Text style={[styles.kpiValue, TABULAR_NUMS_STYLE]}>
              {energieDistribuee.value}
            </Text>
            <Text style={styles.kpiUnit}>{energieDistribuee.unit}</Text>
          </View>

          <Text style={styles.kpiSecondary}>{energieDistribuee.secondary}</Text>
        </View>
      </View>

      {/* Grille Graphiques équilibrée 65 % / 35 % */}
      <View style={[styles.chartsRow, isStackedCharts && styles.chartsRowStacked]}>
        <View style={[styles.card, styles.barChartCard]}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>{activeSeries.title}</Text>

            <View style={styles.periodSwitcher}>
              <Pressable
                onPress={() => handlePeriodSwitch('semaine')}
                style={[
                  styles.periodPill,
                  period === 'semaine'
                    ? styles.periodPillActive
                    : styles.periodPillInactive,
                ]}
              >
                <Text
                  style={[
                    styles.periodPillText,
                    period === 'semaine' && styles.periodPillTextActive,
                  ]}
                >
                  Semaine
                </Text>
              </Pressable>
              <Pressable
                onPress={() => handlePeriodSwitch('mois')}
                style={[
                  styles.periodPill,
                  period === 'mois'
                    ? styles.periodPillActive
                    : styles.periodPillInactive,
                ]}
              >
                <Text
                  style={[
                    styles.periodPillText,
                    period === 'mois' && styles.periodPillTextActive,
                  ]}
                >
                  Mois
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.barChartStage}>
            {activeSeries.hasData && activeBarItem ? (
              <View style={styles.chartTooltipCard}>
                <Text style={styles.chartTooltipLabel}>
                  {activeBarItem.label} · {activeBarItem.kwh}
                </Text>
                <Text style={[styles.chartTooltipValue, TABULAR_NUMS_STYLE]}>
                  {activeBarItem.formattedAmount}
                </Text>
              </View>
            ) : (
              <Text style={styles.chartEmptyCaption}>
                En attente de recharges utilisateurs
              </Text>
            )}

            <View style={styles.chartPlotRow}>
              <View style={styles.yAxisColumn}>
                {activeSeries.yTicks.map((tick) => (
                  <Text key={tick} style={[styles.yAxisLabel, TABULAR_NUMS_STYLE]}>
                    {tick}
                  </Text>
                ))}
              </View>

              <View style={styles.plotArea}>
                <View style={styles.gridLinesLayer} pointerEvents="none">
                  {activeSeries.yTicks.map((tick) => (
                    <View key={`grid-${tick}`} style={styles.gridLine} />
                  ))}
                </View>

                <View style={styles.barsColumnsRow}>
                  {activeSeries.items.map((item, idx) => {
                    const isSelected = idx === safeBarIndex;
                    const primaryHeight =
                      item.primary > 0
                        ? Math.max(
                            10,
                            Math.round((item.primary / activeSeries.maxValue) * CHART_BAR_MAX_HEIGHT)
                          )
                        : 3;

                    return (
                      <Pressable
                        key={item.label}
                        onPress={() => setSelectedBarIndex(idx)}
                        style={({ hovered }) => [
                          styles.barGroupTouchable,
                          hovered && styles.barGroupHover,
                        ]}
                      >
                        <View style={styles.barPairSlot}>
                          <View
                            style={[
                              styles.primaryBar,
                              { height: primaryHeight },
                              item.primary === 0 && styles.emptyBarStub,
                              item.primary > 0 && isSelected && styles.primaryBarSelected,
                            ]}
                          />
                        </View>
                        <Text
                          style={[
                            styles.xAxisLabel,
                            isSelected && activeSeries.hasData && styles.xAxisLabelSelected,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.card, styles.donutCard]}>
          <Text style={styles.cardTitle}>Répartition par opérateur</Text>
          <OperatorDonutChart
            distribution={snapshot.charts.operators}
            selectedOperatorId={selectedOperatorId}
            onSelectOperator={setSelectedOperatorId}
          />
        </View>
      </View>

      {/* Tableau : Dernières transactions */}
      <View style={[styles.card, styles.tableCard]}>
        <View style={styles.tableHeaderBar}>
          <Text style={styles.tableTitle}>Dernières transactions</Text>
          <Pressable
            onPress={() => onNavigate('/admin/transactions')}
            style={({ hovered }) => [hovered && { opacity: 0.78 }]}
          >
            <Text style={styles.seeAllLink}>Voir tout</Text>
          </Pressable>
        </View>

        <View style={styles.tableColumnsHead}>
          <Text style={[styles.colHeader, styles.colPhone]}>Téléphone</Text>
          <Text style={[styles.colHeader, styles.colMeter]}>N° Compteur</Text>
          <Text style={[styles.colHeader, styles.colOperator]}>Opérateur</Text>
          <Text style={[styles.colHeader, styles.colAmount]}>Montant</Text>
          <Text style={[styles.colHeader, styles.colStatus]}>Statut</Text>
        </View>

        {filteredTransactions.length === 0 ? (
          <View style={styles.emptyTableState}>
            <Text style={styles.emptyTableTitle}>
              {searchQuery?.trim()
                ? `Aucune transaction trouvée pour « ${searchQuery} »`
                : 'Aucune transaction enregistrée'}
            </Text>
            {!searchQuery?.trim() && (
              <Text style={styles.emptyTableSubtitle}>
                Les recharges effectuées par les utilisateurs apparaîtront ici en temps réel.
              </Text>
            )}
          </View>
        ) : (
          filteredTransactions.map((tx) => (
            <View key={tx.id} style={styles.tableRow}>
              <Text
                style={[styles.cellPrimary, styles.colPhone, TABULAR_NUMS_STYLE]}
                numberOfLines={1}
              >
                {tx.phone}
              </Text>
              <Text
                style={[styles.cellPrimary, styles.colMeter, TABULAR_NUMS_STYLE]}
                numberOfLines={1}
              >
                {tx.meterNumber}
              </Text>
              <Text
                style={[styles.cellSecondary, styles.colOperator]}
                numberOfLines={1}
              >
                {tx.operator}
              </Text>
              <Text
                style={[styles.cellAmount, styles.colAmount, TABULAR_NUMS_STYLE]}
                numberOfLines={1}
              >
                {tx.amount}
              </Text>
              <View style={[styles.colStatus, styles.statusCellWrap]}>
                <StatusBadge label={tx.status} type={tx.statusType} />
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pageStack: {
    gap: 16,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
  },
  pageTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 20,
    lineHeight: 26,
    color: ADMIN_COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  exportToastBadge: {
    backgroundColor: ADMIN_COLORS.successBg,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  exportToastText: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 11.5,
    color: ADMIN_COLORS.successText,
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 38,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: ADMIN_COLORS.royal,
  },
  exportBtnHover: {
    backgroundColor: ADMIN_COLORS.royalHover,
  },
  exportBtnText: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 13,
    color: ADMIN_COLORS.white,
  },
  kpiGrid2: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 16,
  },
  kpiGridStacked: {
    flexDirection: 'column',
  },
  kpiCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: ADMIN_COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    paddingVertical: 14,
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    gap: 6,
    ...ADMIN_CARD_SHADOW,
  },
  kpiTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  kpiLabel: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12.5,
    color: ADMIN_COLORS.textSecondary,
  },
  kpiIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  kpiValue: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 22,
    lineHeight: 28,
    color: ADMIN_COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  kpiUnit: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 12.5,
    color: ADMIN_COLORS.textSecondary,
  },
  kpiSecondary: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 11.5,
    color: ADMIN_COLORS.textSecondary,
  },
  chartsRow: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'stretch',
  },
  chartsRowStacked: {
    flexDirection: 'column',
  },
  card: {
    backgroundColor: ADMIN_COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...ADMIN_CARD_SHADOW,
  },
  barChartCard: {
    flex: 65,
    minWidth: 0,
    padding: 16,
    gap: 12,
  },
  donutCard: {
    flex: 35,
    minWidth: 0,
    padding: 16,
    justifyContent: 'space-between',
    gap: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  cardTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 15,
    lineHeight: 20,
    color: ADMIN_COLORS.textPrimary,
  },
  periodSwitcher: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  periodPill: {
    height: 26,
    paddingHorizontal: 12,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  periodPillActive: {
    backgroundColor: ADMIN_COLORS.royal,
    borderColor: ADMIN_COLORS.royal,
  },
  periodPillInactive: {
    backgroundColor: ADMIN_COLORS.surface,
    borderColor: ADMIN_COLORS.border,
  },
  periodPillText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11.5,
    color: ADMIN_COLORS.textPrimary,
  },
  periodPillTextActive: {
    color: ADMIN_COLORS.white,
    fontFamily: ADMIN_FONTS.semiBold,
  },
  barChartStage: {
    gap: 8,
  },
  chartEmptyCaption: {
    alignSelf: 'flex-end',
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 11.5,
    color: ADMIN_COLORS.textSecondary,
  },
  chartTooltipCard: {
    alignSelf: 'flex-end',
    backgroundColor: ADMIN_COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 2,
    ...ADMIN_TOOLTIP_SHADOW,
  },
  chartTooltipLabel: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11,
    color: ADMIN_COLORS.textSecondary,
  },
  chartTooltipValue: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
  },
  chartPlotRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    height: 146,
  },
  yAxisColumn: {
    height: 118,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingBottom: 2,
    marginBottom: 20,
    minWidth: 50,
  },
  yAxisLabel: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 10.5,
    color: ADMIN_COLORS.textSecondary,
  },
  plotArea: {
    flex: 1,
    height: 140,
    position: 'relative',
    justifyContent: 'flex-end',
  },
  gridLinesLayer: {
    position: 'absolute',
    top: 4,
    left: 0,
    right: 0,
    bottom: 22,
    justifyContent: 'space-between',
  },
  gridLine: {
    height: 1,
    backgroundColor: '#EEF2F7',
  },
  barsColumnsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 140,
    zIndex: 2,
  },
  barGroupTouchable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    paddingHorizontal: 3,
    borderRadius: 6,
  },
  barGroupHover: {
    opacity: 0.92,
  },
  barPairSlot: {
    height: 116,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  primaryBar: {
    width: 14,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    backgroundColor: 'rgba(0, 71, 171, 0.8)',
  },
  primaryBarSelected: {
    backgroundColor: ADMIN_COLORS.royal,
  },
  emptyBarStub: {
    backgroundColor: '#E2E8F0',
  },
  xAxisLabel: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 11,
    color: ADMIN_COLORS.textSecondary,
    height: 16,
  },
  xAxisLabelSelected: {
    fontFamily: ADMIN_FONTS.bold,
    color: ADMIN_COLORS.textPrimary,
  },
  donutContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingVertical: 4,
  },
  donutSvgWrap: {
    width: 132,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  donutCenterText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  donutCenterLabel: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11,
    color: ADMIN_COLORS.textSecondary,
  },
  donutCenterValue: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 18,
    color: ADMIN_COLORS.textPrimary,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 999,
  },
  legendItemSelected: {
    backgroundColor: ADMIN_COLORS.softBlueBg,
  },
  legendItemHover: {
    backgroundColor: ADMIN_COLORS.workspaceBg,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11.5,
    color: ADMIN_COLORS.textPrimary,
  },
  tableCard: {
    overflow: 'hidden',
  },
  tableHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 46,
  },
  tableTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 15,
    color: ADMIN_COLORS.textPrimary,
  },
  seeAllLink: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 12.5,
    color: ADMIN_COLORS.royal,
  },
  tableColumnsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ADMIN_COLORS.workspaceBg,
    height: 34,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  colHeader: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 11.5,
    color: ADMIN_COLORS.textSecondary,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 42,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: ADMIN_COLORS.border,
    backgroundColor: ADMIN_COLORS.surface,
  },
  colPhone: {
    flex: 1.35,
    paddingRight: 10,
  },
  colMeter: {
    flex: 1.15,
    paddingRight: 10,
  },
  colOperator: {
    flex: 1,
    paddingRight: 10,
  },
  colAmount: {
    flex: 0.95,
    paddingRight: 10,
  },
  colStatus: {
    flex: 0.95,
  },
  cellPrimary: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12.5,
    color: ADMIN_COLORS.textPrimary,
  },
  cellSecondary: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 12.5,
    color: ADMIN_COLORS.textSecondary,
  },
  cellAmount: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 12.5,
    color: ADMIN_COLORS.textPrimary,
  },
  statusCellWrap: {
    alignItems: 'flex-start',
  },
  statusPill: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  statusPillText: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 11,
  },
  emptyTableState: {
    paddingVertical: 26,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 4,
  },
  emptyTableTitle: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
    textAlign: 'center',
  },
  emptyTableSubtitle: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 12,
    lineHeight: 17,
    color: ADMIN_COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 400,
  },
});
