import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  ADMIN_CARD_SHADOW,
  ADMIN_COLORS,
  ADMIN_FONTS,
  ADMIN_TOOLTIP_SHADOW,
  TABULAR_NUMS_STYLE,
} from '../adminTheme';
import {
  downloadTransactionReceipt,
  exportTransactionsCsvReport,
} from '../adminMockData';
import { retryAdminTransactionInClientStore } from '../adminLiveStore';
import {
  AlertTriangleIcon,
  ArrowLeftRightIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  DownloadIcon,
  RefreshCwIcon,
} from '../components/AdminIcons';

const STATUS_OPTIONS = [
  'Tous',
  'Crédit chargé',
  'Token disponible',
  'Transmission en cours',
  'Mode secours',
  'Échec',
];

const OPERATOR_OPTIONS = ['Tous', 'Wave', 'Orange Money', 'Yas'];

const PERIOD_OPTIONS = [
  { key: 'today', label: "Aujourd'hui" },
  { key: 'week', label: '7 derniers jours' },
  { key: 'month', label: '30 derniers jours' },
];

const PAGE_SIZE = 5;

function TransactionStatusBadge({ label, type }) {
  const palette =
    type === 'success'
      ? { bg: ADMIN_COLORS.successBg, text: ADMIN_COLORS.successText }
      : type === 'error'
        ? { bg: ADMIN_COLORS.errorBg, text: ADMIN_COLORS.errorText }
        : type === 'warning'
          ? { bg: ADMIN_COLORS.warningBg, text: ADMIN_COLORS.warningText }
          : { bg: ADMIN_COLORS.softBlueBg, text: ADMIN_COLORS.royal };

  return (
    <View style={[styles.statusPill, { backgroundColor: palette.bg }]}>
      <Text style={[styles.statusPillText, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

function FilterDropdown({ label, valueLabel, options, isOpen, onToggle, onSelect }) {
  return (
    <View style={styles.dropdownWrap}>
      <Pressable
        onPress={onToggle}
        style={({ hovered }) => [
          styles.dropdownBtn,
          isOpen && styles.dropdownBtnActive,
          hovered && !isOpen && styles.dropdownBtnHover,
        ]}
      >
        <Text style={styles.dropdownBtnText}>
          {label ? `${label} : ${valueLabel}` : valueLabel}
        </Text>
        <ChevronDownIcon size={15} color={ADMIN_COLORS.textPrimary} />
      </Pressable>

      {isOpen && (
        <View style={styles.dropdownMenu}>
          {options.map((opt) => {
            const optKey = typeof opt === 'string' ? opt : opt.key;
            const optLabel = typeof opt === 'string' ? opt : opt.label;
            const selected = optLabel === valueLabel;
            return (
              <Pressable
                key={optKey}
                onPress={() => onSelect(optKey)}
                style={({ hovered }) => [
                  styles.dropdownItem,
                  selected && styles.dropdownItemSelected,
                  hovered && !selected && styles.dropdownItemHover,
                ]}
              >
                <Text
                  style={[
                    styles.dropdownItemText,
                    selected && styles.dropdownItemTextSelected,
                  ]}
                >
                  {optLabel}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

export default function AdminTransactionsScreen({
  snapshot,
  searchQuery,
  onRefreshSnapshot,
}) {
  const { width } = useWindowDimensions();
  const isStackedKpis = width < 820;
  const isStacked = width < 1080;

  const transactions = snapshot.transactions;
  const kpis = snapshot.transactionsKpis;

  const [selectedId, setSelectedId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [operatorFilter, setOperatorFilter] = useState('Tous');
  const [periodFilter, setPeriodFilter] = useState('today');
  const [openMenu, setOpenMenu] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [exportToast, setExportToast] = useState('');
  const [detailNotice, setDetailNotice] = useState('');
  const [isRetrying, setIsRetrying] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);

  const filteredTransactions = useMemo(() => {
    const q = String(searchQuery || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '');

    return transactions.filter((tx) => {
      if (statusFilter !== 'Tous' && tx.status !== statusFilter) return false;
      if (operatorFilter !== 'Tous' && tx.operator !== operatorFilter) return false;

      if (!q) return true;
      const haystack = `${tx.id}${tx.phone}${tx.meterNumber}${tx.operator}${tx.status}`
        .toLowerCase()
        .replace(/\s+/g, '');
      return haystack.includes(q);
    });
  }, [transactions, statusFilter, operatorFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleRows = filteredTransactions.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const selectedTx =
    filteredTransactions.find((tx) => tx.id === selectedId) ||
    visibleRows[0] ||
    null;

  const rangeStart = filteredTransactions.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredTransactions.length);

  const handleExportCsv = () => {
    exportTransactionsCsvReport(filteredTransactions);
    setExportToast('Export CSV téléchargé');
    setTimeout(() => setExportToast(''), 3200);
  };

  const handleRetryTransmission = () => {
    if (!selectedTx || isRetrying) return;
    setIsRetrying(true);
    setDetailNotice('');

    setTimeout(() => {
      retryAdminTransactionInClientStore(selectedTx.rawId);
      onRefreshSnapshot?.();
      setIsRetrying(false);
      setDetailNotice(`Transmission relancée pour ${selectedTx.id}.`);
      setTimeout(() => setDetailNotice(''), 4200);
    }, 550);
  };

  const handleDownloadReceipt = () => {
    if (!selectedTx) return;
    downloadTransactionReceipt(selectedTx);
    setDetailNotice(`Reçu ${selectedTx.id} téléchargé.`);
    setTimeout(() => setDetailNotice(''), 3500);
  };

  const handleCopyToken = () => {
    if (!selectedTx?.token || selectedTx.token.startsWith('—')) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(selectedTx.token).catch(() => {});
    }
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  const periodLabel =
    PERIOD_OPTIONS.find((p) => p.key === periodFilter)?.label || "Aujourd'hui";

  return (
    <View style={styles.pageStack}>
      {/* En-tête de page simple : 1 titre + 1 action principale */}
      <View style={styles.pageHeader}>
        <Text style={styles.pageTitle}>Transactions & Recharges</Text>

        <View style={styles.headerActions}>
          {Boolean(exportToast) && (
            <View style={styles.toastPill}>
              <Text style={styles.toastPillText}>{exportToast}</Text>
            </View>
          )}
          <Pressable
            onPress={handleExportCsv}
            style={({ hovered, pressed }) => [
              styles.exportBtn,
              (hovered || pressed) && styles.exportBtnHover,
            ]}
          >
            <DownloadIcon size={16} color={ADMIN_COLORS.white} />
            <Text style={styles.exportBtnText}>Exporter CSV / PDF</Text>
          </Pressable>
        </View>
      </View>

      {/* Grille KPI équilibrée 3 colonnes égales (100% largeur, zéro trou) */}
      <View style={[styles.kpiGrid3, isStackedKpis && styles.kpiGridStacked]}>
        <View style={styles.kpiCard}>
          <View style={styles.kpiTopRow}>
            <Text style={styles.kpiLabel}>{kpis.totalJour.label}</Text>
            <View style={styles.kpiIconBox}>
              <ArrowLeftRightIcon size={15} color={ADMIN_COLORS.royal} />
            </View>
          </View>
          <Text style={[styles.kpiValue, TABULAR_NUMS_STYLE]}>
            {kpis.totalJour.value}
          </Text>
          <Text style={styles.kpiSecondary}>{kpis.totalJour.secondary}</Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={styles.kpiTopRow}>
            <Text style={styles.kpiLabel}>{kpis.creditsCharges.label}</Text>
            <View style={styles.kpiIconBox}>
              <CheckIcon size={14} color={ADMIN_COLORS.royal} />
            </View>
          </View>
          <Text style={[styles.kpiValue, TABULAR_NUMS_STYLE]}>
            {kpis.creditsCharges.value}
          </Text>
          <Text style={[styles.kpiSecondary, TABULAR_NUMS_STYLE]}>
            {kpis.creditsCharges.secondary}
          </Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={styles.kpiTopRow}>
            <Text style={styles.kpiLabel}>{kpis.echecsAttente.label}</Text>
            <View style={styles.kpiIconBox}>
              <AlertTriangleIcon size={15} color={ADMIN_COLORS.royal} />
            </View>
          </View>
          <Text style={[styles.kpiValue, TABULAR_NUMS_STYLE]}>
            {kpis.echecsAttente.value}
          </Text>
          <Text
            style={[
              styles.kpiSecondary,
              TABULAR_NUMS_STYLE,
              kpis.echecsAttente.hasAlert && { color: ADMIN_COLORS.errorText },
            ]}
          >
            {kpis.echecsAttente.secondary}
          </Text>
        </View>
      </View>

      {/* Barre Filtres & Tri */}
      <View style={styles.filterBarCard}>
        <FilterDropdown
          label="Statut"
          valueLabel={statusFilter}
          options={STATUS_OPTIONS}
          isOpen={openMenu === 'status'}
          onToggle={() => setOpenMenu((m) => (m === 'status' ? null : 'status'))}
          onSelect={(val) => {
            setStatusFilter(val);
            setCurrentPage(1);
            setOpenMenu(null);
          }}
        />

        <View style={styles.filterBarRight}>
          <FilterDropdown
            label="Opérateur"
            valueLabel={operatorFilter}
            options={OPERATOR_OPTIONS}
            isOpen={openMenu === 'operator'}
            onToggle={() =>
              setOpenMenu((m) => (m === 'operator' ? null : 'operator'))
            }
            onSelect={(val) => {
              setOperatorFilter(val);
              setCurrentPage(1);
              setOpenMenu(null);
            }}
          />

          <FilterDropdown
            label=""
            valueLabel={periodLabel}
            options={PERIOD_OPTIONS}
            isOpen={openMenu === 'period'}
            onToggle={() => setOpenMenu((m) => (m === 'period' ? null : 'period'))}
            onSelect={(val) => {
              setPeriodFilter(val);
              setCurrentPage(1);
              setOpenMenu(null);
            }}
          />
        </View>
      </View>

      {/* Master-Detail équilibré 65 % / 35 % (gap 24px) */}
      <View style={[styles.masterDetailRow, isStacked && styles.masterDetailStacked]}>
        {/* Tableau Liste des transactions (65 %) */}
        <View style={[styles.card, styles.tableCard]}>
          <View style={styles.tableHeaderBar}>
            <Text style={styles.tableTitle}>Liste des transactions</Text>
            <Text style={[styles.tableCountText, TABULAR_NUMS_STYLE]}>
              {filteredTransactions.length} résultat
              {filteredTransactions.length > 1 ? 's' : ''}
            </Text>
          </View>

          <View style={styles.tableColumnsHead}>
            <Text style={[styles.colHeader, styles.colRef]}>Référence</Text>
            <Text style={[styles.colHeader, styles.colClient]}>Client</Text>
            <Text style={[styles.colHeader, styles.colMeter]}>N° Compteur</Text>
            <Text style={[styles.colHeader, styles.colOperator]}>Opérateur</Text>
            <Text style={[styles.colHeader, styles.colAmount]}>Montant</Text>
            <Text style={[styles.colHeader, styles.colStatus]}>Statut</Text>
          </View>

          {visibleRows.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateTitle}>
                {transactions.length === 0
                  ? 'Aucune transaction enregistrée'
                  : 'Aucun résultat pour ces filtres'}
              </Text>
              <Text style={styles.emptyStateText}>
                {transactions.length === 0
                  ? "Les recharges réalisées depuis l'espace client apparaîtront ici."
                  : 'Modifiez vos filtres pour afficher les transactions.'}
              </Text>
            </View>
          ) : (
            visibleRows.map((tx) => {
              const isSelected = selectedTx?.id === tx.id;
              return (
                <Pressable
                  key={tx.id}
                  onPress={() => {
                    setSelectedId(tx.id);
                    setDetailNotice('');
                  }}
                  style={({ hovered }) => [
                    styles.tableRow,
                    isSelected && styles.tableRowSelected,
                    !isSelected && hovered && styles.tableRowHover,
                  ]}
                >
                  {isSelected && <View style={styles.selectionLeftBar} />}
                  <Text
                    style={[styles.cellRef, styles.colRef, TABULAR_NUMS_STYLE]}
                    numberOfLines={1}
                  >
                    {tx.id}
                  </Text>
                  <Text
                    style={[styles.cellPrimary, styles.colClient, TABULAR_NUMS_STYLE]}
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
                  <Text style={[styles.cellOperator, styles.colOperator]} numberOfLines={2}>
                    {tx.operator}
                  </Text>
                  <Text
                    style={[styles.cellAmount, styles.colAmount, TABULAR_NUMS_STYLE]}
                    numberOfLines={1}
                  >
                    {tx.amount}
                  </Text>
                  <View style={[styles.colStatus, styles.statusWrap]}>
                    <TransactionStatusBadge label={tx.status} type={tx.statusType} />
                  </View>
                </Pressable>
              );
            })
          )}

          {/* Pied Pagination */}
          <View style={styles.paginationFooter}>
            <Text style={[styles.paginationSummary, TABULAR_NUMS_STYLE]}>
              Affichage {rangeStart}–{rangeEnd} sur {filteredTransactions.length}
            </Text>

            <View style={styles.paginationButtons}>
              <Pressable
                onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                style={[styles.pageBtn, safePage <= 1 && styles.pageBtnDisabled]}
              >
                <ChevronLeftIcon size={14} color={ADMIN_COLORS.textPrimary} />
              </Pressable>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .slice(0, 5)
                .map((num) => {
                  const isActive = safePage === num;
                  return (
                    <Pressable
                      key={`tx-page-${num}`}
                      onPress={() => setCurrentPage(num)}
                      style={[styles.pageBtn, isActive && styles.pageBtnActive]}
                    >
                      <Text
                        style={[
                          styles.pageBtnText,
                          TABULAR_NUMS_STYLE,
                          isActive && styles.pageBtnTextActive,
                        ]}
                      >
                        {num}
                      </Text>
                    </Pressable>
                  );
                })}

              <Pressable
                onPress={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                style={[
                  styles.pageBtn,
                  safePage >= totalPages && styles.pageBtnDisabled,
                ]}
              >
                <ChevronRightIcon size={14} color={ADMIN_COLORS.textPrimary} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Panneau Détail (35 %) */}
        <View style={[styles.card, styles.detailPanel, isStacked && styles.detailPanelFull]}>
          {!selectedTx ? (
            <View style={styles.emptyDetailBox}>
              <Text style={styles.detailTitle}>Détail transaction</Text>
              <Text style={styles.emptyDetailText}>
                Sélectionnez une transaction pour afficher ses informations, son token 20 chiffres et son reçu.
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.detailHeaderRow}>
                <Text style={[styles.detailTitle, TABULAR_NUMS_STYLE]}>
                  Détail {selectedTx.id}
                </Text>
                <TransactionStatusBadge
                  label={selectedTx.status}
                  type={selectedTx.statusType}
                />
              </View>

              <View style={styles.detailDivider} />

              <View style={styles.detailRowsList}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Client</Text>
                  <Text style={[styles.detailVal, TABULAR_NUMS_STYLE]}>
                    {selectedTx.phone}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Compteur</Text>
                  <Text style={[styles.detailVal, TABULAR_NUMS_STYLE]}>
                    {selectedTx.meterNumber}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Montant</Text>
                  <Text style={[styles.detailVal, TABULAR_NUMS_STYLE]}>
                    {selectedTx.amount} · {selectedTx.kwh}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Opérateur</Text>
                  <Text style={styles.detailVal}>{selectedTx.operator}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Date & Heure</Text>
                  <Text style={[styles.detailVal, TABULAR_NUMS_STYLE]}>
                    {selectedTx.dateLabel}
                  </Text>
                </View>
              </View>

              <View style={styles.detailDivider} />

              <View style={styles.antiDoubleRow}>
                <CheckIcon size={14} color={ADMIN_COLORS.successText} />
                <Text style={styles.antiDoubleText}>
                  Anti-double paiement : {selectedTx.antiDoublePayment}
                </Text>
              </View>

              <View style={styles.tokenBox}>
                <View style={styles.tokenHeaderRow}>
                  <Text style={styles.tokenLabel}>Token 20 chiffres</Text>
                  {selectedTx.token && !selectedTx.token.startsWith('—') && (
                    <Pressable onPress={handleCopyToken} style={styles.copyTokenBtn}>
                      <CopyIcon size={13} color={ADMIN_COLORS.royal} />
                      <Text style={styles.copyTokenText}>
                        {copiedToken ? 'Copié' : 'Copier'}
                      </Text>
                    </Pressable>
                  )}
                </View>
                <Text style={[styles.tokenCode, TABULAR_NUMS_STYLE]}>
                  {selectedTx.token}
                </Text>
              </View>

              {Boolean(detailNotice) && (
                <View style={styles.detailNoticeBox}>
                  <Text style={styles.detailNoticeText}>{detailNotice}</Text>
                </View>
              )}

              <View style={styles.detailActionsStack}>
                <Pressable
                  onPress={handleRetryTransmission}
                  disabled={isRetrying}
                  style={({ hovered, pressed }) => [
                    styles.retryBtn,
                    (hovered || pressed) && !isRetrying && styles.retryBtnHover,
                    isRetrying && { opacity: 0.8 },
                  ]}
                >
                  {isRetrying ? (
                    <ActivityIndicator size="small" color={ADMIN_COLORS.white} />
                  ) : (
                    <RefreshCwIcon size={15} color={ADMIN_COLORS.white} />
                  )}
                  <Text style={styles.retryBtnText}>
                    {isRetrying ? 'Transmission...' : 'Relancer la transmission'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleDownloadReceipt}
                  style={({ hovered, pressed }) => [
                    styles.receiptBtn,
                    (hovered || pressed) && styles.receiptBtnHover,
                  ]}
                >
                  <DownloadIcon size={15} color={ADMIN_COLORS.royal} />
                  <Text style={styles.receiptBtnText}>Reçu PDF</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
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
  toastPill: {
    backgroundColor: ADMIN_COLORS.successBg,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  toastPillText: {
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
  kpiGrid3: {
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
    width: 26,
    height: 26,
    borderRadius: 7,
    backgroundColor: ADMIN_COLORS.softBlueBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValue: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 22,
    lineHeight: 28,
    color: ADMIN_COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  kpiSecondary: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 11.5,
    color: ADMIN_COLORS.textSecondary,
  },
  filterBarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: ADMIN_COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    zIndex: 25,
  },
  filterBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  dropdownWrap: {
    position: 'relative',
    zIndex: 30,
  },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 30,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    backgroundColor: ADMIN_COLORS.surface,
  },
  dropdownBtnActive: {
    borderColor: ADMIN_COLORS.royal,
    backgroundColor: ADMIN_COLORS.softBlueBg,
  },
  dropdownBtnHover: {
    backgroundColor: ADMIN_COLORS.workspaceBg,
  },
  dropdownBtnText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    color: ADMIN_COLORS.textPrimary,
  },
  dropdownMenu: {
    position: 'absolute',
    top: 34,
    left: 0,
    minWidth: 175,
    backgroundColor: ADMIN_COLORS.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    padding: 5,
    gap: 2,
    zIndex: 40,
    ...ADMIN_TOOLTIP_SHADOW,
  },
  dropdownItem: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
  },
  dropdownItemSelected: {
    backgroundColor: ADMIN_COLORS.softBlueBg,
  },
  dropdownItemHover: {
    backgroundColor: ADMIN_COLORS.workspaceBg,
  },
  dropdownItemText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    color: ADMIN_COLORS.textPrimary,
  },
  dropdownItemTextSelected: {
    fontFamily: ADMIN_FONTS.bold,
    color: ADMIN_COLORS.royal,
  },
  masterDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    zIndex: 1,
  },
  masterDetailStacked: {
    flexDirection: 'column',
  },
  card: {
    backgroundColor: ADMIN_COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...ADMIN_CARD_SHADOW,
  },
  tableCard: {
    flex: 65,
    minWidth: 0,
    overflow: 'hidden',
  },
  tableHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 46,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
  },
  tableTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 15,
    color: ADMIN_COLORS.textPrimary,
  },
  tableCountText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11.5,
    color: ADMIN_COLORS.textSecondary,
  },
  tableColumnsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 34,
    paddingHorizontal: 16,
    backgroundColor: ADMIN_COLORS.workspaceBg,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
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
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
    backgroundColor: ADMIN_COLORS.surface,
    position: 'relative',
  },
  tableRowSelected: {
    backgroundColor: ADMIN_COLORS.softBlueBg,
  },
  tableRowHover: {
    backgroundColor: '#F8FAFC',
  },
  selectionLeftBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: ADMIN_COLORS.royal,
  },
  colRef: {
    flex: 0.9,
    paddingRight: 8,
  },
  colClient: {
    flex: 1.4,
    paddingRight: 8,
  },
  colMeter: {
    flex: 1.2,
    paddingRight: 8,
  },
  colOperator: {
    flex: 0.95,
    paddingRight: 8,
  },
  colAmount: {
    flex: 1.05,
    paddingRight: 8,
  },
  colStatus: {
    flex: 1.2,
  },
  cellRef: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 12.5,
    color: ADMIN_COLORS.textPrimary,
  },
  cellPrimary: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 12.5,
    color: ADMIN_COLORS.textPrimary,
  },
  cellOperator: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 12.5,
    color: ADMIN_COLORS.textPrimary,
  },
  cellAmount: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 12.5,
    color: ADMIN_COLORS.textPrimary,
  },
  statusWrap: {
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
  emptyState: {
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 4,
  },
  emptyStateTitle: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
    textAlign: 'center',
  },
  emptyStateText: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 12,
    lineHeight: 17,
    color: ADMIN_COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 380,
  },
  paginationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 44,
    flexWrap: 'wrap',
    gap: 8,
  },
  paginationSummary: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11.5,
    color: ADMIN_COLORS.textSecondary,
  },
  paginationButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageBtn: {
    minWidth: 26,
    height: 26,
    paddingHorizontal: 6,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    backgroundColor: ADMIN_COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageBtnActive: {
    backgroundColor: ADMIN_COLORS.royal,
    borderColor: ADMIN_COLORS.royal,
  },
  pageBtnDisabled: {
    opacity: 0.45,
  },
  pageBtnText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11.5,
    color: ADMIN_COLORS.textPrimary,
  },
  pageBtnTextActive: {
    color: ADMIN_COLORS.white,
    fontFamily: ADMIN_FONTS.bold,
  },
  detailPanel: {
    flex: 35,
    minWidth: 0,
    padding: 16,
    gap: 10,
  },
  detailPanelFull: {
    width: '100%',
  },
  emptyDetailBox: {
    paddingVertical: 10,
    gap: 6,
  },
  emptyDetailText: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 12.5,
    lineHeight: 18,
    color: ADMIN_COLORS.textSecondary,
  },
  detailHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  detailTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 15,
    color: ADMIN_COLORS.textPrimary,
  },
  detailDivider: {
    height: 1,
    backgroundColor: ADMIN_COLORS.border,
  },
  detailRowsList: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  detailKey: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    color: ADMIN_COLORS.textSecondary,
  },
  detailVal: {
    flex: 1,
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 12.5,
    color: ADMIN_COLORS.textPrimary,
    textAlign: 'right',
  },
  antiDoubleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  antiDoubleText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    color: ADMIN_COLORS.textPrimary,
  },
  tokenBox: {
    backgroundColor: ADMIN_COLORS.workspaceBg,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    borderRadius: 8,
    padding: 10,
    gap: 4,
  },
  tokenHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tokenLabel: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11.5,
    color: ADMIN_COLORS.textSecondary,
  },
  copyTokenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  copyTokenText: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 11.5,
    color: ADMIN_COLORS.royal,
  },
  tokenCode: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 13.5,
    lineHeight: 19,
    color: ADMIN_COLORS.textPrimary,
    letterSpacing: 0.3,
  },
  detailNoticeBox: {
    backgroundColor: ADMIN_COLORS.successBg,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  detailNoticeText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    color: ADMIN_COLORS.successText,
  },
  detailActionsStack: {
    gap: 8,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 38,
    borderRadius: 999,
    backgroundColor: ADMIN_COLORS.royal,
  },
  retryBtnHover: {
    backgroundColor: ADMIN_COLORS.royalHover,
  },
  retryBtnText: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 13,
    color: ADMIN_COLORS.white,
  },
  receiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 38,
    borderRadius: 999,
    backgroundColor: ADMIN_COLORS.surface,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  receiptBtnHover: {
    backgroundColor: ADMIN_COLORS.softBlueBg,
    borderColor: ADMIN_COLORS.royal,
  },
  receiptBtnText: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 13,
    color: ADMIN_COLORS.royal,
  },
});
