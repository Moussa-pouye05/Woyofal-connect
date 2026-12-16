import React, { useLayoutEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

/**
 * Transitions animées inspirées des prototypes Figma (Move In, Move Out, Fade / Dissolve)
 * - 'tab_next'  : glissement latéral fluide vers la droite (changement d'onglet →)
 * - 'tab_prev'  : glissement latéral fluide vers la gauche (changement d'onglet ←)
 * - 'move_in'   : entrée latérale depuis la droite (page secondaire / détail compteur)
 * - 'move_out'  : retour latéral dans le sens inverse (retour page précédente)
 * - 'dissolve'  : apparition douce Fade / Dissolve (confirmations, notifications, succès)
 * - 'none'      : instantané (montage initial)
 *
 * Optimisations Android / Web :
 * - Initialisation synchrone avant peinture (aucun scintillement d'image)
 * - Durées rapides et naturelles entre 220 ms et 260 ms
 * - useNativeDriver activé sur mobile + accélération matérielle Android
 */
export default function ScreenTransitionView({
  routeKey,
  transition = 'none',
  backgroundColor = '#f5f7fa',
  children,
}) {
  const { width } = useWindowDimensions();
  const opacity = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const lastRouteKeyRef = useRef(routeKey);
  const activeAnimRef = useRef(null);

  const clampedWidth = Math.min(Math.max(width || 390, 320), 460);
  const pushDistance = Math.round(clampedWidth * 0.24); // ~94 px sur 390 px
  const tabDistance = Math.round(clampedWidth * 0.13); // ~50 px sur 390 px

  // Prépare la position de départ de façon synchrone avant la peinture pour éviter tout flash
  if (lastRouteKeyRef.current !== routeKey) {
    lastRouteKeyRef.current = routeKey;
    if (activeAnimRef.current) {
      activeAnimRef.current.stop();
      activeAnimRef.current = null;
    }

    if (transition === 'none') {
      opacity.setValue(1);
      translateX.setValue(0);
      scale.setValue(1);
    } else if (transition === 'dissolve') {
      opacity.setValue(0);
      translateX.setValue(0);
      scale.setValue(0.985);
    } else if (transition === 'tab_next') {
      opacity.setValue(0.84);
      translateX.setValue(tabDistance);
      scale.setValue(1);
    } else if (transition === 'tab_prev') {
      opacity.setValue(0.84);
      translateX.setValue(-tabDistance);
      scale.setValue(1);
    } else if (transition === 'move_out') {
      opacity.setValue(0.88);
      translateX.setValue(-pushDistance);
      scale.setValue(1);
    } else {
      // 'move_in'
      opacity.setValue(0.88);
      translateX.setValue(pushDistance);
      scale.setValue(1);
    }
  }

  useLayoutEffect(() => {
    if (transition === 'none') return undefined;

    const useNativeDriver = Platform.OS !== 'web';
    let anim;

    if (transition === 'dissolve') {
      anim = Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 230,
          easing: Easing.out(Easing.quad),
          useNativeDriver,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 230,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
      ]);
    } else if (transition === 'tab_next' || transition === 'tab_prev') {
      anim = Animated.parallel([
        Animated.timing(translateX, {
          toValue: 0,
          duration: 220,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 190,
          easing: Easing.out(Easing.quad),
          useNativeDriver,
        }),
      ]);
    } else {
      const duration = transition === 'move_out' ? 240 : 255;
      anim = Animated.parallel([
        Animated.timing(translateX, {
          toValue: 0,
          duration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          easing: Easing.out(Easing.quad),
          useNativeDriver,
        }),
      ]);
    }

    activeAnimRef.current = anim;
    anim.start(() => {
      if (activeAnimRef.current === anim) {
        activeAnimRef.current = null;
      }
    });

    return () => {
      anim.stop();
    };
  }, [routeKey]);

  return (
    <View style={[styles.backdrop, { backgroundColor }]}>
      <Animated.View
        renderToHardwareTextureAndroid
        style={[
          styles.container,
          {
            opacity,
            transform: [{ translateX }, { scale }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
