import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

/**
 * Variantes issues du composant Figma « Bouton » (UI KIT — node 649:6213)
 */
const VARIANT_CONFIG = {
  // Property 1=default (649:6207)
  principal: {
    height: 50,
    container: {
      backgroundColor: '#0047AB',
      borderWidth: 0,
      borderColor: 'transparent',
      opacity: 1,
    },
    text: { color: '#FFFFFF' },
  },
  // Property 1=btn_desactive (649:6214)
  desactive: {
    height: 50,
    container: {
      backgroundColor: '#0047AB',
      borderWidth: 0,
      borderColor: 'transparent',
      opacity: 0.34,
    },
    text: { color: '#FFFFFF' },
  },
  // Property 1=btn_recharge (660:6384)
  accent: {
    height: 50,
    container: {
      backgroundColor: '#FFB703',
      borderWidth: 0,
      borderColor: 'transparent',
      opacity: 1,
    },
    text: { color: '#0A2463' },
  },
  // Property 1=supprimer (662:6524)
  danger: {
    height: 50,
    container: {
      backgroundColor: '#DC2626',
      borderWidth: 0,
      borderColor: 'transparent',
      opacity: 1,
    },
    text: { color: '#FFFFFF' },
  },
  // Property 1=urgence (662:6536)
  secondaire: {
    height: 50,
    container: {
      backgroundColor: '#FFFFFF',
      borderWidth: 2,
      borderColor: '#0047AB',
      opacity: 1,
    },
    text: { color: '#0047AB' },
  },
  // Property 1=filtre_filtre_active (662:6532)
  filtreActive: {
    height: 36,
    container: {
      backgroundColor: '#0047AB',
      borderWidth: 0,
      borderColor: 'transparent',
      opacity: 1,
    },
    text: { color: '#FFFFFF', fontSize: 14, lineHeight: 18 },
  },
  // Property 1=btn_filtre_desactive (662:6534)
  filtreDesactive: {
    height: 36,
    container: {
      backgroundColor: '#E3E8EF',
      borderWidth: 0,
      borderColor: 'transparent',
      opacity: 1,
    },
    text: { color: '#0047AB', fontSize: 14, lineHeight: 18 },
  },
  // Property 1=btn_prix-active (741:14922)
  prixActive: {
    height: 50,
    container: {
      backgroundColor: '#0047AB',
      borderWidth: 0,
      borderColor: 'transparent',
      opacity: 1,
    },
    text: { color: '#FFFFFF' },
  },
  // Prix inactif (741:14924)
  prixDesactive: {
    height: 50,
    container: {
      backgroundColor: '#E3E8EF',
      borderWidth: 0,
      borderColor: 'transparent',
      opacity: 1,
    },
    text: { color: '#0047AB' },
  },
  // Property 1=suffisant (662:6526)
  suffisant: {
    height: 33,
    container: {
      backgroundColor: '#E7F6EC',
      borderWidth: 0,
      borderColor: 'transparent',
      opacity: 1,
    },
    text: { color: '#16A34A' },
  },
  // Property 1=faible (662:6528)
  faible: {
    height: 33,
    container: {
      backgroundColor: '#DC2626',
      borderWidth: 0,
      borderColor: 'transparent',
      opacity: 1,
    },
    text: { color: '#FFFFFF' },
  },
  // Property 1=insuffisant (662:6530)
  insuffisant: {
    height: 33,
    container: {
      backgroundColor: '#B45309',
      borderWidth: 0,
      borderColor: 'transparent',
      opacity: 1,
    },
    text: { color: '#FFFFFF' },
  },
};

const BADGE_VARIANTS = new Set(['suffisant', 'faible', 'insuffisant']);
const FILTER_VARIANTS = new Set(['filtreActive', 'filtreDesactive']);

/**
 * Composant de référence « Bouton » (Figma UI KIT — node 649:6213)
 * - Rayon de bordure : 30 px (pilule, non surchargeable)
 * - Padding standard : 30 px gauche/droite, 10 px haut/bas (compact=true pour rangées serrées à 3 éléments)
 * - Hauteurs : 50 px (CTA & prix), 42 px (filtres), 33 px (badges statut)
 * - Texte : Plus Jakarta Sans Bold 15 px
 */
export default function BoutonPrincipal({
  label,
  variant = 'principal',
  fullWidth = false,
  compact = false,
  disabled = false,
  loading = false,
  loadingLabel,
  icon = null,
  onPress,
  onLongPress,
  delayLongPress,
  hitSlop,
  accessibilityLabel,
  accessibilityState,
  style,
}) {
  const isBadge = BADGE_VARIANTS.has(variant);
  const isFilter = FILTER_VARIANTS.has(variant);
  const isDisabled = !isBadge && (disabled || variant === 'desactive');
  const isInteractionBlocked = isDisabled || loading;
  const resolved = isDisabled
    ? VARIANT_CONFIG.desactive
    : VARIANT_CONFIG[variant] || VARIANT_CONFIG.principal;
  const displayLabel = loading && loadingLabel ? loadingLabel : label;

  const lockedShape = {
    height: resolved.height,
    paddingHorizontal: compact ? 14 : isBadge || isFilter ? 18 : 30,
    paddingVertical: isBadge || isFilter ? 6 : 10,
    borderRadius: 30,
  };

  if (isBadge && !onPress) {
    return (
      <View
        style={[
          styles.hugWidth,
          style,
          styles.lockedBase,
          lockedShape,
          resolved.container,
        ]}
      >
        {icon}
        <Text
          style={[styles.label, resolved.text]}
          numberOfLines={1}
          adjustsFontSizeToFit={Platform.OS !== 'web'}
          minimumFontScale={0.85}
        >
          {label}
        </Text>
      </View>
    );
  }

  return (
    <Pressable
      onPress={isInteractionBlocked ? undefined : onPress}
      onLongPress={isInteractionBlocked ? undefined : onLongPress}
      delayLongPress={delayLongPress}
      disabled={isInteractionBlocked}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || displayLabel}
      accessibilityState={{
        ...accessibilityState,
        disabled: isInteractionBlocked,
        busy: loading,
      }}
      style={({ pressed }) => [
        fullWidth ? styles.fillWidth : styles.hugWidth,
        style,
        styles.lockedBase,
        lockedShape,
        resolved.container,
        loading && styles.loadingState,
        !isInteractionBlocked && pressed && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={resolved.text.color} />
      ) : (
        icon
      )}
      <Text
        style={[styles.label, resolved.text]}
        numberOfLines={1}
        adjustsFontSizeToFit={Platform.OS !== 'web'}
        minimumFontScale={0.85}
      >
        {displayLabel}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hugWidth: {
    alignSelf: 'center',
  },
  fillWidth: {
    width: '100%',
  },
  lockedBase: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingState: {
    opacity: 0.85,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  label: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 19,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    fontVariant: ['tabular-nums'],
  },
});
