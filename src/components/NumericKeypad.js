import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import IconBackspace from '../../assets/icon-backspace.svg';

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

/**
 * Clavier numérique compact WoyofalConnect
 * Touches confortables (hauteur 52 px >= 48 px), padding interne réduit et espacement 8 px.
 */
export default function NumericKeypad({
  onDigit,
  onBackspace,
  leftActionLabel,
  onLeftAction,
}) {
  return (
    <View style={styles.keypad}>
      {ROWS.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((digit) => (
            <Pressable
              key={digit}
              onPress={() => onDigit(digit)}
              style={({ pressed }) => [
                styles.key,
                pressed && styles.keyPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Chiffre ${digit}`}
            >
              <Text style={styles.keyText}>{digit}</Text>
            </Pressable>
          ))}
        </View>
      ))}

      <View style={styles.row}>
        {leftActionLabel ? (
          <Pressable
            onPress={onLeftAction}
            style={({ pressed }) => [
              styles.emptySlot,
              styles.leftActionSlot,
              pressed && styles.keyPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={leftActionLabel}
          >
            <Text style={styles.leftActionText}>{leftActionLabel}</Text>
          </Pressable>
        ) : (
          <View style={styles.emptySlot} accessibilityElementsHidden />
        )}

        <Pressable
          onPress={() => onDigit('0')}
          style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
          accessibilityRole="button"
          accessibilityLabel="Chiffre 0"
        >
          <Text style={styles.keyText}>0</Text>
        </Pressable>

        <Pressable
          onPress={onBackspace}
          style={({ pressed }) => [
            styles.backspaceWrap,
            pressed && styles.backspacePressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Effacer"
        >
          <IconBackspace width={78} height={52} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  keypad: {
    width: '100%',
    maxWidth: 328,
    gap: 8,
    alignSelf: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  key: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d9e2ef',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyPressed: {
    backgroundColor: '#e8f0fe',
    borderColor: '#0047ab',
  },
  keyText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 26,
    color: '#0a2463',
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  emptySlot: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#d9e2ef',
  },
  leftActionSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  leftActionText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    color: '#3b506a',
    textAlign: 'center',
  },
  backspaceWrap: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#f2f4f7',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backspacePressed: {
    opacity: 0.72,
  },
});
