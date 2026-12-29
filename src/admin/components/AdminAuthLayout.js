import React, { useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Defs, Line, Pattern, Path, Rect } from 'react-native-svg';
import {
  ADMIN_CARD_SHADOW,
  ADMIN_COLORS,
  ADMIN_FONTS,
  TABULAR_NUMS_STYLE,
} from '../adminTheme';
import { CloseIcon, GlobeIcon, HelpCircleIcon, ShieldCheckIcon } from './AdminIcons';

const LOGO_DARK = require('../../../assets/logo-dark.png');

const DEFAULT_FEATURE_PILLS = [
  'Gestion des comptes clients',
  'Supervision en temps réel',
];

function BrandGeometricPattern() {
  return (
    <View style={styles.patternLayer} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 560 900" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <Pattern id="adminGrid" width="44" height="44" patternUnits="userSpaceOnUse">
            <Path
              d="M 44 0 L 0 0 0 44"
              fill="none"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeWidth="1"
            />
            <Circle cx="0" cy="0" r="1.5" fill="rgba(255, 183, 3, 0.14)" />
          </Pattern>
        </Defs>
        <Rect width="560" height="900" fill="url(#adminGrid)" />
        <Circle
          cx="470"
          cy="130"
          r="210"
          fill="none"
          stroke="rgba(255, 255, 255, 0.06)"
          strokeWidth="1.2"
        />
        <Circle
          cx="470"
          cy="130"
          r="140"
          fill="none"
          stroke="rgba(0, 71, 171, 0.35)"
          strokeWidth="1.2"
        />
        <Circle
          cx="70"
          cy="810"
          r="240"
          fill="none"
          stroke="rgba(255, 255, 255, 0.05)"
          strokeWidth="1.2"
        />
        <Line
          x1="0"
          y1="620"
          x2="560"
          y2="460"
          stroke="rgba(255, 183, 3, 0.08)"
          strokeWidth="1"
        />
      </Svg>
    </View>
  );
}

export default function AdminAuthLayout({
  children,
  featurePills = DEFAULT_FEATURE_PILLS,
  showLanguageSelector = false,
}) {
  const { width } = useWindowDimensions();
  const isDesktopSplit = width >= 960;
  const [supportModalOpen, setSupportModalOpen] = useState(false);

  return (
    <View style={styles.viewport}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          isDesktopSplit ? styles.splitRow : styles.splitColumn,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Panneau gauche Bleu Nuit SENELEC */}
        <View
          style={[
            styles.leftPanel,
            isDesktopSplit ? styles.leftPanelDesktop : styles.leftPanelStacked,
          ]}
        >
          <BrandGeometricPattern />

          {/* Header marque */}
          <View style={styles.brandHeader}>
            <View style={styles.brandLogoTile}>
              <Image source={LOGO_DARK} style={styles.brandLogoImg} resizeMode="contain" />
            </View>
            <View style={styles.brandTitleGroup}>
              <Text style={styles.brandName}>WoyofalConnect</Text>
              <Text style={styles.brandSubline}>ESPACE ADMINISTRATEUR • SENELEC</Text>
            </View>
          </View>

          {/* Bloc éditorial central */}
          <View style={styles.heroBlock}>
            <View style={styles.amberAccentBar} />
            <Text style={styles.heroTitle}>
              {'Supervision & Gestion des\nCompteurs Woyofal'}
            </Text>
            <Text style={styles.heroSubtitle}>
              Pilotez les recharges, le mode secours et le support client en temps réel au Sénégal.
            </Text>
          </View>

          {/* Pastilles fonctionnalités */}
          <View style={styles.pillsContainer}>
            {featurePills.map((label) => (
              <View key={label} style={styles.featurePill}>
                <View style={styles.featureDot} />
                <Text style={styles.featurePillText}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Espace droit formulaire */}
        <View style={styles.rightPanel}>
          <View style={styles.rightTopBar}>
            {showLanguageSelector && (
              <View style={styles.languagePill}>
                <GlobeIcon size={14} color={ADMIN_COLORS.textSecondary} />
                <Text style={styles.languagePillText}>Français (FR)</Text>
              </View>
            )}
            <Pressable
              onPress={() => setSupportModalOpen(true)}
              style={({ hovered, pressed }) => [
                styles.supportLinkBtn,
                (hovered || pressed) && styles.supportLinkBtnHover,
              ]}
            >
              <HelpCircleIcon size={15} color={ADMIN_COLORS.royal} />
              <Text style={styles.supportLinkText}>Aide & Support</Text>
            </Pressable>
          </View>

          <View style={styles.cardStage}>{children}</View>

          <View style={styles.rightFooter}>
            <Text style={styles.footerText}>
              © 2026 SENELEC • WoyofalConnect Admin v1.0.0 • Tous droits réservés
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Modale Aide & Support DSI SENELEC */}
      <Modal
        visible={supportModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSupportModalOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSupportModalOpen(false)}
        >
          <Pressable style={styles.supportModalCard} onPress={() => {}}>
            <View style={styles.supportModalHeader}>
              <View style={styles.supportModalTitleRow}>
                <View style={styles.supportIconBox}>
                  <ShieldCheckIcon size={18} color={ADMIN_COLORS.royal} />
                </View>
                <Text style={styles.supportModalTitle}>Aide & Support DSI SENELEC</Text>
              </View>
              <Pressable
                onPress={() => setSupportModalOpen(false)}
                style={styles.modalCloseBtn}
                accessibilityLabel="Fermer"
              >
                <CloseIcon size={18} color={ADMIN_COLORS.textSecondary} />
              </Pressable>
            </View>

            <Text style={styles.supportModalBody}>
              En cas de difficulté d&apos;accès au portail administrateur ou de perte de votre code
              2FA, contactez l&apos;assistance interne de la Direction des Systèmes d&apos;Information.
            </Text>

            <View style={styles.supportContactBox}>
              <View style={styles.supportContactRow}>
                <Text style={styles.supportContactLabel}>Ligne interne DSI</Text>
                <Text style={[styles.supportContactValue, TABULAR_NUMS_STYLE]}>
                  +221 33 839 30 30
                </Text>
              </View>
              <View style={styles.supportDivider} />
              <View style={styles.supportContactRow}>
                <Text style={styles.supportContactLabel}>Messagerie support</Text>
                <Text style={styles.supportContactValue}>support-dsi@senelec.sn</Text>
              </View>
              <View style={styles.supportDivider} />
              <View style={styles.supportContactRow}>
                <Text style={styles.supportContactLabel}>Permanence</Text>
                <Text style={styles.supportContactValue}>24h/24 • 7j/7 (Centre National)</Text>
              </View>
            </View>

            <Pressable
              onPress={() => setSupportModalOpen(false)}
              style={({ hovered, pressed }) => [
                styles.modalPrimaryBtn,
                (hovered || pressed) && { backgroundColor: ADMIN_COLORS.royalHover },
              ]}
            >
              <Text style={styles.modalPrimaryBtnText}>Compris</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.workspaceBg,
    ...(Platform.OS === 'web' ? { height: '100vh', overflow: 'hidden' } : null),
  },
  scrollContainer: {
    flexGrow: 1,
    ...(Platform.OS === 'web' ? { minHeight: '100vh' } : null),
  },
  splitRow: {
    flexDirection: 'row',
  },
  splitColumn: {
    flexDirection: 'column',
  },
  leftPanel: {
    backgroundColor: ADMIN_COLORS.navy,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'space-between',
    paddingHorizontal: 44,
    paddingVertical: 44,
  },
  leftPanelDesktop: {
    width: '38.75%',
    minWidth: 420,
    maxWidth: 560,
  },
  leftPanelStacked: {
    width: '100%',
    gap: 28,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  patternLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    zIndex: 2,
  },
  brandLogoTile: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: ADMIN_COLORS.amber,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  brandLogoImg: {
    width: 32,
    height: 32,
  },
  brandTitleGroup: {
    gap: 2,
  },
  brandName: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 18,
    lineHeight: 22,
    color: ADMIN_COLORS.white,
    letterSpacing: -0.2,
  },
  brandSubline: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 11.5,
    lineHeight: 16,
    color: ADMIN_COLORS.softBlueBg,
    letterSpacing: 0.4,
  },
  heroBlock: {
    zIndex: 2,
    gap: 14,
    maxWidth: 420,
  },
  amberAccentBar: {
    width: 48,
    height: 4,
    borderRadius: 2,
    backgroundColor: ADMIN_COLORS.amber,
  },
  heroTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 26,
    lineHeight: 34,
    color: ADMIN_COLORS.white,
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 14,
    lineHeight: 22,
    color: ADMIN_COLORS.softBlueBg,
    opacity: 0.92,
  },
  pillsContainer: {
    zIndex: 2,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: ADMIN_COLORS.royal,
    paddingHorizontal: 14,
    height: 34,
    borderRadius: 999,
  },
  featureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: ADMIN_COLORS.amber,
  },
  featurePillText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    lineHeight: 16,
    color: ADMIN_COLORS.white,
  },
  rightPanel: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.workspaceBg,
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingVertical: 24,
  },
  rightTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
  },
  languagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: ADMIN_COLORS.surface,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    height: 34,
  },
  languagePillText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12.5,
    color: ADMIN_COLORS.textPrimary,
  },
  supportLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 8,
  },
  supportLinkBtnHover: {
    backgroundColor: ADMIN_COLORS.softBlueBg,
  },
  supportLinkText: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 13,
    color: ADMIN_COLORS.royal,
  },
  cardStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  rightFooter: {
    alignItems: 'center',
    paddingTop: 8,
  },
  footerText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12,
    color: ADMIN_COLORS.textSecondary,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 36, 99, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  supportModalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: ADMIN_COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    padding: 24,
    gap: 16,
    ...ADMIN_CARD_SHADOW,
  },
  supportModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  supportModalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  supportIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: ADMIN_COLORS.softBlueBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportModalTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 16,
    color: ADMIN_COLORS.textPrimary,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportModalBody: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: ADMIN_COLORS.textSecondary,
  },
  supportContactBox: {
    backgroundColor: ADMIN_COLORS.workspaceBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    padding: 14,
    gap: 10,
  },
  supportContactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  supportContactLabel: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 12.5,
    color: ADMIN_COLORS.textSecondary,
  },
  supportContactValue: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
  },
  supportDivider: {
    height: 1,
    backgroundColor: ADMIN_COLORS.border,
  },
  modalPrimaryBtn: {
    height: 44,
    borderRadius: 999,
    backgroundColor: ADMIN_COLORS.royal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPrimaryBtnText: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 14,
    color: ADMIN_COLORS.white,
  },
});
