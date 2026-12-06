import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

/**
 * Feuille du bas (Open Overlay) · Résultat d'un code compteur (Figma 374:13401)
 * - S'ouvre par-dessus « Infos du compteur » légèrement assombri, sans changement de page
 * - Fermeture au clic sur « Fermer », sur « × » ou sur l'arrière-plan assombri
 */
export default function MeterInfoResultBottomSheet({
  visible,
  meter,
  result,
  onClose,
  bottomInset = 0,
}) {
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 1 : 0,
      duration: visible ? 250 : 180,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [visible, slideAnim]);

  if (!visible || !result || !meter) return null;

  const backdropOpacity = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [420, 0],
  });

  const isLongValue = String(result.value || '').length > 16;

  return (
    <View style={styles.overlayRoot} pointerEvents="box-none">
      {/* Arrière-plan semi-transparent bloquant */}
      <Animated.View
        style={[styles.backdrop, { opacity: backdropOpacity }]}
        pointerEvents="auto"
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fermer le résultat"
        />
      </Animated.View>

      {/* Bottom Sheet blanc */}
      <Animated.View
        style={[
          styles.sheet,
          {
            paddingBottom: Math.max(bottomInset + 20, 28),
            transform: [{ translateY }],
          },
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

        {/* Encadré de mesure (#F8FAFC, bordure #E2E8F0, rayon 16) */}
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
        <Pressable
          onPress={onClose}
          style={({ pressed }) => [styles.closeCtaBtn, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Fermer"
        >
          <Text style={styles.closeCtaText}>Fermer</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlayRoot: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 60,
    elevation: 20,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 36, 99, 0.52)',
  },
  sheet: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 14,
    paddingHorizontal: 20,
    gap: 12,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 16,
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
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  closeCtaText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    color: '#ffffff',
  },
  pressed: {
    opacity: 0.9,
  },
});
