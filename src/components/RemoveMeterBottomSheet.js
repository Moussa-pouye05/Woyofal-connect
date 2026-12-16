import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import BottomSheetModal from './BottomSheetModal';
import BoutonPrincipal from './BoutonPrincipal';

const REMOVE_DELAY_MS = 1200;

/**
 * Feuille du bas (Open Overlay) · Retirer ce compteur (Figma 374:12865)
 * - Arrière-plan semi-transparent bloquant les clics derrière
 * - Chargement intégré sur le bouton de suppression (verrouille la fermeture pendant l'opération)
 */
export default function RemoveMeterBottomSheet({
  visible,
  meter,
  onClose,
  onConfirmRemove,
  bottomInset = 0,
}) {
  const [isRemoving, setIsRemoving] = useState(false);
  const removeTimerRef = useRef(null);

  useEffect(() => {
    if (!visible) {
      setIsRemoving(false);
      if (removeTimerRef.current) {
        clearTimeout(removeTimerRef.current);
        removeTimerRef.current = null;
      }
    }
  }, [visible]);

  useEffect(() => {
    return () => {
      if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
    };
  }, []);

  if (!visible || !meter) return null;

  const handleSafeClose = () => {
    if (isRemoving) return;
    onClose?.();
  };

  const handleConfirmRemove = () => {
    if (isRemoving || !meter) return;
    setIsRemoving(true);
    removeTimerRef.current = setTimeout(() => {
      setIsRemoving(false);
      onConfirmRemove?.(meter);
    }, REMOVE_DELAY_MS);
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={handleSafeClose}
      dismissible={!isRemoving}
      animationMode="dissolve"
      backdropAccessibilityLabel="Fermer la confirmation de suppression"
      sheetStyle={[
        styles.sheet,
        { paddingBottom: Math.max(bottomInset + 16, 24) },
      ]}
    >
      {/* Bouton fermer en haut à droite */}
      <View style={styles.closeRow}>
        <Pressable
          onPress={handleSafeClose}
          disabled={isRemoving}
          hitSlop={12}
          style={[styles.closeBtn, isRemoving && styles.disabledClose]}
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
      <BoutonPrincipal
        label="Oui, retirer de mon compte"
        loadingLabel="Suppression en cours…"
        variant="danger"
        fullWidth
        loading={isRemoving}
        onPress={handleConfirmRemove}
      />

      {/* Bouton Annuler */}
      <BoutonPrincipal
        label="Annuler"
        variant="secondaire"
        fullWidth
        disabled={isRemoving}
        onPress={handleSafeClose}
      />
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    paddingTop: 14,
    paddingHorizontal: 24,
    gap: 14,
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
  disabledClose: {
    opacity: 0.4,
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
});
