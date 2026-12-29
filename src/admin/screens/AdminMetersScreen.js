import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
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
import { exportMetersCsvReport } from '../adminMockData';
import { revokeMeterAccountInClientStore } from '../adminLiveStore';
import {
  AlertTriangleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  DownloadIcon,
  GaugeIcon,
  InfoIcon,
  RefreshCwIcon,
  ZapIcon,
} from '../components/AdminIcons';

const STATUS_FILTERS = [
  'Tous',
  'Suffisant',
  'Faible',
  "Crédit d'urgence",
  'Insuffisant',
];

const SORT_OPTIONS = [
  { key: 'recent', label: 'Récent' },
  { key: 'balance_asc', label: 'Solde croissant' },
  { key: 'balance_desc', label: 'Solde décroissant' },
  { key: 'accounts_desc', label: 'Comptes liés' },
];

const PAGE_SIZE = 5;

function MeterStatusPill({ status }) {
  let bg = ADMIN_COLORS.successBg;
  let text = ADMIN_COLORS.successText;

  if (status === 'Faible') {
    bg = ADMIN_COLORS.errorBg;
    text = ADMIN_COLORS.errorText;
  } else if (status === "Crédit d'urgence" || status === 'Insuffisant') {
    bg = ADMIN_COLORS.warningBg;
    text = ADMIN_COLORS.warningText;
  }

  return (
    <View style={[styles.statusPill, { backgroundColor: bg }]}>
      <Text style={[styles.statusPillText, { color: text }]}>{status}</Text>
    </View>
  );
}

export default function AdminMetersScreen({
  snapshot,
  searchQuery,
  onOpenMeterHistory,
  onRefreshSnapshot,
}) {
  const { width } = useWindowDimensions();
  const isStackedKpis = width < 820;
  const isStacked = width < 1080;

  const meters = snapshot.meters;
  const kpis = snapshot.metersKpis;

  const [selectedId, setSelectedId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [sortBy, setSortBy] = useState('recent');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [exportToast, setExportToast] = useState('');
  const [telemetryLoading, setTelemetryLoading] = useState(false);
  const [telemetryFeedback, setTelemetryFeedback] = useState('');
  const [revokeTarget, setRevokeTarget] = useState(null);

  const filteredMeters = useMemo(() => {
    const q = String(searchQuery || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '');

    const matching = meters.filter((m) => {
      if (statusFilter !== 'Tous' && m.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = `${m.meterNumber}${m.linkedAccounts.join('')}${m.status}${m.balanceDisplay}${m.name}`
        .toLowerCase()
        .replace(/\s+/g, '');
      return haystack.includes(q);
    });

    const sorted = [...matching];
    if (sortBy === 'balance_asc') {
      sorted.sort((a, b) => a.balanceKwh - b.balanceKwh);
    } else if (sortBy === 'balance_desc') {
      sorted.sort((a, b) => b.balanceKwh - a.balanceKwh);
    } else if (sortBy === 'accounts_desc') {
      sorted.sort((a, b) => b.linkedAccounts.length - a.linkedAccounts.length);
    } else {
      sorted.sort((a, b) => a.updatedOrder - b.updatedOrder);
    }
    return sorted;
  }, [meters, statusFilter, sortBy, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredMeters.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleRows = filteredMeters.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const selectedMeter =
    filteredMeters.find((m) => m.id === selectedId) ||
    visibleRows[0] ||
    null;

  const rangeStart = filteredMeters.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredMeters.length);

  const sortLabel =
    SORT_OPTIONS.find((s) => s.key === sortBy)?.label || 'Récent';

  const handleExportMeters = () => {
    exportMetersCsvReport(filteredMeters);
    setExportToast('Export du parc téléchargé');
    setTimeout(() => setExportToast(''), 3200);
  };

  const handleVerifyTelemetry = () => {
    if (!selectedMeter || telemetryLoading) return;
    setTelemetryLoading(true);
    setTelemetryFeedback('');
    setTimeout(() => {
      setTelemetryLoading(false);
      setTelemetryFeedback(
        `Télétransmission active sur ${selectedMeter.meterNumber} · Latence 165 ms.`
      );
      setTimeout(() => setTelemetryFeedback(''), 4500);
    }, 600);
  };

  const handleConfirmRevoke = () => {
    if (!revokeTarget) return;
    revokeMeterAccountInClientStore(revokeTarget.meterId, revokeTarget.phone);
    onRefreshSnapshot?.();
    setTelemetryFeedback(
      `Accès révoqué pour ${revokeTarget.phone} (historiques cloisonnés).`
    );
    setRevokeTarget(null);
    setTimeout(() => setTelemetryFeedback(''), 4500);
  };

  return (
    <View style={styles.pageStack}>
      {/* En-tête de page simple : 1 titre + 1 action principale */}
      <View style={styles.pageHeader}>
        <Text style={styles.pageTitle}>Compteurs Woyofal</Text>

        <View style={styles.headerActions}>
          {Boolean(exportToast) && (
            <View style={styles.toastPill}>
              <Text style={styles.toastPillText}>{exportToast}</Text>
            </View>
          )}
          <Pressable
            onPress={handleExportMeters}
            style={({ hovered, pressed }) => [
              styles.exportBtn,
              (hovered || pressed) && styles.exportBtnHover,
            ]}
          >
            <DownloadIcon size={16} color={ADMIN_COLORS.white} />
            <Text style={styles.exportBtnText}>Exporter le parc</Text>
          </Pressable>
        </View>
      </View>

      {/* Grille KPI équilibrée 3 colonnes égales (100% largeur, zéro trou) */}
      <View style={[styles.kpiGrid3, isStackedKpis && styles.kpiGridStacked]}>
        <View style={styles.kpiCard}>
          <View style={styles.kpiTopRow}>
            <Text style={styles.kpiLabel}>{kpis.enregistres.label}</Text>
            <View style={styles.kpiIconBox}>
              <GaugeIcon size={15} color={ADMIN_COLORS.royal} />
            </View>
          </View>
          <Text style={[styles.kpiValue, TABULAR_NUMS_STYLE]}>
            {kpis.enregistres.value}
          </Text>
          <Text style={styles.kpiSecondary}>{kpis.enregistres.secondary}</Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={styles.kpiTopRow}>
            <Text style={styles.kpiLabel}>{kpis.actifs.label}</Text>
            <View style={styles.kpiIconBox}>
              <CheckIcon size={14} color={ADMIN_COLORS.royal} />
            </View>
          </View>
          <Text style={[styles.kpiValue, TABULAR_NUMS_STYLE]}>
            {kpis.actifs.value}
          </Text>
          <Text style={[styles.kpiSecondary, TABULAR_NUMS_STYLE]}>
            {kpis.actifs.secondary}
          </Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={styles.kpiTopRow}>
            <Text style={styles.kpiLabel}>{kpis.urgenceActif.label}</Text>
            <View style={[styles.kpiIconBox, { backgroundColor: ADMIN_COLORS.navy }]}>
              <ZapIcon size={15} color={ADMIN_COLORS.amber} filled />
            </View>
          </View>
          <Text style={[styles.kpiValue, TABULAR_NUMS_STYLE]}>
            {kpis.urgenceActif.value}
          </Text>
          <Text
            style={[
              styles.kpiSecondary,
              TABULAR_NUMS_STYLE,
              kpis.urgenceActif.hasAlert && { color: ADMIN_COLORS.warningText },
            ]}
          >
            {kpis.urgenceActif.secondary}
          </Text>
        </View>
      </View>

      {/* Barre Filtres par statut + Tri */}
      <View style={styles.filterBarCard}>
        <View style={styles.filterPillsRow}>
          {STATUS_FILTERS.map((filterLabel) => {
            const isActive = statusFilter === filterLabel;
            return (
              <Pressable
                key={filterLabel}
                onPress={() => {
                  setStatusFilter(filterLabel);
                  setCurrentPage(1);
                }}
                style={({ hovered }) => [
                  styles.filterPill,
                  isActive ? styles.filterPillActive : styles.filterPillInactive,
                  !isActive && hovered && styles.filterPillHover,
                ]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    isActive && styles.filterPillTextActive,
                  ]}
                >
                  {filterLabel}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.sortDropdownWrap}>
          <Pressable
            onPress={() => setSortMenuOpen((prev) => !prev)}
            style={({ hovered }) => [
              styles.sortBtn,
              sortMenuOpen && styles.sortBtnActive,
              hovered && !sortMenuOpen && styles.sortBtnHover,
            ]}
          >
            <Text style={styles.sortBtnText}>Trier : {sortLabel}</Text>
            <ChevronDownIcon size={15} color={ADMIN_COLORS.textPrimary} />
          </Pressable>

          {sortMenuOpen && (
            <View style={styles.sortMenu}>
              {SORT_OPTIONS.map((opt) => {
                const selected = opt.key === sortBy;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => {
                      setSortBy(opt.key);
                      setSortMenuOpen(false);
                    }}
                    style={({ hovered }) => [
                      styles.sortMenuItem,
                      selected && styles.sortMenuItemSelected,
                      hovered && !selected && styles.sortMenuItemHover,
                    ]}
                  >
                    <Text
                      style={[
                        styles.sortMenuItemText,
                        selected && styles.sortMenuItemTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </View>

      {/* Master-Detail équilibré 65 % / 35 % (gap 24px) */}
      <View style={[styles.masterDetailRow, isStacked && styles.masterDetailStacked]}>
        {/* Tableau Parc des compteurs (65 %) */}
        <View style={[styles.card, styles.tableCard]}>
          <View style={styles.tableHeaderBar}>
            <Text style={styles.tableTitle}>Parc des compteurs</Text>
            <Text style={[styles.tableCountText, TABULAR_NUMS_STYLE]}>
              {filteredMeters.length} résultat
              {filteredMeters.length > 1 ? 's' : ''}
            </Text>
          </View>

          <View style={styles.tableColumnsHead}>
            <Text style={[styles.colHeader, styles.colMeter]}>N° Compteur</Text>
            <Text style={[styles.colHeader, styles.colAccounts]}>Comptes liés</Text>
            <Text style={[styles.colHeader, styles.colBalance]}>Solde / Urgence</Text>
            <Text style={[styles.colHeader, styles.colStatus]}>Statut</Text>
          </View>

          {visibleRows.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateTitle}>
                {meters.length === 0
                  ? 'Aucun compteur enregistré'
                  : 'Aucun compteur pour ce filtre'}
              </Text>
              <Text style={styles.emptyStateText}>
                {meters.length === 0
                  ? "Les compteurs ajoutés depuis l'espace client apparaîtront ici."
                  : 'Modifiez vos filtres pour afficher les compteurs.'}
              </Text>
            </View>
          ) : (
            visibleRows.map((meter) => {
              const isSelected = selectedMeter?.id === meter.id;
              const accountCount = meter.linkedAccounts.length;
              return (
                <Pressable
                  key={meter.id}
                  onPress={() => {
                    setSelectedId(meter.id);
                    setTelemetryFeedback('');
                  }}
                  style={({ hovered }) => [
                    styles.tableRow,
                    isSelected && styles.tableRowSelected,
                    !isSelected && hovered && styles.tableRowHover,
                  ]}
                >
                  {isSelected && <View style={styles.selectionLeftBar} />}
                  <Text
                    style={[styles.cellMeter, styles.colMeter, TABULAR_NUMS_STYLE]}
                    numberOfLines={1}
                  >
                    {meter.meterNumber}
                  </Text>
                  <Text
                    style={[styles.cellRegular, styles.colAccounts, TABULAR_NUMS_STYLE]}
                    numberOfLines={1}
                  >
                    {accountCount} compte{accountCount > 1 ? 's' : ''}
                  </Text>
                  <Text
                    style={[styles.cellRegular, styles.colBalance, TABULAR_NUMS_STYLE]}
                    numberOfLines={1}
                  >
                    {meter.balanceDisplay}
                  </Text>
                  <View style={[styles.colStatus, styles.statusWrap]}>
                    <MeterStatusPill status={meter.status} />
                  </View>
                </Pressable>
              );
            })
          )}

          {/* Pagination */}
          <View style={styles.paginationFooter}>
            <Text style={[styles.paginationSummary, TABULAR_NUMS_STYLE]}>
              Affichage {rangeStart}–{rangeEnd} sur {filteredMeters.length}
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
                      key={`meter-page-${num}`}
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

        {/* Panneau Fiche compteur (35 %) */}
        <View
          style={[
            styles.card,
            styles.detailPanel,
            isStacked && styles.detailPanelFull,
          ]}
        >
          {!selectedMeter ? (
            <View style={styles.emptyDetailBox}>
              <Text style={styles.detailHeading}>Fiche compteur</Text>
              <Text style={styles.emptyDetailText}>
                Sélectionnez un compteur pour consulter son solde, ses comptes associés et vérifier sa télétransmission.
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.detailTopRow}>
                <Text style={styles.detailHeading}>Fiche compteur</Text>
                <MeterStatusPill status={selectedMeter.status} />
              </View>

              <Text style={[styles.detailMeterNumber, TABULAR_NUMS_STYLE]}>
                {selectedMeter.meterNumber}
              </Text>

              <View style={styles.detailDivider} />

              <View style={styles.balanceRow}>
                <Text style={styles.balanceLabel}>Solde estimé</Text>
                <Text style={[styles.balanceValue, TABULAR_NUMS_STYLE]}>
                  {selectedMeter.balanceDisplay}
                </Text>
              </View>

              <View style={styles.detailDivider} />

              <Text style={[styles.accountsHeading, TABULAR_NUMS_STYLE]}>
                Comptes associés ({selectedMeter.linkedAccounts.length})
              </Text>

              {selectedMeter.linkedAccounts.length === 0 ? (
                <View style={styles.noAccountsBox}>
                  <Text style={styles.noAccountsText}>
                    Aucun compte client actif sur ce compteur.
                  </Text>
                </View>
              ) : (
                <View style={styles.accountsList}>
                  {selectedMeter.linkedAccounts.map((phone) => (
                    <View key={phone} style={styles.accountRow}>
                      <Text style={[styles.accountPhone, TABULAR_NUMS_STYLE]}>
                        {phone}
                      </Text>
                      <Pressable
                        onPress={() =>
                          setRevokeTarget({
                            meterId: selectedMeter.id,
                            meterNumber: selectedMeter.meterNumber,
                            phone,
                          })
                        }
                        style={({ hovered, pressed }) => [
                          styles.revokeBtn,
                          (hovered || pressed) && styles.revokeBtnHover,
                        ]}
                      >
                        <Text style={styles.revokeBtnText}>Révoquer</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.infoBox}>
                <View style={styles.infoBoxIcon}>
                  <InfoIcon size={15} color={ADMIN_COLORS.royal} />
                </View>
                <Text style={styles.infoBoxText}>
                  Révocation disponible en cas de litige locataire (historiques cloisonnés).
                </Text>
              </View>

              {Boolean(telemetryFeedback) && (
                <View style={styles.feedbackBanner}>
                  <Text style={styles.feedbackBannerText}>{telemetryFeedback}</Text>
                </View>
              )}

              <View style={styles.detailActionsStack}>
                <Pressable
                  onPress={handleVerifyTelemetry}
                  disabled={telemetryLoading}
                  style={({ hovered, pressed }) => [
                    styles.telemetryBtn,
                    (hovered || pressed) && !telemetryLoading && styles.telemetryBtnHover,
                    telemetryLoading && { opacity: 0.8 },
                  ]}
                >
                  {telemetryLoading ? (
                    <ActivityIndicator size="small" color={ADMIN_COLORS.white} />
                  ) : (
                    <RefreshCwIcon size={15} color={ADMIN_COLORS.white} />
                  )}
                  <Text style={styles.telemetryBtnText}>
                    {telemetryLoading
                      ? 'Vérification...'
                      : 'Vérifier la télétransmission'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => onOpenMeterHistory?.(selectedMeter.meterNumber)}
                  style={({ hovered, pressed }) => [
                    styles.historyBtn,
                    (hovered || pressed) && styles.historyBtnHover,
                  ]}
                >
                  <Text style={styles.historyBtnText}>Historique du compteur</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>

      {/* Modale de confirmation de révocation */}
      <Modal
        visible={Boolean(revokeTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setRevokeTarget(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setRevokeTarget(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <View style={styles.modalWarnIcon}>
                  <AlertTriangleIcon size={18} color={ADMIN_COLORS.errorText} />
                </View>
                <Text style={styles.modalTitle}>Révoquer l&apos;accès client</Text>
              </View>
              <Pressable onPress={() => setRevokeTarget(null)} style={styles.modalClose}>
                <CloseIcon size={18} color={ADMIN_COLORS.textSecondary} />
              </Pressable>
            </View>

            <Text style={styles.modalBody}>
              Confirmez-vous la révocation du compte{' '}
              <Text style={[styles.modalBodyStrong, TABULAR_NUMS_STYLE]}>
                {revokeTarget?.phone}
              </Text>{' '}
              sur le compteur{' '}
              <Text style={[styles.modalBodyStrong, TABULAR_NUMS_STYLE]}>
                {revokeTarget?.meterNumber}
              </Text>{' '}
              ? L&apos;utilisateur ne pourra plus consulter ni recharger ce compteur,
              tout en conservant son historique cloisonné.
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setRevokeTarget(null)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Annuler</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirmRevoke}
                style={styles.modalConfirmBtn}
              >
                <Text style={styles.modalConfirmText}>Confirmer la révocation</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  filterPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  filterPill: {
    height: 26,
    paddingHorizontal: 11,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  filterPillActive: {
    backgroundColor: ADMIN_COLORS.royal,
    borderColor: ADMIN_COLORS.royal,
  },
  filterPillInactive: {
    backgroundColor: ADMIN_COLORS.surface,
    borderColor: ADMIN_COLORS.border,
  },
  filterPillHover: {
    backgroundColor: ADMIN_COLORS.workspaceBg,
  },
  filterPillText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11.5,
    color: ADMIN_COLORS.textPrimary,
  },
  filterPillTextActive: {
    fontFamily: ADMIN_FONTS.semiBold,
    color: ADMIN_COLORS.white,
  },
  sortDropdownWrap: {
    position: 'relative',
    zIndex: 30,
  },
  sortBtn: {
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
  sortBtnActive: {
    borderColor: ADMIN_COLORS.royal,
    backgroundColor: ADMIN_COLORS.softBlueBg,
  },
  sortBtnHover: {
    backgroundColor: ADMIN_COLORS.workspaceBg,
  },
  sortBtnText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    color: ADMIN_COLORS.textPrimary,
  },
  sortMenu: {
    position: 'absolute',
    top: 34,
    right: 0,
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
  sortMenuItem: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
  },
  sortMenuItemSelected: {
    backgroundColor: ADMIN_COLORS.softBlueBg,
  },
  sortMenuItemHover: {
    backgroundColor: ADMIN_COLORS.workspaceBg,
  },
  sortMenuItemText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    color: ADMIN_COLORS.textPrimary,
  },
  sortMenuItemTextSelected: {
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
  colMeter: {
    flex: 1.25,
    paddingRight: 10,
  },
  colAccounts: {
    flex: 0.9,
    paddingRight: 10,
  },
  colBalance: {
    flex: 1.15,
    paddingRight: 10,
  },
  colStatus: {
    flex: 1.1,
  },
  cellMeter: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 12.5,
    color: ADMIN_COLORS.textPrimary,
  },
  cellRegular: {
    fontFamily: ADMIN_FONTS.regular,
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
  detailTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  detailHeading: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 15,
    color: ADMIN_COLORS.textPrimary,
  },
  detailMeterNumber: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 19,
    lineHeight: 24,
    color: ADMIN_COLORS.textPrimary,
    letterSpacing: -0.2,
  },
  detailDivider: {
    height: 1,
    backgroundColor: ADMIN_COLORS.border,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  balanceLabel: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    color: ADMIN_COLORS.textSecondary,
  },
  balanceValue: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
  },
  accountsHeading: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
  },
  accountsList: {
    gap: 6,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    backgroundColor: ADMIN_COLORS.workspaceBg,
  },
  accountPhone: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 12.5,
    color: ADMIN_COLORS.textPrimary,
  },
  revokeBtn: {
    height: 24,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: ADMIN_COLORS.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  revokeBtnHover: {
    backgroundColor: '#FEE2E2',
  },
  revokeBtnText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11.5,
    color: ADMIN_COLORS.errorText,
  },
  noAccountsBox: {
    backgroundColor: ADMIN_COLORS.workspaceBg,
    borderRadius: 8,
    padding: 10,
  },
  noAccountsText: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 12,
    color: ADMIN_COLORS.textSecondary,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: ADMIN_COLORS.softBlueBg,
    borderRadius: 8,
    padding: 10,
  },
  infoBoxIcon: {
    paddingTop: 1,
  },
  infoBoxText: {
    flex: 1,
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11.5,
    lineHeight: 16,
    color: ADMIN_COLORS.royal,
  },
  feedbackBanner: {
    backgroundColor: ADMIN_COLORS.successBg,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  feedbackBannerText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    lineHeight: 16,
    color: ADMIN_COLORS.successText,
  },
  detailActionsStack: {
    gap: 8,
  },
  telemetryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 38,
    borderRadius: 8,
    backgroundColor: ADMIN_COLORS.royal,
  },
  telemetryBtnHover: {
    backgroundColor: ADMIN_COLORS.royalHover,
  },
  telemetryBtnText: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 12.5,
    color: ADMIN_COLORS.white,
  },
  historyBtn: {
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    backgroundColor: ADMIN_COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyBtnHover: {
    backgroundColor: ADMIN_COLORS.softBlueBg,
    borderColor: ADMIN_COLORS.royal,
  },
  historyBtnText: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 12.5,
    color: ADMIN_COLORS.royal,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 36, 99, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: ADMIN_COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    padding: 20,
    gap: 14,
    ...ADMIN_CARD_SHADOW,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalWarnIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: ADMIN_COLORS.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 15,
    color: ADMIN_COLORS.textPrimary,
  },
  modalClose: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 13,
    lineHeight: 19,
    color: ADMIN_COLORS.textSecondary,
  },
  modalBodyStrong: {
    fontFamily: ADMIN_FONTS.bold,
    color: ADMIN_COLORS.textPrimary,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  modalCancelBtn: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12.5,
    color: ADMIN_COLORS.textPrimary,
  },
  modalConfirmBtn: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: ADMIN_COLORS.errorText,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 12.5,
    color: ADMIN_COLORS.white,
  },
});
