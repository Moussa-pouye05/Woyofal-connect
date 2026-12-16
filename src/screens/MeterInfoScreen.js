import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import IconChevronLeftBlue from '../../assets/icon-chevron-left-blue.svg';
import MeterInfoResultBottomSheet from '../components/MeterInfoResultBottomSheet';

const FETCH_DELAY_MS = 700;

function formatCurrentTimeHHMM() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function extractLastRechargeParts(lastTx) {
  if (!lastTx) {
    return {
      date: '02/12/2026',
      time: '14:28',
      kwh: '38,5 kWh',
      code: '4829 1054 7731 9204 6185',
    };
  }
  const timeMatch = String(lastTx.dateLabel || '').match(/(\d{2}:\d{2})/);
  const dateOnly = String(lastTx.dateLabel || '')
    .replace(/\s+à\s+\d{2}:\d{2}$/i, '')
    .trim();

  return {
    date: dateOnly || '02/12/2026',
    time: timeMatch ? timeMatch[1] : '14:28',
    kwh: lastTx.kwhAdded ? `${lastTx.kwhAdded} kWh` : '38,5 kWh',
    code: lastTx.manualToken || '4829 1054 7731 9204 6185',
  };
}

/**
 * Écran Infos du compteur (Figma 374:13050 — 390×844)
 * - 4 catégories en accordéons déroulants regroupant exactement les 14 codes demandés
 * - Clic sur un code -> chargement léger (~700 ms) sur la ligne -> ouverture du
 *   Bottom Sheet de résultat en Open Overlay (Figma 374:13401), sans changement de page
 * - Aucune barre de navigation inférieure à 4 onglets
 */
export default function MeterInfoScreen({
  meter,
  transactions = [],
  onBack,
  topInset = 0,
  bottomInset = 0,
}) {
  const activeMeter = meter || {
    id: 'default',
    name: 'Maison',
    formattedNumber: '0425 8891 023',
    balance: '42,5',
    hasActiveEmergencyCredit: false,
  };

  const [expandedCategoryIds, setExpandedCategoryIds] = useState({
    credit: true,
    consommation: false,
    recharge: false,
    infos: false,
  });
  const [loadingCode, setLoadingCode] = useState(null);
  const [activeResult, setActiveResult] = useState(null);
  const fetchTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (fetchTimerRef.current) {
        clearTimeout(fetchTimerRef.current);
      }
    };
  }, []);

  const lastRechargeTx = useMemo(
    () =>
      transactions.find(
        (tx) => tx.meterId === activeMeter.id && tx.type !== 'emergency'
      ) || null,
    [transactions, activeMeter.id]
  );

  const categories = useMemo(() => {
    const meterName = activeMeter.name || 'Maison';
    const formattedNumber = activeMeter.formattedNumber || '0425 8891 023';
    const balanceNum =
      parseFloat(String(activeMeter.balance ?? '42,5').replace(',', '.')) || 0;
    const balanceDisplay = `${activeMeter.balance ?? '42,5'} kWh`;

    const emergencyValue = activeMeter.hasActiveEmergencyCredit
      ? 'Actif (5,0 kWh)'
      : balanceNum <= 0
        ? 'Disponible à 0 kWh'
        : 'Non actif';

    const lastParts = extractLastRechargeParts(lastRechargeTx);

    return [
      {
        id: 'credit',
        title: 'Crédit',
        items: [
          {
            code: '801',
            label: 'Solde restant (kWh)',
            value: balanceDisplay,
            description: `Quantité d’énergie encore disponible sur votre compteur ${meterName}.`,
          },
          {
            code: '810',
            label: 'Valeur du découvert',
            value: '0,0 kWh',
            description:
              'Valeur du crédit à découvert actuellement en cours sur le compteur.',
          },
          {
            code: '811',
            label: 'Crédit d’urgence',
            value: emergencyValue,
            description:
              'Disponible uniquement lorsque le solde du compteur atteint 0 kWh.',
          },
        ],
      },
      {
        id: 'consommation',
        title: 'Consommation',
        items: [
          {
            code: '800',
            label: 'Consommation totale',
            value: '1 482,6 kWh',
            description:
              'Consommation totale d’énergie enregistrée par le compteur.',
          },
          {
            code: '813',
            label: 'Consommation de la veille',
            value: '5,2 kWh',
            description: 'Énergie consommée durant la journée précédente.',
          },
          {
            code: '814',
            label: 'Consommation du mois en cours',
            value: '68,4 kWh',
            description:
              'Consommation enregistrée depuis le début du mois en cours, en kWh.',
          },
          {
            code: '820',
            label: 'Consommation du mois précédent',
            value: '142,0 kWh',
            description: 'Consommation totale d’énergie du mois écoulé.',
          },
        ],
      },
      {
        id: 'recharge',
        title: 'Dernière recharge',
        items: [
          {
            code: '815',
            label: 'Date de la dernière recharge',
            value: lastParts.date,
            description:
              'Date de la dernière recharge effectuée sur ce compteur.',
          },
          {
            code: '816',
            label: 'Heure de la dernière recharge',
            value: lastParts.time,
            description:
              'Heure de la dernière recharge enregistrée sur le compteur.',
          },
          {
            code: '817',
            label: 'Énergie créditée',
            value: lastParts.kwh,
            description:
              'Quantité d’énergie obtenue lors de la dernière recharge, en kWh.',
          },
          {
            code: '830',
            label: 'Code de la dernière recharge',
            value: lastParts.code,
            description:
              'Dernier code de recharge à 20 chiffres utilisé sur le compteur.',
          },
        ],
      },
      {
        id: 'infos',
        title: 'Informations générales',
        items: [
          {
            code: '804',
            label: 'Numéro du compteur',
            value: formattedNumber,
            description: `Numéro de série officiel de votre compteur ${meterName}.`,
          },
          {
            code: '808',
            label: 'Puissance instantanée',
            value: '0,85 kW',
            description:
              'Puissance électrique instantanée actuellement utilisée.',
          },
          {
            code: '809',
            label: 'Vérification de l’usage',
            value: 'Normal · Relais actif',
            description:
              'Informations relatives à l’état et à l’utilisation normale du compteur.',
          },
        ],
      },
    ];
  }, [activeMeter, lastRechargeTx]);

  const toggleCategory = (categoryId) => {
    setExpandedCategoryIds((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const handleSelectCode = (item) => {
    if (loadingCode) return;

    setLoadingCode(item.code);
    fetchTimerRef.current = setTimeout(() => {
      setLoadingCode(null);
      setActiveResult({
        ...item,
        receivedAt: formatCurrentTimeHHMM(),
      });
    }, FETCH_DELAY_MS);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(topInset + 12, 44),
            paddingBottom: Math.max(bottomInset + 24, 32),
          },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}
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
          <Text style={styles.headerTitle}>Infos du compteur</Text>
        </View>

        {/* Carte Compteur connecté */}
        <View style={styles.meterCard}>
          <Text style={styles.meterIdentity}>
            {activeMeter.name} · N° {activeMeter.formattedNumber}
          </Text>
          <Text style={styles.meterConnected}>Connecté</Text>
        </View>

        {/* Sous-texte explicatif */}
        <Text style={styles.introText}>
          Choisissez une catégorie, puis une information pour obtenir le
          résultat directement depuis votre compteur.
        </Text>

        {/* 4 catégories en accordéons déroulants */}
        <View style={styles.categoriesList}>
          {categories.map((cat) => {
            const isExpanded = Boolean(expandedCategoryIds[cat.id]);
            return (
              <View key={cat.id} style={styles.categoryCard}>
                <Pressable
                  onPress={() => toggleCategory(cat.id)}
                  style={styles.categoryHeader}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isExpanded }}
                  accessibilityLabel={`${cat.title}, ${cat.items.length} informations`}
                >
                  <Text style={styles.categoryTitle}>
                    {cat.title} · {cat.items.length}
                  </Text>
                  <Text
                    style={[
                      styles.categoryChevron,
                      isExpanded
                        ? styles.categoryChevronUp
                        : styles.categoryChevronDown,
                    ]}
                  >
                    ‹
                  </Text>
                </Pressable>

                {isExpanded && (
                  <View style={styles.codesList}>
                    {cat.items.map((item) => {
                      const isRowLoading = loadingCode === item.code;
                      return (
                        <Pressable
                          key={item.code}
                          onPress={() => handleSelectCode(item)}
                          disabled={Boolean(loadingCode)}
                          style={({ pressed }) => [
                            styles.codeRow,
                            (pressed || isRowLoading) && styles.codeRowActive,
                          ]}
                          accessibilityRole="button"
                          accessibilityLabel={`Code ${item.code} : ${item.label}`}
                        >
                          <View style={styles.codeBadge}>
                            <Text style={styles.codeBadgeText}>
                              {item.code}
                            </Text>
                          </View>

                          <Text style={styles.codeLabel} numberOfLines={2}>
                            {item.label}
                          </Text>

                          <View style={styles.codeTrailing}>
                            {isRowLoading ? (
                              <ActivityIndicator size="small" color="#0047ab" />
                            ) : (
                              <Text style={styles.codeChevron}>›</Text>
                            )}
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Open Overlay · Bottom Sheet résultat du code (Figma 374:13401) */}
      <MeterInfoResultBottomSheet
        visible={Boolean(activeResult)}
        meter={activeMeter}
        result={activeResult}
        onClose={() => setActiveResult(null)}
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
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
  },
  backBtn: {
    width: 36,
    height: 44,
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
  meterCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  meterIdentity: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
  },
  meterConnected: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 17,
    color: '#16a34a',
  },
  introText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
  },
  categoriesList: {
    gap: 12,
  },
  categoryCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 32,
  },
  categoryTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 23,
    color: '#0a2463',
  },
  categoryChevron: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 28,
    lineHeight: 30,
    color: '#0047ab',
    width: 28,
    textAlign: 'center',
  },
  categoryChevronDown: {
    transform: [{ rotate: '-90deg' }],
  },
  categoryChevronUp: {
    transform: [{ rotate: '90deg' }],
  },
  codesList: {
    gap: 4,
    paddingTop: 4,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingHorizontal: 4,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 10,
  },
  codeRowActive: {
    backgroundColor: '#f8fafc',
  },
  codeBadge: {
    width: 48,
    height: 26,
    borderRadius: 999,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeBadgeText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 12,
    color: '#0047ab',
    fontVariant: ['tabular-nums'],
  },
  codeLabel: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#0a2463',
  },
  codeTrailing: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeChevron: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 22,
    lineHeight: 24,
    color: '#0047ab',
  },
});
