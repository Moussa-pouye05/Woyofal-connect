import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import SymboleSvg from '../../assets/symbole.svg';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export const SPLASH_STEPS = [
  { id: 1, key: 'fond', label: 'Splash 1 · fond', nodeId: '374:13585' },
  { id: 2, key: 'symbole', label: 'Splash 2 · symbole', nodeId: '374:13656' },
  { id: 3, key: 'wordmark', label: 'Splash 3 · wordmark', nodeId: '374:13727' },
  { id: 4, key: 'slogan', label: 'Splash 4 · slogan', nodeId: '374:13798' },
];

// Exact per-step motion targets derived from Figma Splash 1..4 (390×844)
const STEP_KEYFRAMES = {
  1: {
    symboleOpacity: 0,
    symboleScale: 0.9,
    symboleRotate: 0,
    symboleTranslateY: -9.4,
    woyofalOpacity: 0,
    woyofalTranslateY: 2.3,
    connectOpacity: 0,
    connectTranslateY: 1.2,
  },
  2: {
    symboleOpacity: 1,
    symboleScale: 0.996,
    symboleRotate: 2.1,
    symboleTranslateY: -0.47,
    woyofalOpacity: 0,
    woyofalTranslateY: 5.15,
    connectOpacity: 0,
    connectTranslateY: 2.65,
  },
  3: {
    symboleOpacity: 1,
    symboleScale: 0.998,
    symboleRotate: 2.27,
    symboleTranslateY: -0.24,
    woyofalOpacity: 1,
    woyofalTranslateY: -0.14,
    connectOpacity: 1,
    connectTranslateY: -0.07,
  },
  4: {
    symboleOpacity: 1,
    symboleScale: 1,
    symboleRotate: 2.51,
    symboleTranslateY: 0,
    woyofalOpacity: 1,
    woyofalTranslateY: 0,
    connectOpacity: 1,
    connectTranslateY: 0,
  },
};

/**
 * WOYOFAL CONNECT — Splash Screen (React Native)
 * Séquence animée en 4 étapes fidèle aux maquettes Figma (390×844, fond #0047ab).
 */
export default function SplashScreen({
  step = 4,
  staticFrame = false,
  bottomInset = 0,
}) {
  const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
  const clampedStep = Math.min(Math.max(step, 1), 4);
  const initial = STEP_KEYFRAMES[clampedStep];

  const symboleOpacity = useRef(new Animated.Value(initial.symboleOpacity)).current;
  const symboleScale = useRef(new Animated.Value(initial.symboleScale)).current;
  const symboleRotate = useRef(new Animated.Value(initial.symboleRotate)).current;
  const symboleTranslateY = useRef(new Animated.Value(initial.symboleTranslateY)).current;

  const woyofalOpacity = useRef(new Animated.Value(initial.woyofalOpacity)).current;
  const woyofalTranslateY = useRef(new Animated.Value(initial.woyofalTranslateY)).current;

  const connectOpacity = useRef(new Animated.Value(initial.connectOpacity)).current;
  const connectTranslateY = useRef(new Animated.Value(initial.connectTranslateY)).current;

  const filetOpacity = useRef(new Animated.Value(clampedStep >= 4 ? 1 : 0)).current;
  const filetScaleX = useRef(new Animated.Value(clampedStep >= 4 ? 1 : 0.4)).current;

  const sloganOpacity = useRef(new Animated.Value(clampedStep >= 4 ? 1 : 0)).current;
  const sloganTranslateY = useRef(new Animated.Value(clampedStep >= 4 ? 0 : 6)).current;

  const mentionOpacity = useRef(new Animated.Value(clampedStep >= 4 ? 0.45 : 0)).current;

  useEffect(() => {
    const dur = (ms) => (staticFrame ? 0 : ms);
    const kf = STEP_KEYFRAMES[clampedStep];

    Animated.parallel([
      Animated.timing(symboleOpacity, {
        toValue: kf.symboleOpacity,
        duration: dur(480),
        easing: easeOut,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(symboleScale, {
        toValue: kf.symboleScale,
        duration: dur(520),
        easing: easeOut,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(symboleRotate, {
        toValue: kf.symboleRotate,
        duration: dur(500),
        easing: easeOut,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(symboleTranslateY, {
        toValue: kf.symboleTranslateY,
        duration: dur(500),
        easing: easeOut,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),

      Animated.timing(woyofalOpacity, {
        toValue: kf.woyofalOpacity,
        duration: dur(440),
        easing: easeOut,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(woyofalTranslateY, {
        toValue: kf.woyofalTranslateY,
        duration: dur(480),
        easing: easeOut,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(connectOpacity, {
        toValue: kf.connectOpacity,
        duration: dur(440),
        delay: staticFrame || clampedStep < 3 ? 0 : 60,
        easing: easeOut,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(connectTranslateY, {
        toValue: kf.connectTranslateY,
        duration: dur(480),
        delay: staticFrame || clampedStep < 3 ? 0 : 60,
        easing: easeOut,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),

      Animated.timing(filetOpacity, {
        toValue: clampedStep >= 4 ? 1 : 0,
        duration: dur(420),
        easing: easeOut,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(filetScaleX, {
        toValue: clampedStep >= 4 ? 1 : 0.4,
        duration: dur(480),
        easing: easeOut,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(sloganOpacity, {
        toValue: clampedStep >= 4 ? 1 : 0,
        duration: dur(440),
        delay: staticFrame || clampedStep < 4 ? 0 : 80,
        easing: easeOut,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(sloganTranslateY, {
        toValue: clampedStep >= 4 ? 0 : 6,
        duration: dur(460),
        delay: staticFrame || clampedStep < 4 ? 0 : 80,
        easing: easeOut,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(mentionOpacity, {
        toValue: clampedStep >= 4 ? 0.45 : 0,
        duration: dur(480),
        delay: staticFrame || clampedStep < 4 ? 0 : 100,
        easing: Easing.out(Easing.ease),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [
    clampedStep,
    staticFrame,
    symboleOpacity,
    symboleScale,
    symboleRotate,
    symboleTranslateY,
    woyofalOpacity,
    woyofalTranslateY,
    connectOpacity,
    connectTranslateY,
    filetOpacity,
    filetScaleX,
    sloganOpacity,
    sloganTranslateY,
    mentionOpacity,
  ]);

  const symboleRotateDeg = symboleRotate.interpolate({
    inputRange: [0, 3],
    outputRange: ['0deg', '3deg'],
  });

  return (
    <View style={styles.container} accessibilityLabel="Écran de démarrage Woyofal Connect">
      <View style={styles.centerStack}>
        {/* Symbole Figma (154.811 × 80.6436) */}
        <Animated.View
          style={[
            styles.symboleWrap,
            {
              opacity: symboleOpacity,
              transform: [
                { translateX: -3.3 },
                { translateY: symboleTranslateY },
                { rotate: symboleRotateDeg },
                { scale: symboleScale },
              ],
            },
          ]}
        >
          <SymboleSvg width={154.811} height={80.6436} />
        </Animated.View>

        {/* Wordmark */}
        <Animated.Text
          style={[
            styles.wordmarkPrimary,
            {
              opacity: woyofalOpacity,
              transform: [{ translateY: woyofalTranslateY }],
            },
          ]}
        >
          WOYOFAL
        </Animated.Text>

        <Animated.Text
          style={[
            styles.wordmarkSecondary,
            {
              opacity: connectOpacity,
              transform: [{ translateY: connectTranslateY }],
            },
          ]}
        >
          CONNECT
        </Animated.Text>

        {/* Filet dégradé (#ffb703 -> #3b6fd6, 80×2) */}
        <Animated.View
          style={[
            styles.filetWrap,
            {
              opacity: filetOpacity,
              transform: [{ scaleX: filetScaleX }],
            },
          ]}
        >
          <LinearGradient
            colors={['#ffb703', '#3b6fd6']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.filetGradient}
          />
        </Animated.View>

        {/* Slogan */}
        <Animated.Text
          style={[
            styles.slogan,
            {
              opacity: sloganOpacity,
              transform: [{ translateY: sloganTranslateY }],
            },
          ]}
        >
          Votre énergie, à distance.
        </Animated.Text>
      </View>

      {/* Mention bas d'écran (bottom: 37px) */}
      <Animated.Text
        style={[
          styles.mention,
          {
            bottom: 37 + bottomInset,
            opacity: mentionOpacity,
          },
        ]}
      >
        WOYOFAL MOBILE
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#0047ab',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  centerStack: {
    alignItems: 'center',
    marginBottom: 44,
  },
  symboleWrap: {
    width: 154.811,
    height: 80.6436,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmarkPrimary: {
    marginTop: 8.43,
    fontFamily: 'Inter_700Bold',
    fontWeight: '700',
    fontSize: 31,
    lineHeight: 37.94,
    color: '#ffffff',
    textAlign: 'center',
  },
  wordmarkSecondary: {
    marginTop: -6.95,
    fontFamily: 'Inter_400Regular',
    fontWeight: '400',
    fontSize: 27,
    lineHeight: 32.94,
    color: '#f39200',
    textAlign: 'center',
  },
  filetWrap: {
    marginTop: 27,
    width: 80,
    height: 2,
    overflow: 'hidden',
  },
  filetGradient: {
    width: 80,
    height: 2,
  },
  slogan: {
    marginTop: 18,
    width: 300,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#ffffff',
    textAlign: 'center',
  },
  mention: {
    position: 'absolute',
    width: 300,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 3,
    color: '#ffffff',
    textAlign: 'center',
  },
});
