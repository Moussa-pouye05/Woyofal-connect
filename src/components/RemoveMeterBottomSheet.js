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
 * Feuille du bas (Open Overlay) · Retirer ce compteur (Figma 374:12865)
 * - Arrière-plan semi-transparent bloquant les clics derrière
 * - Clic sur l'arrière-plan, « × » ou « Annuler » referme l'overlay sans changer de page
 */
export default function RemoveMeterBottomSheet({
  visible,
  meter,
  onClose,
  onConfirmRemove,
  bottomInset = 0,
}) {
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 1 : 0,
      duration: visible ? 260 : 190,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [visible, slideAnim]);

  if (!visible || !meter) return null;

  const backdropOpacity = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [440, 0],
  });

  return (
    <View style={styles.overlayRoot} pointerEvents="box-none">
      <Animated.View
        style={[styles.backdrop, { opacity: backdropOpacity }]}
        pointerEvents="auto"
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fermer la confirmation de suppression"
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          {
            paddingBottom: Math.max(bottomInset + 16, 24),
            transform: [{ translateY }],
          },
        ]}
      >
        {/* Bouton fermer en haut à droite */}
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

        {/* Symbole danger */}
        <View style={styles.symbolWrap}>
          <View style={styles.symbolCircle}>
            <Text style={styles.symbolIcon}>×</Text>
          </View>
        </View>

        <Text style={styles.title}>Retirer ce compteur</Text>
        <Text style={styles.subtitle}>
          Le compteur {meter.name} ({meter.formattedNumber}) sera retiré
          uniquement de votre compte.
        </Text>

        {/* Encart information historique */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Votre historique personnel reste conservé et les autres utilisateurs
            ne sont pas impactés.
          </Text>
        </View>

        {/* Bouton Danger */}
        <Pressable
          onPress={() => onConfirmRemove?.(meter)}
          style={({ pressed }) => [
            styles.dangerBtn,
            pressed && styles.btnPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Oui, retirer de mon compte"
        >
          <Text style={styles.dangerBtnText}>Oui, retirer de mon compte</Text>
        </Pressable>

        {/* Bouton Annuler */}
        <Pressable
          onPress={onClose}
          style={({ pressed }) => [
            styles.cancelBtn,
            pressed && styles.btnPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Annuler"
        >
          <Text style={styles.cancelBtnText}>Annuler</Text>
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
    backgroundColor: 'rgba(10, 36, 99, 0.56)',
  },
  sheet: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 14,
    paddingHorizontal: 24,
    gap: 14,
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
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 26,
    lineHeight: 30,
    color: '#64748b',
  },
  symbolWrap: {
    alignItems: 'center',
  },
  symbolCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fef2f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolIcon: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 34,
    lineHeight: 38,
    color: '#dc2626',
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 32,
    color: '#0a2463',
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
    textAlign: 'center',
  },
  infoBox: {
    width: '100%',
    backgroundColor: '#e8f0fe',
    borderRadius: 16,
    padding: 16,
  },
  infoText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#0a2463',
  },
  dangerBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: '#dc2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#ffffff',
  },
  cancelBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#0047ab',
  },
  btnPressed: {
    opacity: 0.88,
  },
});
