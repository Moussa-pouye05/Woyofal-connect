import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { formatFcfa } from '../utils/formatters';

const logoWave = require('../../assets/payment-wave.png');
const logoOrangeMoney = require('../../assets/payment-orange-money.png');
const logoKodo = require('../../assets/payment-kodo.png');

const PAYMENT_METHODS = [
  {
    id: 'wave',
    label: 'Wave',
    logo: logoWave,
    logoStyle: { width: 44, height: 44, borderRadius: 10 },
  },
  {
    id: 'orange_money',
    label: 'Orange Money',
    logo: logoOrangeMoney,
    logoStyle: { width: 47, height: 32, borderRadius: 8 },
  },
  {
    id: 'kodo',
    label: 'Kodo',
    logo: logoKodo,
    logoStyle: { width: 48, height: 13 },
  },
];

/**
 * Bottom Sheet · Moyen de paiement (Figma 374:12573 — OPEN OVERLAY)
 * Glisse depuis le bas par-dessus l'écran de recharge assombri sans changer de page.
 */
export default function PaymentMethodBottomSheet({
  visible,
  amount,
  selectedMethod = 'wave',
  onSelectMethod,
  onConfirmPayment,
  onClose,
  bottomInset = 0,
}) {
  const [mounted, setMounted] = useState(visible);

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(380)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(sheetTranslateY, {
          toValue: 0,
          duration: 300,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
          useNativeDriver: false,
        }),
      ]).start();
    } else if (mounted) {
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 180,
          easing: Easing.in(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(sheetTranslateY, {
          toValue: 380,
          duration: 220,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: false,
        }),
      ]).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [visible, mounted, backdropOpacity, sheetTranslateY]);

  if (!mounted) return null;

  return (
    <View
      style={styles.overlayRoot}
      pointerEvents={visible ? 'auto' : 'none'}
      accessibilityViewIsModal
    >
      {/* Arrière-plan semi-transparent assombri : bloque tout clic derrière et ferme le modal sans changer de page */}
      <Animated.View
        style={[
          styles.backdrop,
          Platform.OS === 'web' ? { backdropFilter: 'blur(3px)' } : null,
          { opacity: backdropOpacity },
        ]}
      >
        <Pressable
          style={styles.backdropTap}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fermer le choix du moyen de paiement"
        />
      </Animated.View>

      {/* Feuille glissante depuis le bas (Figma 374:12573) */}
      <Animated.View
        onStartShouldSetResponder={() => true}
        style={[
          styles.sheet,
          {
            paddingBottom: Math.max(bottomInset + 16, 24),
            transform: [{ translateY: sheetTranslateY }],
          },
        ]}
      >
        {/* Poignée de fermeture */}
        <Pressable
          onPress={onClose}
          style={styles.handleHitArea}
          accessibilityRole="button"
          accessibilityLabel="Fermer"
        >
          <View style={styles.handleBar} />
        </Pressable>

        {/* En-tête : Moyen de paiement + bouton × */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Moyen de paiement</Text>
          <Pressable
            onPress={onClose}
            style={styles.closeBtn}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Fermer"
          >
            <Text style={styles.closeIcon}>×</Text>
          </Pressable>
        </View>

        {/* Liste des 3 moyens de paiement */}
        <View style={styles.methodsList}>
          {PAYMENT_METHODS.map((method) => {
            const isSelected = selectedMethod === method.id;
            return (
              <Pressable
                key={method.id}
                onPress={() => onSelectMethod?.(method.id)}
                style={({ pressed }) => [
                  styles.methodRow,
                  isSelected && styles.methodRowSelected,
                  pressed && styles.methodRowPressed,
                ]}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={method.label}
              >
                <View style={styles.logoSlot}>
                  <Image
                    source={method.logo}
                    style={method.logoStyle}
                    resizeMode="contain"
                  />
                </View>

                <Text style={styles.methodLabel}>{method.label}</Text>

                <View
                  style={[
                    styles.radioOuter,
                    isSelected && styles.radioOuterSelected,
                  ]}
                >
                  {isSelected && <View style={styles.radioInner} />}
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Bouton principal Payer X FCFA */}
        <Pressable
          onPress={() => onConfirmPayment?.(selectedMethod, amount)}
          style={({ pressed }) => [
            styles.payButton,
            pressed && styles.payButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Payer ${formatFcfa(amount)} FCFA`}
        >
          <Text style={styles.payButtonText}>
            Payer {formatFcfa(amount)} FCFA
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlayRoot: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 60,
    elevation: 60,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
    elevation: 1,
    backgroundColor: 'rgba(10, 36, 99, 0.56)',
  },
  backdropTap: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    position: 'relative',
    zIndex: 10,
    width: '100%',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 16,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 24,
  },
  handleHitArea: {
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 24,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#cbd5e1',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 26,
    color: '#0a2463',
  },
  closeBtn: {
    width: 44,
    height: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  closeIcon: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 26,
    lineHeight: 28,
    color: '#64748b',
  },
  methodsList: {
    gap: 12,
  },
  methodRow: {
    height: 64,
    width: '100%',
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  methodRowSelected: {
    borderWidth: 2,
    borderColor: '#0047ab',
  },
  methodRowPressed: {
    backgroundColor: '#f8fafc',
  },
  logoSlot: {
    width: 50,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  methodLabel: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 22,
    color: '#0a2463',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.75,
    borderColor: '#94a3b8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: '#0047ab',
    borderWidth: 2,
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: '#0047ab',
  },
  payButton: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    backgroundColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  payButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  payButtonText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    color: '#ffffff',
    fontVariant: ['tabular-nums'],
  },
});
