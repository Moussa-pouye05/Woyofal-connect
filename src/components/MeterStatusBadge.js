import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

/**
 * Badge de statut compact partagé (Accueil carte bleu marine + Liste des compteurs)
 * Libellés stricts : « Suffisant » ou « Faible »
 */
export default function MeterStatusBadge({ isLow = false, style }) {
  return (
    <View
      style={[
        styles.badge,
        isLow ? styles.badgeLow : styles.badgeOk,
        style,
      ]}
    >
      <Text
        style={[styles.text, isLow ? styles.textLow : styles.textOk]}
        numberOfLines={1}
      >
        {isLow ? 'Faible' : 'Suffisant'}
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
});
