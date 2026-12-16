import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import NavHomeActive from '../../assets/nav-home.svg';
import NavHomeInactive from '../../assets/nav-home-inactive.svg';
import NavMeterOuter from '../../assets/nav-meter-outer.svg';
import NavMeterOuterActive from '../../assets/nav-meter-outer-active.svg';
import NavMeterNeedle from '../../assets/nav-meter-needle.svg';
import NavMeterNeedleActive from '../../assets/nav-meter-needle-active.svg';
import NavActivity from '../../assets/nav-activity.svg';
import NavActivityActive from '../../assets/nav-activity-active.svg';
import NavSettings from '../../assets/nav-settings.svg';
import NavSettingsActive from '../../assets/nav-settings-active.svg';

/**
 * Barre de navigation inférieure à 4 onglets (Figma 374:12456 / 374:12505)
 * Affichée uniquement sur les écrans d'accueil (jamais sur le parcours d'inscription).
 */
export default function BottomNavBar({
  activeTab = 'accueil',
  onSelectTab,
  bottomInset = 0,
}) {
  const isHomeActive = activeTab === 'accueil';
  const isMetersActive = activeTab === 'compteurs';
  const isActivityActive = activeTab === 'activite';
  const isSettingsActive = activeTab === 'parametres';

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(bottomInset, 10) }]}>
      <Pressable
        onPress={() => onSelectTab?.('accueil')}
        style={styles.tab}
        accessibilityRole="tab"
        accessibilityState={{ selected: isHomeActive }}
      >
        <View
          style={[
            styles.iconWrap,
            isHomeActive && styles.iconWrapActive,
          ]}
        >
          {isHomeActive ? (
            <NavHomeActive width={23.67} height={21.5} />
          ) : (
            <NavHomeInactive width={23.67} height={21.5} />
          )}
        </View>
        <Text
          style={[
            styles.label,
            isHomeActive && styles.labelActive,
          ]}
        >
          Accueil
        </Text>
      </Pressable>

      <Pressable
        onPress={() => onSelectTab?.('compteurs')}
        style={styles.tab}
        accessibilityRole="tab"
        accessibilityState={{ selected: isMetersActive }}
      >
        <View
          style={[
            styles.iconWrap,
            isMetersActive && styles.iconWrapActive,
          ]}
        >
          <View style={styles.meterIconBox}>
            {isMetersActive ? (
              <NavMeterOuterActive width={22} height={17} />
            ) : (
              <NavMeterOuter width={22} height={17} />
            )}
            <View style={styles.meterNeedleOverlay}>
              {isMetersActive ? (
                <NavMeterNeedleActive width={6.61} height={8.46} />
              ) : (
                <NavMeterNeedle width={6.61} height={8.46} />
              )}
            </View>
          </View>
        </View>
        <Text
          style={[
            styles.label,
            isMetersActive && styles.labelActive,
          ]}
        >
          Compteurs
        </Text>
      </Pressable>

      <Pressable
        onPress={() => onSelectTab?.('activite')}
        style={styles.tab}
        accessibilityRole="tab"
        accessibilityState={{ selected: isActivityActive }}
      >
        <View
          style={[
            styles.iconWrap,
            isActivityActive && styles.iconWrapActive,
          ]}
        >
          {isActivityActive ? (
            <NavActivityActive width={33.22} height={19.8} />
          ) : (
            <NavActivity width={33.22} height={19.8} />
          )}
        </View>
        <Text
          style={[
            styles.label,
            isActivityActive && styles.labelActive,
          ]}
        >
          Activité
        </Text>
      </Pressable>

      <Pressable
        onPress={() => onSelectTab?.('parametres')}
        style={styles.tab}
        accessibilityRole="tab"
        accessibilityState={{ selected: isSettingsActive }}
      >
        <View
          style={[
            styles.iconWrap,
            isSettingsActive && styles.iconWrapActive,
          ]}
        >
          {isSettingsActive ? (
            <NavSettingsActive width={22} height={22} />
          ) : (
            <NavSettings width={22} height={22} />
          )}
        </View>
        <Text
          style={[
            styles.label,
            isSettingsActive && styles.labelActive,
          ]}
        >
          Paramètres
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#e2e8f0',
    paddingTop: 10,
    paddingHorizontal: 8,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 6,
  },
  tab: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  iconWrap: {
    width: 40,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: '#dce8ff',
  },
  meterIconBox: {
    width: 22,
    height: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meterNeedleOverlay: {
    position: 'absolute',
    top: 4,
    left: 8,
  },
  label: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 13,
    color: '#64748b',
    textAlign: 'center',
  },
  labelActive: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    color: '#0047ab',
  },
});
