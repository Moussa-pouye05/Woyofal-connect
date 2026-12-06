import React, { useEffect, useRef } from 'react';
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
import IconSmartphoneExchange from '../../assets/icon-smartphone-exchange.svg';
import IconElectricMeter from '../../assets/icon-electric-meter.svg';
import IconNotificationBell from '../../assets/icon-notification-bell.svg';

const logoDark = require('../../assets/logo-dark.png');
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

const BENEFITS = [
  {
    id: 'recharge',
    Icon: IconSmartphoneExchange,
    line1: 'Recharge à distance via',
    line2: 'Wave et Orange Money',
  },
  {
    id: 'compteurs',
    Icon: IconElectricMeter,
    line1: 'Gestion simple de plusieurs',
    line2: 'compteurs',
  },
  {
    id: 'alertes',
    Icon: IconNotificationBell,
    line1: 'Suivi du solde et alertes en',
    line2: 'temps réel',
  },
];

/**
 * Écran Présentation (Figma node 374:13420 — 390×844)
 * Strictement contenu dans l'écran visible, sans scroll.
 */
export default function PresentationScreen({
  onCreateAccount,
  topInset = 0,
  bottomInset = 0,
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 460,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(topInset, 24),
          paddingBottom: Math.max(bottomInset, 24),
        },
      ]}
    >
      <Animated.View
        style={[
          styles.contentWrap,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <View style={styles.brandBlock}>
          <Image
            source={logoDark}
            style={styles.logoImage}
            resizeMode="contain"
            accessibilityLabel="Logo WoyofalConnect"
          />
          <Text style={styles.brandName}>WoyofalConnect</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {'L’électricité prépayée,\nsimple et à distance'}
          </Text>

          <View style={styles.benefitsList}>
            {BENEFITS.map(({ id, Icon, line1, line2 }) => (
              <View key={id} style={styles.benefitRow}>
                <View style={styles.iconBadge}>
                  <Icon width={20} height={20} />
                </View>
                <Text style={styles.benefitText}>
                  {line1}
                  {'\n'}
                  {line2}
                </Text>
              </View>
            ))}
          </View>

          <Pressable
            onPress={onCreateAccount}
            style={({ pressed }) => [
              styles.ctaButton,
              pressed && styles.ctaButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Créer un compte"
          >
            <Text style={styles.ctaButtonText}>Créer un compte</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f7fa',
    paddingHorizontal: 16,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  contentWrap: {
    width: '100%',
    alignItems: 'center',
  },
  brandBlock: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoImage: {
    width: 113.5,
    height: 59.5,
  },
  brandName: {
    marginTop: 24,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 26,
    color: '#0a2463',
    textAlign: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 34,
    color: '#0a2463',
  },
  benefitsList: {
    marginTop: 16,
    gap: 16,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 48,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  benefitText: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
  },
  ctaButton: {
    marginTop: 32,
    height: 48,
    width: '100%',
    borderRadius: 12,
    backgroundColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  ctaButtonText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    color: '#ffffff',
    textAlign: 'center',
  },
});
