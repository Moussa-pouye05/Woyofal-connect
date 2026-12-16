import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import IconSearch from '../../assets/icon-search.svg';
import IconChevronLeftBlue from '../../assets/icon-chevron-left-blue.svg';
import IconMeterHouse from '../../assets/icon-meter-house.svg';
import IconMeterShop from '../../assets/icon-meter-shop.svg';
import BoutonPrincipal from '../components/BoutonPrincipal';
import TransactionDetailBottomSheet from '../components/TransactionDetailBottomSheet';
import { formatFcfa } from '../utils/formatters';
import {
  matchesTransaction,
  normalizeSearchText,
} from '../utils/transactionSearch';

function isShopMeterName(name) {
  const n = normalizeSearchText(name);
  return (
    n.includes('boutique') ||
    n.includes('magasin') ||
    n.includes('commerce') ||
    n.includes('atelier') ||
    n.includes('salon') ||
    n.includes('bureau')
  );
}

/**
 * Écran dédié · Rechercher une transaction
 * - En-tête fixe avec bouton Retour
 * - Champ de recherche instantanée + filtres par compteur
 * - Clic sur une transaction -> ouvre TransactionDetailBottomSheet
 */
export default function TransactionSearchScreen({
  meters = [],
  transactions = [],
  initialQuery = '',
  onBack,
  topInset = 0,
  bottomInset = 0,
}) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedMeter, setSelectedMeter] = useState('tous');
  const [selectedTransaction, setSelectedTransaction] = useState(null);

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

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (
        selectedMeter !== 'tous' &&
        normalizeSearchText(tx.meterName) !== normalizeSearchText(selectedMeter)
      ) {
        return false;
      }
      return matchesTransaction(tx, query);
    });
  }, [transactions, selectedMeter, query]);

  return (
    <View style={styles.screen}>
      {/* En-tête fixe + barre de recherche + filtres */}
      <View
        style={[
          styles.fixedTop,
          { paddingTop: Math.max(topInset + 12, 44) },
        ]}
      >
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
          <Text style={styles.headerTitle}>Rechercher une transaction</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.searchBox}>
          <IconSearch width={18} height={18} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Montant, compteur, Wave, date, réf..."
            placeholderTextColor="#94a3b8"
            autoFocus
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            style={[
              styles.searchInput,
              Platform.OS === 'web' && { outlineStyle: 'none' },
            ]}
            accessibilityLabel="Rechercher une transaction"
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => setQuery('')}
              hitSlop={8}
              style={styles.clearBtn}
              accessibilityRole="button"
              accessibilityLabel="Effacer la recherche"
            >
              <Text style={styles.clearBtnText}>×</Text>
            </Pressable>
          )}
        </View>

        {meterFilters.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersRow}
          >
            {meterFilters.map((label) => {
              const value = label === 'Tous' ? 'tous' : label;
              const isSelected =
                normalizeSearchText(selectedMeter) ===
                normalizeSearchText(value);
              return (
                <BoutonPrincipal
                  key={label}
                  label={label}
                  variant={isSelected ? 'filtreActive' : 'filtreDesactive'}
                  compact
                  onPress={() => setSelectedMeter(value)}
                  accessibilityState={{ selected: isSelected }}
                />
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* Résultats de recherche */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(bottomInset + 24, 32) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.resultsCount}>
          {filteredTransactions.length}{' '}
          {filteredTransactions.length > 1
            ? 'transactions trouvées'
            : 'transaction trouvée'}
        </Text>

        {transactions.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Aucune transaction enregistrée</Text>
            <Text style={styles.emptySubtitle}>
              Vos recharges et crédits d’urgence apparaîtront ici dès votre
              première opération.
            </Text>
          </View>
        ) : filteredTransactions.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Aucun résultat</Text>
            <Text style={styles.emptySubtitle}>
              {query.trim()
                ? `Aucune transaction trouvée pour « ${query.trim()} ».`
                : 'Aucune transaction disponible pour ce compteur.'}
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {filteredTransactions.map((tx) => {
              const isShop = isShopMeterName(tx.meterName);
              const isEmergency = tx.type === 'emergency';

              return (
                <Pressable
                  key={tx.id}
                  onPress={() => setSelectedTransaction(tx)}
                  style={({ pressed }) => [
                    styles.txCard,
                    pressed && styles.txCardPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Voir le détail de la transaction ${tx.meterName}`}
                >
                  <View style={styles.txIconBox}>
                    {isShop ? (
                      <IconMeterShop width={22} height={22} />
                    ) : (
                      <IconMeterHouse width={22} height={22} />
                    )}
                  </View>

                  <View style={styles.txBody}>
                    <View style={styles.txTopRow}>
                      <Text style={styles.txTitle} numberOfLines={1}>
                        {tx.meterName} · {tx.methodLabel}
                      </Text>
                      <Text style={styles.txAmount}>
                        {isEmergency
                          ? 'Dépannage'
                          : `${formatFcfa(tx.amount)} FCFA`}
                      </Text>
                    </View>
                    <View style={styles.txBottomRow}>
                      <Text style={styles.txDate} numberOfLines={1}>
                        {tx.dateLabel}
                      </Text>
                      <Text style={styles.txKwh}>
                        {isEmergency
                          ? 'Crédit d’urgence'
                          : tx.kwhAdded
                            ? `+${tx.kwhAdded} kWh`
                            : ''}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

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
  fixedTop: {
    backgroundColor: '#f5f7fa',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
  },
  backBtn: {
    width: 36,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#0a2463',
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  headerSpacer: {
    width: 36,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#0047ab',
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    color: '#0a2463',
    padding: 0,
  },
  clearBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 17,
    color: '#475569',
  },
  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 12,
  },
  resultsCount: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 16,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  list: {
    gap: 10,
  },
  txCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  txCardPressed: {
    backgroundColor: '#f8fafc',
  },
  txIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#ebf3ff',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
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
  txBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  txTitle: {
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
    fontSize: 13.5,
    lineHeight: 19,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  txDate: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  txKwh: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 17,
    color: '#0047ab',
    fontVariant: ['tabular-nums'],
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 24,
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  emptyTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 16,
    color: '#0a2463',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13.5,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
  },
});
