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
import IconSearchMeter from '../../assets/icon-search-meter.svg';
import IconMeterHouse from '../../assets/icon-meter-house.svg';
import IconMeterShop from '../../assets/icon-meter-shop.svg';
import IconChevronRightBlue from '../../assets/icon-chevron-right-blue.svg';
import BottomNavBar from '../components/BottomNavBar';
import { formatFcfa } from '../utils/formatters';

const DEFAULT_LOW_THRESHOLD = 10;

function parseKwh(balanceStr) {
  return parseFloat(String(balanceStr ?? '0').replace(',', '.')) || 0;
}

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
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

/**
 * Écran Mes compteurs (Figma 374:14394 — 390×844)
 * - Recherche en temps réel par nom, numéro ou statut
 * - Cartes blanches avec icône Maison / Boutique, badge Suffisant / Crédit faible, solde kWh et dernière recharge
 * - Navigation directe vers Mon compteur · Détail au clic sur une carte
 */
export default function MetersListScreen({
  meters = [],
  transactions = [],
  onSelectMeterDetail,
  onAddMeterPress,
  onSelectTab,
  topInset = 0,
  bottomInset = 0,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const lastRechargeByMeterId = useMemo(() => {
    const map = {};
    transactions.forEach((tx) => {
      if (tx.meterId && tx.type !== 'emergency' && !map[tx.meterId]) {
        map[tx.meterId] = tx;
      }
    });
    return map;
  }, [transactions]);

  const filteredMeters = useMemo(() => {
    const q = normalizeText(searchQuery);
    if (!q) return meters;
    const tokens = q
      .replace(/(\d)\s+(?=\d)/g, '$1')
      .split(' ')
      .filter(Boolean);

    return meters.filter((meter) => {
      const threshold = meter.alertThreshold ?? DEFAULT_LOW_THRESHOLD;
      const isLow =
        meter.status === 'Faible' || parseKwh(meter.balance) <= threshold;
      const statusLabel = isLow ? 'credit faible' : 'suffisant';
      const digits = String(meter.formattedNumber ?? '').replace(/\D/g, '');
      const hay = normalizeText(
        [meter.name, meter.formattedNumber, digits, meter.balance, statusLabel].join(' | ')
      );
      return tokens.every((token) => hay.includes(token));
    });
  }, [meters, searchQuery]);

  return (
    <View style={styles.screen}>
      {/* En-tête centré */}
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(topInset + 16, 48) },
        ]}
      >
        <Text style={styles.headerTitle}>Mes compteurs</Text>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Champ de recherche (Figma 374:14407) */}
        <View style={styles.searchBox}>
          <IconSearchMeter width={20} height={20} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Rechercher un compteur..."
            placeholderTextColor="#94a3b8"
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            style={[
              styles.searchInput,
              Platform.OS === 'web' && { outlineStyle: 'none' },
            ]}
            accessibilityLabel="Rechercher un compteur"
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              hitSlop={8}
              style={styles.clearBtn}
              accessibilityRole="button"
              accessibilityLabel="Effacer la recherche"
            >
              <Text style={styles.clearBtnText}>×</Text>
            </Pressable>
          )}
        </View>

        {/* Liste des compteurs */}
        {meters.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Aucun compteur enregistré</Text>
            <Text style={styles.emptySubtitle}>
              Ajoutez votre premier compteur Woyofal pour suivre votre solde et
              recharger à distance.
            </Text>
            <Pressable
              onPress={onAddMeterPress}
              style={({ pressed }) => [
                styles.emptyAddBtn,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.emptyAddBtnText}>+ Ajouter un compteur</Text>
            </Pressable>
          </View>
        ) : filteredMeters.length === 0 ? (
          <View style={styles.noMatchCard}>
            <Text style={styles.noMatchText}>
              Aucun compteur trouvé pour « {searchQuery.trim()} ».
            </Text>
          </View>
        ) : (
          <View style={styles.cardsList}>
            {filteredMeters.map((meter) => {
              const threshold = meter.alertThreshold ?? DEFAULT_LOW_THRESHOLD;
              const isLow =
                meter.status === 'Faible' ||
                parseKwh(meter.balance) <= threshold;
              const isShop = isShopMeterName(meter.name);
              const lastTx = lastRechargeByMeterId[meter.id];

              return (
                <Pressable
                  key={meter.id}
                  onPress={() => onSelectMeterDetail?.(meter)}
                  style={({ pressed }) => [
                    styles.meterCard,
                    pressed && styles.meterCardPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Ouvrir les détails du compteur ${meter.name}`}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.cardLeft}>
                      <View style={styles.iconBox}>
                        {isShop ? (
                          <IconMeterShop width={24} height={24} />
                        ) : (
                          <IconMeterHouse width={24} height={24} />
                        )}
                      </View>
                      <View style={styles.identityCol}>
                        <Text style={styles.meterName} numberOfLines={1}>
                          {meter.name}
                        </Text>
                        <Text style={styles.meterNumber} numberOfLines={1}>
                          N° {meter.formattedNumber}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.cardRight}>
                      <View
                        style={[
                          styles.statusBadge,
                          isLow ? styles.statusBadgeLow : styles.statusBadgeOk,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            isLow ? styles.statusTextLow : styles.statusTextOk,
                          ]}
                        >
                          {isLow ? 'Crédit faible' : 'Suffisant'}
                        </Text>
                      </View>
                      <IconChevronRightBlue width={16} height={16} />
                    </View>
                  </View>

                  <View style={styles.cardBody}>
                    <View style={styles.balanceRow}>
                      <Text style={styles.balanceValue}>{meter.balance}</Text>
                      <Text style={styles.balanceUnit}>kWh</Text>
                    </View>
                    <Text style={styles.lastRecharge} numberOfLines={1}>
                      {lastTx
                        ? `Dernière recharge : ${formatFcfa(lastTx.amount)} FCFA · ${lastTx.dateLabel}`
                        : 'Aucune recharge effectuée'}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <BottomNavBar
        activeTab="compteurs"
        onSelectTab={onSelectTab}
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
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f7fa',
  },
  headerTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 19,
    lineHeight: 28,
    color: '#0a2463',
    letterSpacing: -0.3,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 24,
    gap: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 44,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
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
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 16,
    color: '#475569',
  },
  cardsList: {
    gap: 14,
  },
  meterCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    gap: 14,
    shadowColor: '#0a1e40',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  meterCardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.992 }],
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#ebf3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityCol: {
    flex: 1,
    gap: 2,
  },
  meterName: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 20,
    color: '#0047ab',
  },
  meterNumber: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  cardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  statusBadgeOk: {
    backgroundColor: '#ddf5e8',
  },
  statusBadgeLow: {
    backgroundColor: '#fef3c7',
  },
  statusText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 18,
  },
  statusTextOk: {
    color: '#15803d',
  },
  statusTextLow: {
    color: '#92400e',
  },
  cardBody: {
    gap: 4,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  balanceValue: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 26,
    lineHeight: 30,
    color: '#0047ab',
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  balanceUnit: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 15,
    lineHeight: 22,
    color: '#475569',
  },
  lastRecharge: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 24,
    alignItems: 'center',
    gap: 12,
    marginTop: 24,
  },
  emptyTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 17,
    color: '#0a2463',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
  },
  emptyAddBtn: {
    marginTop: 4,
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 24,
    backgroundColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyAddBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#ffffff',
  },
  noMatchCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 20,
    alignItems: 'center',
  },
  noMatchText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
});
