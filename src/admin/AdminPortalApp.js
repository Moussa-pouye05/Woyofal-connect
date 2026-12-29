import React, { useCallback, useEffect, useState } from 'react';
import {
  clearAdminSession,
  getAdminSession,
  getPendingAdmin2FA,
  isProtectedAdminPath,
  normalizePathname,
} from './adminAuth';
import {
  buildLiveAdminSnapshot,
  subscribeLiveAdminSnapshot,
} from './adminLiveStore';
import AdminShell from './components/AdminShell';
import AdminLoginScreen from './screens/AdminLoginScreen';
import AdminTwoFactorScreen from './screens/AdminTwoFactorScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';
import AdminTransactionsScreen from './screens/AdminTransactionsScreen';
import AdminMetersScreen from './screens/AdminMetersScreen';

export default function AdminPortalApp({ currentPath, onNavigate }) {
  const [session, setSession] = useState(() => getAdminSession());
  const [searchQuery, setSearchQuery] = useState('');
  const [snapshot, setSnapshot] = useState(() => buildLiveAdminSnapshot());

  const refreshSnapshot = useCallback(() => {
    setSnapshot(buildLiveAdminSnapshot());
  }, []);

  const path = normalizePathname(currentPath);
  const pending2FA = getPendingAdmin2FA();
  const isAuthenticated = Boolean(session?.authenticated && session?.verified2FA);

  useEffect(() => {
    refreshSnapshot();
    return subscribeLiveAdminSnapshot(setSnapshot);
  }, [path, refreshSnapshot]);

  // Règles strictes de routing & sécurité :
  // 1) Toute route /admin/* sans authentification + 2FA -> redirection immédiate vers / (espace client)
  // 2) /portail-senelec/2fa sans étape 1 validée -> redirection vers /portail-senelec
  // 3) /portail-senelec ou /portail-senelec/2fa déjà authentifié -> /admin/dashboard
  // 4) /admin -> /admin/dashboard
  useEffect(() => {
    if (isProtectedAdminPath(path) && !isAuthenticated) {
      onNavigate('/', { replace: true });
      return;
    }

    if (path === '/portail-senelec/2fa') {
      if (isAuthenticated) {
        onNavigate('/admin/dashboard', { replace: true });
      } else if (!pending2FA) {
        onNavigate('/portail-senelec', { replace: true });
      }
      return;
    }

    if (path === '/portail-senelec' && isAuthenticated) {
      onNavigate('/admin/dashboard', { replace: true });
      return;
    }

    if (path === '/admin' && isAuthenticated) {
      onNavigate('/admin/dashboard', { replace: true });
    }
  }, [path, isAuthenticated, pending2FA, onNavigate]);

  // Garde synchrone (aucun flash d'interface admin pour un visiteur non authentifié)
  if (isProtectedAdminPath(path) && !isAuthenticated) {
    return null;
  }

  if (path === '/portail-senelec') {
    if (isAuthenticated) return null;
    return <AdminLoginScreen onNavigate={onNavigate} />;
  }

  if (path === '/portail-senelec/2fa') {
    if (isAuthenticated || !pending2FA) return null;
    return (
      <AdminTwoFactorScreen
        pendingAuth={pending2FA}
        onNavigate={onNavigate}
        onAuthenticated={(newSession) => {
          setSession(newSession);
          refreshSnapshot();
        }}
      />
    );
  }

  const handleShellNavigate = (targetPath) => {
    if (normalizePathname(targetPath) !== path) {
      setSearchQuery('');
    }
    refreshSnapshot();
    onNavigate(targetPath);
  };

  const handleOpenMeterHistory = (meterNumber) => {
    setSearchQuery(meterNumber);
    onNavigate('/admin/transactions');
  };

  const handleLogout = () => {
    clearAdminSession();
    setSession(null);
    setSearchQuery('');
    onNavigate('/portail-senelec', { replace: true });
  };

  let searchPlaceholder = 'Rechercher un compteur ou +221...';
  let screenContent = (
    <AdminDashboardScreen
      snapshot={snapshot}
      searchQuery={searchQuery}
      onNavigate={handleShellNavigate}
    />
  );

  if (path === '/admin/transactions') {
    searchPlaceholder = 'Rechercher une réf., un compteur ou +221...';
    screenContent = (
      <AdminTransactionsScreen
        snapshot={snapshot}
        searchQuery={searchQuery}
        onRefreshSnapshot={refreshSnapshot}
      />
    );
  } else if (path === '/admin/compteurs') {
    searchPlaceholder = 'Rechercher un compteur à 11 chiffres ou +221...';
    screenContent = (
      <AdminMetersScreen
        snapshot={snapshot}
        searchQuery={searchQuery}
        onOpenMeterHistory={handleOpenMeterHistory}
        onRefreshSnapshot={refreshSnapshot}
      />
    );
  }

  return (
    <AdminShell
      activePath={path === '/admin' ? '/admin/dashboard' : path}
      session={session}
      searchQuery={searchQuery}
      searchPlaceholder={searchPlaceholder}
      onSearchChange={setSearchQuery}
      onNavigate={handleShellNavigate}
      onLogout={handleLogout}
    >
      {screenContent}
    </AdminShell>
  );
}
