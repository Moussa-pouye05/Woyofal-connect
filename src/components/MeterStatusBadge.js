import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getMeterStatusInfo } from '../utils/meterStatus';

/**
 * Badge de statut compact partagé (Accueil carte bleu marine + Liste des compteurs)
 * - > 30 kWh       : « Suffisant » (vert)
 * - 15 à 30 kWh    : « Faible » (ambre/jaune)
 * - < 15 kWh       : « Très faible » (rouge)
 */
export default function MeterStatusBadge({
  balance,
  level,
  isLow,
  style,
}) {
  let resolvedLevel = level;
  if (!resolvedLevel) {
    if (balance !== undefined && balance !== null) {
      resolvedLevel = getMeterStatusInfo(balance).level;
    } else {
      resolvedLevel = isLow ? 'low' : 'sufficient';
    }
  }

  const label =
    resolvedLevel === 'very_low'
      ? 'Très faible'
      : resolvedLevel === 'low'
        ? 'Faible'
        : 'Suffisant';

  const badgeStyle =
    resolvedLevel === 'very_low'
      ? styles.badgeVeryLow
      : resolvedLevel === 'low'
        ? styles.badgeLow
        : styles.badgeOk;

  const textStyle =
    resolvedLevel === 'very_low'
      ? styles.textVeryLow
      : resolvedLevel === 'low'
        ? styles.textLow
        : styles.textOk;

  return (
    <View style={[styles.badge, badgeStyle, style]}>
      <Text style={[styles.text, textStyle]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  badgeOk: {
    backgroundColor: '#dcfce7',
  },
  badgeLow: {
    backgroundColor: '#fef3c7',
  },
  badgeVeryLow: {
    backgroundColor: '#fee2e2',
  },
  text: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 16,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  textOk: {
    color: '#15803d',
  },
  textLow: {
    color: '#92400e',
  },
  textVeryLow: {
    color: '#dc2626',
  },
});
