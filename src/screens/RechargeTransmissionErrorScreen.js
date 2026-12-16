import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import BoutonPrincipal from '../components/BoutonPrincipal';
import { formatFcfa } from '../utils/formatters';

function CopyIcon({ color = '#0047AB' }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Rect
        x={9}
        y={9}
        width={11}
        height={11}
        rx={2.2}
        stroke={color}
        strokeWidth={2}
      />
      <Path
        d="M5 15H4C2.9 15 2 14.1 2 13V4C2 2.9 2.9 2 4 2H13C14.1 2 15 2.9 15 4V5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function ShareIcon({ color = '#0047AB' }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Circle cx={18} cy={5} r={3} stroke={color} strokeWidth={2} />
      <Circle cx={6} cy={12} r={3} stroke={color} strokeWidth={2} />
      <Circle cx={18} cy={19} r={3} stroke={color} strokeWidth={2} />
      <Path
        d="M8.6 13.5L15.4 17.5M15.4 6.5L8.6 10.5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function formatTwentyDigitToken(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 20) {
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  }
  return raw || '4821 9034 1176 5520 8419';
}

/**
 * Écran Recharge · Transmission indisponible (Figma 374:12615 — 390×844)
 * - Affiche le code Woyofal à 20 chiffres
 * - Boutons Copier + icône Partager
 * - Bouton « Réessayer » pour relancer la transmission + « Retour à l'accueil »
 */
export default function RechargeTransmissionErrorScreen({
  receipt,
  onRetry,
  onBackHome,
  topInset = 0,
  bottomInset = 0,
}) {
  const [copied, setCopied] = useState(false);
  const [sharedFeedback, setSharedFeedback] = useState(false);

  const data = receipt || {
    amount: 5000,
    meterName: 'Maison',
    meterFormattedNumber: '0000 0000 000',
    methodLabel: 'Wave',
    referenceId: 'TC-455888',
    manualToken: '4821 9034 1176 5520 8419',
  };

  const formattedToken = formatTwentyDigitToken(data.manualToken);

  const handleCopyCode = async () => {
    try {
      if (
        Platform.OS === 'web' &&
        typeof navigator !== 'undefined' &&
        navigator.clipboard
      ) {
        await navigator.clipboard.writeText(formattedToken);
      }
    } catch {
      // Fallback silencieux
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  const handleShareCode = async () => {
    const shareMessage = `WoyofalConnect · Code de recharge (20 chiffres) pour ${data.meterName} (N° ${data.meterFormattedNumber}) : ${formattedToken} — Montant : ${formatFcfa(data.amount)} FCFA (Réf. ${data.referenceId}).`;

    try {
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
          await navigator.share({
            title: 'Code Woyofal (20 chiffres)',
            text: shareMessage,
          });
        } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(shareMessage);
        }
      } else {
        await Share.share({
          title: 'Code Woyofal (20 chiffres)',
          message: shareMessage,
        });
      }
      setSharedFeedback(true);
      setTimeout(() => setSharedFeedback(false), 2400);
    } catch {
      // Annulation utilisateur
    }
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(topInset + 20, 44),
          paddingBottom: Math.max(bottomInset + 18, 24),
        },
      ]}
    >
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Pastille d'alerte ambre */}
        <View style={styles.alertCircle}>
          <Text style={styles.alertBang}>!</Text>
        </View>

        <Text style={styles.title}>Transmission indisponible</Text>
        <Text style={styles.subtitle}>
          {'Chargement automatique indisponible.\nRéessayez ou saisissez le code à 20 chiffres sur votre compteur.'}
        </Text>

        {/* Carte détails + code 20 chiffres */}
        <View style={styles.detailsCard}>
          <View style={styles.warningBanner}>
            <Text style={styles.warningBannerText}>
              Crédit non transmis automatiquement
            </Text>
          </View>

          {/* Boîte code Woyofal à 20 chiffres + actions Copier & Partager */}
          <View style={styles.tokenBox}>
            <View style={styles.tokenHeaderRow}>
              <Text style={styles.tokenLabel}>Code Woyofal (20 chiffres)</Text>
              <View style={styles.tokenIconActions}>
                <Pressable
                  onPress={handleCopyCode}
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.iconActionBtn,
                    pressed && styles.iconActionBtnPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Copier le code à 20 chiffres"
                >
                  <CopyIcon color={copied ? '#15803d' : '#0047AB'} />
                </Pressable>
                <Pressable
                  onPress={handleShareCode}
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.iconActionBtn,
                    pressed && styles.iconActionBtnPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Partager le code à 20 chiffres"
                >
                  <ShareIcon color={sharedFeedback ? '#15803d' : '#0047AB'} />
                </Pressable>
              </View>
            </View>

            <Text style={styles.tokenCode} selectable>
              {formattedToken}
            </Text>

            {(copied || sharedFeedback) && (
              <Text style={styles.feedbackText}>
                {copied ? 'Code copié dans le presse-papiers ✓' : 'Code prêt au partage ✓'}
              </Text>
            )}
          </View>

          <View style={styles.rowsBlock}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Compteur</Text>
              <View style={styles.detailValueCol}>
                <Text style={styles.detailValue}>{data.meterName}</Text>
                <Text style={[styles.detailValue, styles.tabular]}>
                  N° {data.meterFormattedNumber}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Montant</Text>
              <Text style={[styles.detailValueSingle, styles.tabular]}>
                {formatFcfa(data.amount)} FCFA · {data.methodLabel}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Référence</Text>
              <Text style={[styles.detailValueSingle, styles.tabular]}>
                {data.referenceId}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Actions inférieures : Réessayer + Retour à l'accueil */}
      <View style={styles.footerActions}>
        <BoutonPrincipal
          label="Réessayer la transmission"
          variant="principal"
          fullWidth
          onPress={onRetry}
          accessibilityLabel="Réessayer la transmission"
        />
        <BoutonPrincipal
          label="Retour à l’accueil"
          variant="secondaire"
          fullWidth
          onPress={onBackHome}
          accessibilityLabel="Retour à l'accueil"
        />
      </View>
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
  },
  scrollArea: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingBottom: 16,
  },
  alertCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#fef3c7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  alertBang: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 36,
    lineHeight: 42,
    color: '#d97706',
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 28,
    color: '#0a2463',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13.5,
    lineHeight: 19,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  detailsCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    gap: 14,
    shadowColor: '#0a2463',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 2,
  },
  warningBanner: {
    width: '100%',
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  warningBannerText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 18,
    color: '#b45309',
  },
  tokenBox: {
    width: '100%',
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  tokenHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tokenLabel: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 16,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  tokenIconActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActionBtnPressed: {
    opacity: 0.72,
  },
  tokenCode: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 26,
    color: '#0a2463',
    letterSpacing: 1.1,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  feedbackText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 12,
    color: '#15803d',
    textAlign: 'center',
  },
  rowsBlock: {
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  detailLabel: {
    width: 112,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748b',
  },
  detailValueCol: {
    flex: 1,
  },
  detailValue: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#0a2463',
  },
  detailValueSingle: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 19,
    color: '#0a2463',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  footerActions: {
    width: '100%',
    gap: 10,
    paddingTop: 10,
  },
});
