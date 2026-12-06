import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const STORAGE_KEY = 'woyofalconnect_state_v1';

/**
 * Stockage persistant multi-plateforme (AsyncStorage sur mobile Expo Go, localStorage sur Web).
 * Permet de conserver le compte créé, les compteurs, l'historique et l'état OTP
 * même si l'utilisateur quitte complètement l'application.
 */
export async function loadPersistedState() {
  try {
    let raw = null;
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } else {
      raw = await AsyncStorage.getItem(STORAGE_KEY);
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export async function savePersistedState(state) {
  try {
    const serialized = JSON.stringify(state);
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } else {
      await AsyncStorage.setItem(STORAGE_KEY, serialized);
    }
  } catch {
    // Ignore storage quota or serialization errors gracefully
  }
}

export async function clearPersistedState() {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      await AsyncStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
}
