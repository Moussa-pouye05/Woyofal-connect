import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import BottomSheetModal from './BottomSheetModal';
import BoutonPrincipal from './BoutonPrincipal';

/**
 * Feuille du bas (Open Overlay) · Résultat d'un code compteur (Figma 374:13401)
 */
export default function MeterInfoResultBottomSheet({
  visible,
  meter,
  result,
  onClose,
  bottomInset = 0,
}) {
  if (!visible || !result || !meter) return null;

  const isLongValue = String(result.value || '').length > 16;

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      animationMode="dissolve"
      backdropAccessibilityLabel="Fermer le résultat"
      sheetStyle={[
        styles.sheet,
        { paddingBottom: Math.max(bottomInset + 20, 28) },
      ]}
    >
      {/* Bouton fermer « × » en haut à droite */}
      <View style={styles.closeRow}>
        <Pressable
          onPress={onClose}
          hitSlop={12}
          style={styles.closeBtn}
          accessibilityRole="button"
          accessibilityLabel="Fermer"
        >
          <Text style={styles.closeText}>×</Text>
        </Pressable>
      </View>

      {/* Titre et sous-titre */}
      <Text style={styles.title}>{result.label}</Text>
      <Text style={styles.subtitle}>
        Compteur {meter.name} · N° {meter.formattedNumber}
      </Text>

      {/* Encadré de mesure */}
      <View style={styles.measureBox}>
        <Text
          style={[
            styles.measureValue,
            isLongValue && styles.measureValueCompact,
          ]}
          numberOfLines={2}
          adjustsFontSizeToFit
        >
          {result.value}
        </Text>
        <Text style={styles.measureTimestamp}>
          Données reçues à l’instant · {result.receivedAt}
        </Text>
      </View>

      {/* Description centrée */}
      <Text style={styles.description}>{result.description}</Text>

      {/* Bouton principal Fermer */}
      <BoutonPrincipal
        label="Fermer"
        variant="principal"
        fullWidth
        onPress={onClose}
        style={styles.closeCtaBtn}
      />
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    paddingTop: 14,
    paddingHorizontal: 20,
    gap: 12,
  },
  closeRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  closeBtn: {
    width: 36,
    height: 32,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  closeText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 26,
    lineHeight: 30,
    color: '#64748b',
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 23,
    lineHeight: 31,
    color: '#0a2463',
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  measureBox: {
    width: '100%',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  measureValue: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 32,
    lineHeight: 40,
    color: '#0a2463',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  measureValueCompact: {
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: 0.4,
  },
  measureTimestamp: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: '#64748b',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  description: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
    paddingHorizontal: 6,
    marginBottom: 8,
  },
  closeCtaBtn: {
    marginTop: 4,
  },
});
