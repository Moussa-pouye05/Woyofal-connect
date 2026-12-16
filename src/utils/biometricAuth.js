import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

const WEBAUTHN_CRED_STORAGE_KEY = 'woyofal_webauthn_cred_id_v1';

function bufferToBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUint8Array(base64Url) {
  const padded = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function randomBytes(len = 32) {
  const arr = new Uint8Array(len);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < len; i += 1) {
      arr[i] = Math.floor(Math.random() * 256);
    }
  }
  return arr;
}

function getWebBiometricLabel() {
  if (typeof navigator === 'undefined') return 'Biométrie';
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|Macintosh/i.test(ua)) {
    return 'Face ID / Touch ID';
  }
  return 'Empreinte digitale';
}

async function getWebBiometricStatus() {
  try {
    const canUseWebAuthn =
      typeof window !== 'undefined' &&
      Boolean(window.isSecureContext) &&
      typeof window.PublicKeyCredential !== 'undefined' &&
      typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable ===
        'function';

    if (!canUseWebAuthn) {
      return {
        supported: false,
        enrolled: false,
        available: false,
        label: 'Empreinte ou Face ID',
        reason: 'Biométrie disponible sur mobile ou en HTTPS.',
      };
    }

    const available =
      await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    return {
      supported: available,
      enrolled: available,
      available,
      label: getWebBiometricLabel(),
      reason: available ? '' : 'Aucun capteur biométrique configuré sur cet appareil.',
    };
  } catch {
    return {
      supported: false,
      enrolled: false,
      available: false,
      label: 'Empreinte ou Face ID',
      reason: 'Biométrie indisponible sur ce navigateur.',
    };
  }
}

async function authenticateWebBiometrics() {
  const status = await getWebBiometricStatus();
  if (!status.available) {
    return {
      success: false,
      cancelled: false,
      message: status.reason || 'Biométrie indisponible sur cet appareil.',
    };
  }

  try {
    const rpId = window.location.hostname;
    let storedCredId = null;
    try {
      storedCredId = window.localStorage.getItem(WEBAUTHN_CRED_STORAGE_KEY);
    } catch {
      storedCredId = null;
    }

    if (storedCredId) {
      try {
        const assertion = await navigator.credentials.get({
          publicKey: {
            challenge: randomBytes(32),
            rpId,
            allowCredentials: [
              {
                id: base64UrlToUint8Array(storedCredId),
                type: 'public-key',
                transports: ['internal'],
              },
            ],
            userVerification: 'required',
            timeout: 60000,
          },
        });
        if (assertion) {
          return { success: true, cancelled: false, message: '' };
        }
      } catch (err) {
        if (err?.name === 'NotAllowedError' || err?.name === 'AbortError') {
          return { success: false, cancelled: true, message: '' };
        }
        // Si l'identifiant stocké n'est plus valide, on en recrée un localement
        try {
          window.localStorage.removeItem(WEBAUTHN_CRED_STORAGE_KEY);
        } catch {
          // ignore
        }
      }
    }

    // Première activation locale : crée une clé biométrique sur l'appareil (aucun serveur requis)
    const credential = await navigator.credentials.create({
      publicKey: {
        challenge: randomBytes(32),
        rp: {
          name: 'WoyofalConnect',
          id: rpId,
        },
        user: {
          id: randomBytes(16),
          name: 'utilisateur@woyofalconnect.local',
          displayName: 'Utilisateur WoyofalConnect',
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 60000,
        attestation: 'none',
      },
    });

    if (credential?.rawId) {
      try {
        window.localStorage.setItem(
          WEBAUTHN_CRED_STORAGE_KEY,
          bufferToBase64Url(credential.rawId)
        );
      } catch {
        // ignore storage quota errors
      }
      return { success: true, cancelled: false, message: '' };
    }

    return {
      success: false,
      cancelled: true,
      message: '',
    };
  } catch (err) {
    if (err?.name === 'NotAllowedError' || err?.name === 'AbortError') {
      return { success: false, cancelled: true, message: '' };
    }
    return {
      success: false,
      cancelled: false,
      message: 'Vérification biométrique impossible. Utilisez votre code secret.',
    };
  }
}

/**
 * Retourne la disponibilité réelle de la biométrie sur l'appareil (Android, iOS, Web HTTPS)
 */
export async function getBiometricStatus() {
  if (Platform.OS === 'web') {
    return getWebBiometricStatus();
  }

  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) {
      return {
        supported: false,
        enrolled: false,
        available: false,
        label: 'Empreinte ou Face ID',
        reason: 'Aucun capteur biométrique détecté sur cet appareil.',
      };
    }

    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    const hasFace = types.includes(
      LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
    );
    const hasFingerprint = types.includes(
      LocalAuthentication.AuthenticationType.FINGERPRINT
    );

    let label = 'Empreinte ou Face ID';
    if (hasFace && !hasFingerprint) {
      label = Platform.OS === 'ios' ? 'Face ID' : 'Reconnaissance faciale';
    } else if (hasFingerprint) {
      label = 'Empreinte digitale';
    }

    if (!isEnrolled) {
      return {
        supported: true,
        enrolled: false,
        available: false,
        label,
        reason:
          'Aucune empreinte ni Face ID enregistré dans les réglages du téléphone.',
      };
    }

    return {
      supported: true,
      enrolled: true,
      available: true,
      label,
      reason: '',
    };
  } catch {
    return {
      supported: false,
      enrolled: false,
      available: false,
      label: 'Empreinte ou Face ID',
      reason: 'Biométrie indisponible sur cet appareil.',
    };
  }
}

/**
 * Déclenche la fenêtre biométrique native (Empreinte / Face ID / WebAuthn)
 */
export async function authenticateWithBiometrics({
  promptMessage = 'Déverrouiller WoyofalConnect',
  cancelLabel = 'Utiliser le code',
} = {}) {
  if (Platform.OS === 'web') {
    return authenticateWebBiometrics();
  }

  const status = await getBiometricStatus();
  if (!status.available) {
    return {
      success: false,
      cancelled: false,
      message: status.reason || 'Biométrie indisponible sur cet appareil.',
    };
  }

  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel,
      fallbackLabel: 'Utiliser le code secret',
      disableDeviceFallback: false,
    });

    if (result.success) {
      return { success: true, cancelled: false, message: '' };
    }

    const cancelled =
      result.error === 'user_cancel' ||
      result.error === 'system_cancel' ||
      result.error === 'app_cancel' ||
      result.error === 'user_fallback';

    return {
      success: false,
      cancelled,
      message: cancelled
        ? ''
        : 'Vérification biométrique échouée. Réessayez ou saisissez votre code secret.',
    };
  } catch {
    return {
      success: false,
      cancelled: false,
      message: 'Erreur biométrique. Utilisez votre code secret.',
    };
  }
}
