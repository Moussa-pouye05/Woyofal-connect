import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { parseKwh } from './meterStatus';

const ANDROID_CHANNEL_ID = 'woyofal-alerts';

let handlerConfigured = false;
let channelConfigured = false;

function ensureNotificationHandler() {
  if (handlerConfigured || Platform.OS === 'web') return;
  handlerConfigured = true;
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  } catch {
    // Fallback silencieux
  }
}

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android' || channelConfigured) return;
  channelConfigured = true;
  try {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Alertes et rappels Woyofal',
      description: 'Rappels automatiques de crédit faible et confirmations de recharge',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#0047AB',
      sound: 'default',
    });
  } catch {
    channelConfigured = false;
  }
}

function buildTimeIntervalTrigger(seconds) {
  const safeSeconds = Math.max(1, Math.round(seconds));
  const timeIntervalType =
    Notifications?.SchedulableTriggerInputTypes?.TIME_INTERVAL;

  if (timeIntervalType) {
    return {
      type: timeIntervalType,
      seconds: safeSeconds,
      repeats: false,
      ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
    };
  }

  return {
    seconds: safeSeconds,
    repeats: false,
    ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
  };
}

/**
 * Retourne l'état actuel de l'autorisation de notifications
 */
export async function getNotificationPermissionStatus() {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || typeof window.Notification === 'undefined') {
      return { supported: false, granted: false, status: 'unsupported' };
    }
    const perm = window.Notification.permission;
    return {
      supported: true,
      granted: perm === 'granted',
      status: perm,
    };
  }

  try {
    ensureNotificationHandler();
    const res = await Notifications.getPermissionsAsync();
    return {
      supported: true,
      granted: res.status === 'granted',
      status: res.status,
    };
  } catch {
    return { supported: false, granted: false, status: 'error' };
  }
}

/**
 * Demande la permission système pour afficher les notifications hors application
 */
export async function requestNotificationPermission() {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || typeof window.Notification === 'undefined') {
      return { supported: false, granted: false, status: 'unsupported' };
    }
    try {
      const perm =
        window.Notification.permission === 'granted'
          ? 'granted'
          : await window.Notification.requestPermission();
      return {
        supported: true,
        granted: perm === 'granted',
        status: perm,
      };
    } catch {
      return { supported: false, granted: false, status: 'denied' };
    }
  }

  try {
    ensureNotificationHandler();
    await ensureAndroidChannel();
    const current = await Notifications.getPermissionsAsync();
    if (current.status === 'granted') {
      return { supported: true, granted: true, status: 'granted' };
    }
    const requested = await Notifications.requestPermissionsAsync();
    return {
      supported: true,
      granted: requested.status === 'granted',
      status: requested.status,
    };
  } catch {
    return { supported: false, granted: false, status: 'error' };
  }
}

/**
 * Envoie immédiatement une notification système (visible dans le panneau du téléphone)
 */
export async function sendImmediateSystemNotification({
  title,
  body,
  data = {},
}) {
  if (Platform.OS === 'web') {
    if (
      typeof window !== 'undefined' &&
      typeof window.Notification !== 'undefined' &&
      window.Notification.permission === 'granted'
    ) {
      try {
        new window.Notification(title, {
          body,
          icon: '/app-icon.png',
        });
      } catch {
        // Certains navigateurs mobiles requièrent un Service Worker
      }
    }
    return;
  }

  try {
    ensureNotificationHandler();
    await ensureAndroidChannel();
    const { granted } = await getNotificationPermissionStatus();
    if (!granted) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: 'default',
        data,
        ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
      },
      trigger: null,
    });
  } catch {
    // Ne bloque jamais le flux applicatif
  }
}

/**
 * Planifie automatiquement des rappels OS en arrière-plan UNIQUEMENT pour les compteurs en crédit faible
 * selon les paliers définis dans l'application (15 kWh, 10 kWh, 5 kWh) :
 * - Solde <= 5 kWh  : rappels à +2 h et +6 h (Crédit critique · 5 kWh)
 * - Solde <= 10 kWh : rappels à +4 h et +12 h (Crédit très faible · 10 kWh)
 * - Solde <= 15 kWh : rappels à +8 h et +24 h (Crédit faible · 15 kWh)
 * - Solde > 15 kWh  : aucun rappel programmé (annulation automatique après recharge)
 */
export async function syncBackgroundReminders(meters = [], enabled = true) {
  if (Platform.OS === 'web') return;

  try {
    ensureNotificationHandler();
    await ensureAndroidChannel();
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (!enabled || !Array.isArray(meters) || meters.length === 0) {
      return;
    }

    const { granted } = await getNotificationPermissionStatus();
    if (!granted) return;

    const lowMeters = meters
      .map((meter) => ({ meter, kwh: parseKwh(meter.balance) }))
      .filter(({ kwh }) => kwh <= 15)
      .sort((a, b) => a.kwh - b.kwh);

    // Aucun compteur en crédit faible (<= 15 kWh) : aucun rappel programmé
    if (lowMeters.length === 0) {
      return;
    }

    // Planifie des rappels progressifs pour les 2 compteurs les plus critiques
    const priorityMeters = lowMeters.slice(0, 2);
    for (const { meter, kwh } of priorityMeters) {
      let reminders = [];

      if (kwh <= 5) {
        reminders = [
          {
            delaySec: 2 * 60 * 60,
            title: `Crédit critique (5 kWh) · ${meter.name}`,
            body: `Il ne reste que ${meter.balance} kWh sur ${meter.name}. Rechargez maintenant pour éviter la coupure.`,
          },
          {
            delaySec: 6 * 60 * 60,
            title: `Rappel urgent · ${meter.name}`,
            body: `Votre compteur ${meter.name} est toujours à ${meter.balance} kWh. Pensez à le recharger.`,
          },
        ];
      } else if (kwh <= 10) {
        reminders = [
          {
            delaySec: 4 * 60 * 60,
            title: `Crédit très faible (10 kWh) · ${meter.name}`,
            body: `Solde à ${meter.balance} kWh sur ${meter.name}. Recharge recommandée rapidement.`,
          },
          {
            delaySec: 12 * 60 * 60,
            title: `Rappel Woyofal · ${meter.name}`,
            body: `N’oubliez pas de recharger ${meter.name} (${meter.balance} kWh restants).`,
          },
        ];
      } else {
        reminders = [
          {
            delaySec: 8 * 60 * 60,
            title: `Crédit faible (15 kWh) · ${meter.name}`,
            body: `Votre compteur ${meter.name} est à ${meter.balance} kWh. Pensez à recharger.`,
          },
          {
            delaySec: 24 * 60 * 60,
            title: `Rappel Woyofal · ${meter.name}`,
            body: `Pensez à vérifier et recharger ${meter.name} (${meter.balance} kWh).`,
          },
        ];
      }

      for (const item of reminders) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: item.title,
            body: item.body,
            sound: 'default',
            data: {
              targetRoute: 'recharge',
              meterId: meter.id,
              meterName: meter.name,
            },
          },
          trigger: buildTimeIntervalTrigger(item.delaySec),
        });
      }
    }
  } catch {
    // Ignore les erreurs sur environnements non compatibles
  }
}

/**
 * Programme une notification de test dans 5 secondes (permet de quitter l'appli et de vérifier le rappel)
 */
export async function scheduleTestReminder(meter = null) {
  const perm = await requestNotificationPermission();
  if (!perm.granted) {
    return {
      scheduled: false,
      message:
        'Autorisez les notifications dans les réglages du téléphone pour recevoir les rappels.',
    };
  }

  const targetName = meter?.name || 'Boutique';
  const kwh = meter ? parseKwh(meter.balance) : 5;
  let title = `Crédit faible (15 kWh) · ${targetName}`;
  let body = `${targetName} · Votre solde est à ${meter?.balance || '15'} kWh. Pensez à recharger.`;
  if (kwh <= 5) {
    title = `Crédit critique (5 kWh) · ${targetName}`;
    body = `${targetName} · Solde critique à ${meter?.balance || '5'} kWh. Coupure imminente, rechargez maintenant.`;
  } else if (kwh <= 10) {
    title = `Crédit très faible (10 kWh) · ${targetName}`;
    body = `${targetName} · Votre solde est à ${meter?.balance || '10'} kWh. Recharge recommandée rapidement.`;
  }

  if (Platform.OS === 'web') {
    setTimeout(() => {
      sendImmediateSystemNotification({ title, body });
    }, 5000);
    return {
      scheduled: true,
      message: 'Rappel programmé dans 5 secondes.',
    };
  }

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: 'default',
        data: {
          targetRoute: meter ? 'recharge' : 'notifications',
          meterId: meter?.id || null,
          meterName: meter?.name || null,
        },
      },
      trigger: buildTimeIntervalTrigger(5),
    });

    return {
      scheduled: true,
      message:
        'Rappel programmé dans 5 s. Vous pouvez quitter l’application pour le voir apparaître.',
    };
  } catch {
    return {
      scheduled: false,
      message: 'Impossible de programmer la notification sur cet appareil.',
    };
  }
}

/**
 * Écoute le clic sur une notification système pour rediriger vers le bon écran
 */
export function subscribeToNotificationResponses(onOpenNotification) {
  if (Platform.OS === 'web') return () => {};
  try {
    ensureNotificationHandler();
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response?.notification?.request?.content?.data || {};
      onOpenNotification?.(data);
    });
    return () => sub?.remove?.();
  } catch {
    return () => {};
  }
}
