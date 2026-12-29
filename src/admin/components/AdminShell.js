import React, { useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Defs, Path, Pattern, Rect } from 'react-native-svg';
import { ADMIN_COLORS, ADMIN_FONTS } from '../adminTheme';
import {
  ArrowLeftRightIcon,
  CloseIcon,
  GaugeIcon,
  LayoutGridIcon,
  LogOutIcon,
  SearchIcon,
} from './AdminIcons';

const LOGO_DARK = require('../../../assets/logo-dark.png');

const NAV_ITEMS = [
  {
    key: 'dashboard',
    path: '/admin/dashboard',
    label: 'Tableau de bord',
    Icon: LayoutGridIcon,
  },
  {
    key: 'transactions',
    path: '/admin/transactions',
    label: 'Transactions',
    Icon: ArrowLeftRightIcon,
  },
  {
    key: 'compteurs',
    path: '/admin/compteurs',
    label: 'Compteurs',
    Icon: GaugeIcon,
  },
];

function SidebarGeometricPattern() {
  return (
    <View style={styles.sidebarPattern} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 240 900" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <Pattern id="sidebarGrid" width="32" height="32" patternUnits="userSpaceOnUse">
            <Path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="rgba(255, 255, 255, 0.045)"
              strokeWidth="1"
            />
            <Circle cx="0" cy="0" r="1.2" fill="rgba(255, 183, 3, 0.14)" />
          </Pattern>
        </Defs>
        <Rect width="240" height="900" fill="url(#sidebarGrid)" />
        <Circle
          cx="220"
          cy="760"
          r="130"
          fill="none"
          stroke="rgba(255, 255, 255, 0.05)"
          strokeWidth="1.2"
        />
      </Svg>
    </View>
  );
}

export default function AdminShell({
  activePath,
  session,
  searchQuery,
  searchPlaceholder = 'Rechercher un compteur ou +221...',
  onSearchChange,
  onNavigate,
  onLogout,
  children,
}) {
  const { width } = useWindowDimensions();
  const isCompactDesktop = width < 920;
  const [searchFocused, setSearchFocused] = useState(false);

  const initials = session?.initials || 'MD';
  const displayName = session?.displayName || 'M. Diop';
  const profileLabel = `${displayName} · Administrateur`;

  return (
    <View style={styles.shellRoot}>
      {/* Sidebar gauche fixe (#0A2463, 236px) */}
      <View style={[styles.sidebar, isCompactDesktop && styles.sidebarCompact]}>
        <SidebarGeometricPattern />

        <View style={styles.sidebarTop}>
          <Pressable
            onPress={() => onNavigate('/admin/dashboard')}
            style={styles.sidebarBrand}
          >
            <View style={styles.brandTile}>
              <Image source={LOGO_DARK} style={styles.brandTileImg} resizeMode="contain" />
            </View>
            <View style={styles.brandTextGroup}>
              <Text style={styles.brandTitle} numberOfLines={1}>
                WoyofalConnect
              </Text>
              <Text style={styles.brandTag} numberOfLines={1}>
                ADMIN SENELEC
              </Text>
            </View>
          </Pressable>

          {/* Onglets essentiels espacés */}
          <View style={styles.navList}>
            {NAV_ITEMS.map(({ key, path, label, Icon }) => {
              const isActive = activePath === path;
              return (
                <Pressable
                  key={key}
                  onPress={() => onNavigate(path)}
                  style={({ hovered, pressed }) => [
                    styles.navItem,
                    isActive && styles.navItemActive,
                    !isActive && (hovered || pressed) && styles.navItemHover,
                  ]}
                >
                  <Icon
                    size={19}
                    color={isActive ? ADMIN_COLORS.white : 'rgba(255, 255, 255, 0.85)'}
                  />
                  <Text
                    style={[
                      styles.navItemLabel,
                      isActive && styles.navItemLabelActive,
                    ]}
                    numberOfLines={1}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Pied de sidebar */}
        <View style={styles.sidebarFooter}>
          <View style={styles.sidebarUserRow}>
            <View style={styles.sidebarAvatar}>
              <Text style={styles.sidebarAvatarText}>{initials}</Text>
            </View>
            <View style={styles.sidebarUserTextGroup}>
              <Text style={styles.sidebarUserName} numberOfLines={1}>
                {displayName}
              </Text>
              <Text style={styles.sidebarUserRole} numberOfLines={1}>
                Administrateur
              </Text>
            </View>
          </View>

          <Pressable
            onPress={onLogout}
            style={({ hovered, pressed }) => [
              styles.logoutBtn,
              (hovered || pressed) && styles.logoutBtnHover,
            ]}
          >
            <LogOutIcon size={15} color={ADMIN_COLORS.white} />
            <Text style={styles.logoutBtnText}>Déconnexion</Text>
          </Pressable>
        </View>
      </View>

      {/* Zone de travail principale */}
      <View style={styles.workspaceColumn}>
        {/* Topbar épurée : uniquement recherche + profil */}
        <View style={styles.topbar}>
          <View
            style={[
              styles.searchBar,
              searchFocused && styles.searchBarFocused,
            ]}
          >
            <SearchIcon
              size={16}
              color={searchFocused ? ADMIN_COLORS.royal : ADMIN_COLORS.textSecondary}
            />
            <TextInput
              value={searchQuery}
              onChangeText={onSearchChange}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder={searchPlaceholder}
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
            />
            {Boolean(searchQuery) && (
              <Pressable
                onPress={() => onSearchChange('')}
                style={styles.searchClearBtn}
                accessibilityLabel="Effacer la recherche"
              >
                <CloseIcon size={14} color={ADMIN_COLORS.textSecondary} />
              </Pressable>
            )}
          </View>

          <View style={styles.topbarProfile}>
            <View style={styles.topbarAvatar}>
              <Text style={styles.topbarAvatarText}>{initials}</Text>
            </View>
            <Text style={styles.topbarProfileLabel}>{profileLabel}</Text>
          </View>
        </View>

        {/* Contenu principal aéré */}
        <ScrollView
          style={styles.contentScroll}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.contentMaxWidth}>{children}</View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shellRoot: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: ADMIN_COLORS.workspaceBg,
    ...(Platform.OS === 'web'
      ? { height: '100vh', maxHeight: '100vh', overflow: 'hidden' }
      : null),
  },
  sidebar: {
    width: 220,
    backgroundColor: ADMIN_COLORS.navy,
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 14,
    position: 'relative',
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          height: '100%',
          flexShrink: 0,
        }
      : null),
  },
  sidebarCompact: {
    width: 204,
  },
  sidebarPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sidebarTop: {
    gap: 24,
    zIndex: 2,
  },
  sidebarBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 4,
  },
  brandTile: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: ADMIN_COLORS.amber,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
  },
  brandTileImg: {
    width: 22,
    height: 22,
  },
  brandTextGroup: {
    flex: 1,
    gap: 1,
  },
  brandTitle: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 14,
    lineHeight: 18,
    color: ADMIN_COLORS.white,
  },
  brandTag: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 10.5,
    lineHeight: 14,
    color: ADMIN_COLORS.softBlueBg,
    letterSpacing: 0.4,
  },
  navList: {
    gap: 6,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 40,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  navItemActive: {
    backgroundColor: ADMIN_COLORS.royal,
  },
  navItemHover: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  navItemLabel: {
    flex: 1,
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 13.5,
    color: 'rgba(255, 255, 255, 0.88)',
  },
  navItemLabelActive: {
    fontFamily: ADMIN_FONTS.bold,
    color: ADMIN_COLORS.white,
  },
  sidebarFooter: {
    zIndex: 2,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.16)',
    paddingTop: 18,
    paddingHorizontal: 4,
    gap: 14,
  },
  sidebarUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sidebarAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: ADMIN_COLORS.royal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarAvatarText: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 12,
    color: ADMIN_COLORS.white,
  },
  sidebarUserTextGroup: {
    flex: 1,
    gap: 1,
  },
  sidebarUserName: {
    fontFamily: ADMIN_FONTS.semiBold,
    fontSize: 13,
    color: ADMIN_COLORS.white,
  },
  sidebarUserRole: {
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 11.5,
    color: ADMIN_COLORS.softBlueBg,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.royal,
    backgroundColor: 'rgba(0, 71, 171, 0.14)',
  },
  logoutBtnHover: {
    backgroundColor: ADMIN_COLORS.royal,
  },
  logoutBtnText: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 13,
    color: ADMIN_COLORS.white,
  },
  workspaceColumn: {
    flex: 1,
    minWidth: 0,
    backgroundColor: ADMIN_COLORS.workspaceBg,
  },
  topbar: {
    height: 56,
    backgroundColor: ADMIN_COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    zIndex: 30,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
    maxWidth: 380,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    backgroundColor: ADMIN_COLORS.workspaceBg,
    paddingHorizontal: 12,
  },
  searchBarFocused: {
    borderColor: ADMIN_COLORS.royal,
    backgroundColor: ADMIN_COLORS.surface,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0px 0px 0px 3px rgba(0, 71, 171, 0.1)' }
      : null),
  },
  searchInput: {
    flex: 1,
    fontFamily: ADMIN_FONTS.regular,
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : null),
  },
  searchClearBtn: {
    padding: 4,
  },
  topbarProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  topbarAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: ADMIN_COLORS.softBlueBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topbarAvatarText: {
    fontFamily: ADMIN_FONTS.bold,
    fontSize: 11.5,
    color: ADMIN_COLORS.royal,
  },
  topbarProfileLabel: {
    fontFamily: ADMIN_FONTS.medium,
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
  },
  contentScroll: {
    flex: 1,
  },
  contentContainer: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  contentMaxWidth: {
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
    gap: 16,
  },
});
