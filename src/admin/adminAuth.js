const SESSION_STORAGE_KEY = 'woyofal_admin_session_v1';
const PENDING_2FA_STORAGE_KEY = 'woyofal_admin_pending_2fa_v1';

let memorySession = null;
let memoryPending2FA = null;

function safeGetStorage(type) {
  try {
    if (typeof window === 'undefined') return null;
    return type === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function normalizePathname(rawPathname) {
  if (!rawPathname || typeof rawPathname !== 'string') return '/';
  const withoutQuery = rawPathname.split('?')[0].split('#')[0];
  const trimmed = withoutQuery.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed.toLowerCase();
}

export function isProtectedAdminPath(rawPathname) {
  const path = normalizePathname(rawPathname);
  return path === '/admin' || path.startsWith('/admin/');
}

export function isAdminPortalPath(rawPathname) {
  const path = normalizePathname(rawPathname);
  return (
    path === '/portail-senelec' ||
    path === '/portail-senelec/2fa' ||
    isProtectedAdminPath(path)
  );
}

export function maskAdminEmail(identifier) {
  const clean = String(identifier || 'agent.diop@senelec.sn').trim();
  if (!clean.includes('@')) {
    if (clean.length <= 2) return `${clean}***@senelec.sn`;
    return `${clean.slice(0, 2)}***@senelec.sn`;
  }
  const [localPart, domain] = clean.split('@');
  const prefix = localPart.slice(0, Math.min(2, localPart.length));
  return `${prefix}***@${domain}`;
}

export function deriveAdminProfile(identifier) {
  const clean = String(identifier || 'agent.diop@senelec.sn').trim();
  if (clean.toLowerCase() === 'agent.diop@senelec.sn' || !clean) {
    return {
      email: 'agent.diop@senelec.sn',
      displayName: 'M. Diop',
      roleLabel: 'Administrateur',
      fullLabel: 'M. Diop · Administrateur',
      initials: 'MD',
    };
  }

  const localPart = clean.split('@')[0] || 'Admin';
  const segments = localPart
    .split(/[._-]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length >= 2) {
    const first = segments[0];
    const last = segments[1];
    const displayLast = last.charAt(0).toUpperCase() + last.slice(1).toLowerCase();
    const firstInitial = first.charAt(0).toUpperCase();
    const lastInitial = last.charAt(0).toUpperCase();
    return {
      email: clean.includes('@') ? clean : `${clean}@senelec.sn`,
      displayName: `${firstInitial}. ${displayLast}`,
      roleLabel: 'Administrateur',
      fullLabel: `${firstInitial}. ${displayLast} · Administrateur`,
      initials: `${firstInitial}${lastInitial}`,
    };
  }

  const single = segments[0] || 'Admin';
  const formatted = single.charAt(0).toUpperCase() + single.slice(1).toLowerCase();
  return {
    email: clean.includes('@') ? clean : `${clean}@senelec.sn`,
    displayName: formatted,
    roleLabel: 'Administrateur',
    fullLabel: `${formatted} · Administrateur`,
    initials: formatted.slice(0, 2).toUpperCase(),
  };
}

export function getAdminSession() {
  if (memorySession?.authenticated && memorySession?.verified2FA) {
    return memorySession;
  }

  const stores = [safeGetStorage('session'), safeGetStorage('local')];
  for (const store of stores) {
    if (!store) continue;
    try {
      const raw = store.getItem(SESSION_STORAGE_KEY);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.authenticated === true && parsed.verified2FA === true) {
        memorySession = parsed;
        return parsed;
      }
    } catch {
      // Ignore malformed JSON
    }
  }
  return null;
}

export function isAdminAuthenticated() {
  return Boolean(getAdminSession());
}

export function startPendingAdmin2FA({ identifier, rememberMe }) {
  const profile = deriveAdminProfile(identifier);
  const pending = {
    identifier: String(identifier || '').trim(),
    email: profile.email,
    maskedEmail: maskAdminEmail(profile.email),
    displayName: profile.displayName,
    fullLabel: profile.fullLabel,
    initials: profile.initials,
    rememberMe: Boolean(rememberMe),
    issuedAt: Date.now(),
  };

  // Clear any previous authenticated session while starting a new login
  memorySession = null;
  memoryPending2FA = pending;

  const sessionStore = safeGetStorage('session');
  const localStore = safeGetStorage('local');
  try {
    sessionStore?.removeItem(SESSION_STORAGE_KEY);
    localStore?.removeItem(SESSION_STORAGE_KEY);
    sessionStore?.setItem(PENDING_2FA_STORAGE_KEY, JSON.stringify(pending));
  } catch {
    // Fallback to memory only
  }

  return pending;
}

export function getPendingAdmin2FA() {
  if (memoryPending2FA) return memoryPending2FA;
  const sessionStore = safeGetStorage('session');
  try {
    const raw = sessionStore?.getItem(PENDING_2FA_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.email) {
      memoryPending2FA = parsed;
      return parsed;
    }
  } catch {
    // Ignore parse errors
  }
  return null;
}

export function completeAdmin2FA(code) {
  const cleanCode = String(code || '').replace(/\D/g, '');
  if (!/^\d{6}$/.test(cleanCode)) {
    return {
      ok: false,
      error: 'Veuillez saisir un code de validation complet à 6 chiffres.',
    };
  }

  const pending = getPendingAdmin2FA();
  if (!pending) {
    return {
      ok: false,
      error: 'Session de vérification expirée. Veuillez vous reconnecter.',
    };
  }

  const session = {
    authenticated: true,
    verified2FA: true,
    role: 'Administrateur',
    email: pending.email,
    displayName: pending.displayName,
    fullLabel: pending.fullLabel,
    initials: pending.initials,
    rememberMe: pending.rememberMe,
    verifiedAt: Date.now(),
  };

  memorySession = session;
  memoryPending2FA = null;

  const sessionStore = safeGetStorage('session');
  const localStore = safeGetStorage('local');
  try {
    sessionStore?.removeItem(PENDING_2FA_STORAGE_KEY);
    if (pending.rememberMe && localStore) {
      localStore.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      sessionStore?.removeItem(SESSION_STORAGE_KEY);
    } else if (sessionStore) {
      sessionStore.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      localStore?.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Fallback to memory only
  }

  return { ok: true, session };
}

export function clearPendingAdmin2FA() {
  memoryPending2FA = null;
  const sessionStore = safeGetStorage('session');
  try {
    sessionStore?.removeItem(PENDING_2FA_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function clearAdminSession() {
  memorySession = null;
  memoryPending2FA = null;
  const sessionStore = safeGetStorage('session');
  const localStore = safeGetStorage('local');
  try {
    sessionStore?.removeItem(SESSION_STORAGE_KEY);
    sessionStore?.removeItem(PENDING_2FA_STORAGE_KEY);
    localStore?.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
