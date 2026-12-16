import React, { useLayoutEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

/**
 * Conteneur Bottom Sheet unifié (Android, iOS et Web)
 * - Sur mobile natif : utilise un <Modal transparent statusBarTranslucent> en flex: 1
 *   avec un fond sombre rgba(10, 36, 99, 0.56) qui recouvre tout l'écran (y compris la
 *   barre de navigation) et bloque 100 % des clics extérieurs.
 * - Tout clic en dehors de la feuille ferme le bottom sheet (si dismissible=true).
 * - Gère également le bouton Retour matériel/gestuel Android.
 * - Modes d'animation : 'slide' (240 ms) ou 'dissolve' (Fade / Dissolve 220 ms pour confirmations).
 * - Sur Web : reste contenu dans le cadre téléphone 390×844.
 */
export default function BottomSheetModal({
  visible,
  onClose,
  dismissible = true,
  animationMode = 'slide', // 'slide' | 'dissolve'
  backdropAccessibilityLabel = 'Fermer',
  sheetStyle,
  children,
}) {
  const translateY = useRef(new Animated.Value(320)).current;
  const sheetOpacity = useRef(new Animated.Value(1)).current;
  const sheetScale = useRef(new Animated.Value(1)).current;
  const wasVisibleRef = useRef(false);

  // Prépare l'état initial de l'animation avant la peinture (zéro scintillement)
  if (visible && !wasVisibleRef.current) {
    wasVisibleRef.current = true;
    if (animationMode === 'dissolve') {
      translateY.setValue(0);
      sheetOpacity.setValue(0);
      sheetScale.setValue(0.975);
    } else {
      translateY.setValue(320);
      sheetOpacity.setValue(1);
      sheetScale.setValue(1);
    }
  } else if (!visible && wasVisibleRef.current) {
    wasVisibleRef.current = false;
  }

  useLayoutEffect(() => {
    if (!visible) return undefined;
    const useNativeDriver = Platform.OS !== 'web';

    const anim =
      animationMode === 'dissolve'
        ? Animated.parallel([
            Animated.timing(sheetOpacity, {
              toValue: 1,
              duration: 220,
              easing: Easing.out(Easing.quad),
              useNativeDriver,
            }),
            Animated.timing(sheetScale, {
              toValue: 1,
              duration: 220,
              easing: Easing.out(Easing.cubic),
              useNativeDriver,
            }),
          ])
        : Animated.timing(translateY, {
            toValue: 0,
            duration: 240,
            easing: Easing.out(Easing.cubic),
            useNativeDriver,
          });

    anim.start();
    return () => anim.stop();
  }, [visible, animationMode, translateY, sheetOpacity, sheetScale]);

  if (!visible) return null;

  const handleBackdropPress = () => {
    if (!dismissible) return;
    onClose?.();
  };

  const content = (
    <View
      style={Platform.OS === 'web' ? styles.webOverlay : styles.nativeOverlay}
      accessibilityViewIsModal
    >
      {/* Zone arrière-plan au-dessus de la feuille : bloque tout clic derrière et ferme au clic */}
      <Pressable
        style={styles.backdropDismissArea}
        onPress={handleBackdropPress}
        accessibilityRole="button"
        accessibilityLabel={backdropAccessibilityLabel}
      />

      {/* Feuille du bas : aucune superposition avec la zone de fermeture */}
      <Animated.View
        renderToHardwareTextureAndroid
        style={[
          styles.sheetBase,
          sheetStyle,
          {
            opacity: sheetOpacity,
            transform: [{ translateY }, { scale: sheetScale }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );

  if (Platform.OS === 'web') {
    return content;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleBackdropPress}
    >
      {content}
    </Modal>
  );
}

const styles = StyleSheet.create({
  nativeOverlay: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(10, 36, 99, 0.56)',
  },
  webOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 80,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(10, 36, 99, 0.56)',
  },
  backdropDismissArea: {
    flex: 1,
    width: '100%',
  },
  sheetBase: {
    width: '100%',
    maxHeight: '90%',
    zIndex: 2,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 20,
  },
});
