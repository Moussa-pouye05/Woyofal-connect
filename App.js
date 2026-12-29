import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useFonts,
  Inter_400Regular,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  PlusJakartaSans_300Light,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';

import SplashScreen from './src/components/SplashScreen';
import ScreenTransitionView from './src/components/ScreenTransitionView';
import PresentationScreen from './src/screens/PresentationScreen';
import PhoneRegisterScreen from './src/screens/PhoneRegisterScreen';
import OtpVerificationScreen from './src/screens/OtpVerificationScreen';
import SecretCodeScreen from './src/screens/SecretCodeScreen';
import AddMeterScreen from './src/screens/AddMeterScreen';
import HomeEmptyScreen from './src/screens/HomeEmptyScreen';
import HomeWithMeterScreen from './src/screens/HomeWithMeterScreen';
import RechargeScreen from './src/screens/RechargeScreen';
import WaveUnlockScreen from './src/screens/WaveUnlockScreen';
import WavePayScreen from './src/screens/WavePayScreen';
import RechargeProcessingScreen from './src/screens/RechargeProcessingScreen';
import RechargeSuccessScreen from './src/screens/RechargeSuccessScreen';
import RechargeTransmissionErrorScreen from './src/screens/RechargeTransmissionErrorScreen';
import MetersListScreen from './src/screens/MetersListScreen';
import MeterDetailScreen from './src/screens/MeterDetailScreen';
import EditMeterScreen from './src/screens/EditMeterScreen';
import EmergencyCreditScreen from './src/screens/EmergencyCreditScreen';
import EmergencyCreditProcessingScreen from './src/screens/EmergencyCreditProcessingScreen';
import EmergencyCreditSuccessScreen from './src/screens/EmergencyCreditSuccessScreen';
import EmergencyCreditErrorScreen from './src/screens/EmergencyCreditErrorScreen';
import ActivityScreen from './src/screens/ActivityScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ChangePasswordScreen from './src/screens/ChangePasswordScreen';
import MeterInfoScreen from './src/screens/MeterInfoScreen';
import LoginScreen from './src/screens/LoginScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import TransactionSearchScreen from './src/screens/TransactionSearchScreen';
import AdminPortalApp from './src/admin/AdminPortalApp';
import {
  isAdminAuthenticated,
  isAdminPortalPath,
  isProtectedAdminPath,
  normalizePathname,
} from './src/admin/adminAuth';
import {
  clearPersistedState,
  loadPersistedState,
  savePersistedState,
} from './src/utils/authStorage';
import {
  getMeterStatusInfo,
  getTriggeredLowCreditStages,
  LOW_CREDIT_NOTIFICATION_STAGES,
  parseKwh,
} from './src/utils/meterStatus';
import {
  requestNotificationPermission,
  sendImmediateSystemNotification,
  subscribeToNotificationResponses,
  syncBackgroundReminders,
} from './src/utils/localNotifications';

const TAB_ORDER = {
  home: 0,
  meters: 1,
  activity: 2,
  settings: 3,
};

const ROUTE_DEPTH = {
  splash: 0,
  presentation: 0,
  login: 0,
  home: 0,
  meters: 0,
  activity: 0,
  settings: 0,
  register_phone: 1,
  forgot_phone: 1,
  add_meter: 1,
  notifications: 1,
  transaction_search: 1,
  recharge: 1,
  recharge_processing: 1,
  recharge_success: 1,
  recharge_error: 1,
  meter_detail: 1,
  change_password: 1,
  register_otp: 2,
  forgot_otp: 2,
  wave_unlock: 2,
  edit_meter: 2,
  meter_info: 2,
  emergency_credit: 2,
  emergency_credit_processing: 2,
  emergency_credit_success: 2,
  emergency_credit_error: 2,
  register_secret: 3,
  forgot_secret: 3,
  wave_pay: 3,
};

const DISSOLVE_ROUTES = new Set([
  'presentation',
  'notifications',
  'recharge_processing',
  'recharge_success',
  'recharge_error',
  'emergency_credit_processing',
  'emergency_credit_success',
  'emergency_credit_error',
]);

function resolveRouteTransition(prevRoute, nextRoute) {
  if (!prevRoute || prevRoute === nextRoute) return 'none';

  // Apparition douce (Fade / Dissolve) pour splash, connexion/déconnexion, notifications, confirmations et succès
  if (
    prevRoute === 'splash' ||
    nextRoute === 'login' ||
    (prevRoute === 'login' && nextRoute === 'home') ||
    DISSOLVE_ROUTES.has(nextRoute)
  ) {
    return 'dissolve';
  }

  // Glissement directionnel fluide lors du changement d'onglet (Accueil ↔ Compteurs ↔ Activité ↔ Paramètres)
  if (prevRoute in TAB_ORDER && nextRoute in TAB_ORDER) {
    return TAB_ORDER[nextRoute] > TAB_ORDER[prevRoute]
      ? 'tab_next'
      : 'tab_prev';
  }

  // Move In (ouverture page secondaire / détail) vs Move Out (retour page précédente)
  const prevDepth = ROUTE_DEPTH[prevRoute] ?? 0;
  const nextDepth = ROUTE_DEPTH[nextRoute] ?? 0;
  return nextDepth < prevDepth ? 'move_out' : 'move_in';
}

const STEP_DELAYS_MS = [350, 650, 650];
const PRESENTATION_TRANSITION_DELAY_MS = 900;
const PAYMENT_PROCESSING_DELAY_MS = 3000;
const DEFAULT_OTP_CODE = '2001';
const OTP_RESEND_COOLDOWN_MS = 45 * 1000; // 45 s avant de pouvoir renvoyer un SMS non reçu
const OTP_EXPIRATION_MS = 5 * 60 * 1000; // 5 min de validité réelle du code OTP reçu
const SECRET_SESSION_TTL_MS = 10 * 60 * 1000;

function generateNextOtpCode(currentCode, previousCodes = []) {
  const excluded = new Set([currentCode, ...previousCodes]);
  for (let i = 0; i < 30; i += 1) {
    const candidate = String(Math.floor(1000 + Math.random() * 9000));
    if (!excluded.has(candidate)) return candidate;
  }
  return String(Math.floor(1000 + Math.random() * 9000));
}

const PAYMENT_LABELS = {
  wave: 'Wave',
  orange_money: 'Orange Money',
  yas: 'Yas',
};

const LEGACY_DEMO_NOTIFICATION_IDS = new Set([
  'notif-low-credit',
  'notif-low-credit-5',
  'notif-low-credit-10',
  'notif-low-credit-15',
  'notif-recharge-confirmed',
  'notif-emergency-credit',
]);

function createInitialNotifications() {
  return [];
}

function formatTimeNowHHMM() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatFrenchDateNow() {
  const now = new Date();
  const months = [
    'janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin',
    'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.',
  ];
  const day = now.getDate();
  const month = months[now.getMonth()];
  const year = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year} à ${hh}:${mm}`;
}

function generateNumericId(prefix) {
  return `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;
}

function generateManualToken() {
  const groups = [];
  for (let i = 0; i < 5; i += 1) {
    groups.push(String(Math.floor(1000 + Math.random() * 9000)));
  }
  return groups.join(' ');
}

function MainApp() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWebDesktop = Platform.OS === 'web' && width >= 520;

  // Parcours complet + persistance entre redémarrages
  const [isHydrated, setIsHydrated] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const [route, setRoute] = useState('splash');
  const prevRouteRef = useRef('splash');
  const lastTransitionRef = useRef('none');
  if (prevRouteRef.current !== route) {
    lastTransitionRef.current = resolveRouteTransition(prevRouteRef.current, route);
    prevRouteRef.current = route;
  }
  const routeTransition = lastTransitionRef.current;
  const triggeredLowAlertKeysRef = useRef(new Set());
  const [splashStep, setSplashStep] = useState(1);
  const [splashRunId, setSplashRunId] = useState(0);

  // État du parcours d'inscription / connexion / OTP persistant
  const [accountCreated, setAccountCreated] = useState(false);
  const [phoneDigits, setPhoneDigits] = useState('');
  const [expectedOtp, setExpectedOtp] = useState(DEFAULT_OTP_CODE);
  const [otpVerified, setOtpVerified] = useState(false);
  const [pendingOtpSession, setPendingOtpSession] = useState(null);
  const [otpSendNonce, setOtpSendNonce] = useState(0);
  const [otpInitialShowSms, setOtpInitialShowSms] = useState(true);
  const [otpInitialExpiredReason, setOtpInitialExpiredReason] = useState('');
  const [existingNumbers, setExistingNumbers] = useState(['770000000']);
  const [hasSeenInitialAddMeter, setHasSeenInitialAddMeter] = useState(false);
  const [addMeterReturnToHome, setAddMeterReturnToHome] = useState(false);
  const hasHydratedRef = useRef(false);

  // État des compteurs, recharges, reçus et crédit d'urgence
  const [meters, setMeters] = useState([]);
  const [selectedMeterId, setSelectedMeterId] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [pendingPayment, setPendingPayment] = useState(null);
  const [pendingOutcome, setPendingOutcome] = useState('success'); // 'success' | 'error'
  const [lastReceipt, setLastReceipt] = useState(null);
  const [meterDetailBackRoute, setMeterDetailBackRoute] = useState('meters');
  const [homeInitialSearch, setHomeInitialSearch] = useState('');
  const [emergencyOutcome, setEmergencyOutcome] = useState('success'); // 'success' | 'error'
  const [emergencyTargetMeter, setEmergencyTargetMeter] = useState(null);
  const [lastEmergencyReceipt, setLastEmergencyReceipt] = useState(null);
  const [userPassword, setUserPassword] = useState('');
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [passwordUpdatedLabel, setPasswordUpdatedLabel] = useState(
    'Dernière modification récente'
  );
  const [notifications, setNotifications] = useState(createInitialNotifications);
  const [rechargeMeterOverride, setRechargeMeterOverride] = useState(null);
  const hasRequestedNotifPermRef = useRef(false);

  // 1) Restauration de l'état persistant au lancement de l'application
  useEffect(() => {
    let active = true;
    loadPersistedState().then((saved) => {
      if (!active) return;
      if (saved) {
        if (typeof saved.accountCreated === 'boolean') {
          setAccountCreated(saved.accountCreated);
        }
        if (typeof saved.phoneDigits === 'string') {
          setPhoneDigits(saved.phoneDigits);
        }
        if (typeof saved.userPassword === 'string') {
          setUserPassword(saved.userPassword);
        }
        if (Array.isArray(saved.existingNumbers) && saved.existingNumbers.length > 0) {
          setExistingNumbers(saved.existingNumbers);
        }
        if (typeof saved.hasSeenInitialAddMeter === 'boolean') {
          setHasSeenInitialAddMeter(saved.hasSeenInitialAddMeter);
        }
        if (typeof saved.biometricEnabled === 'boolean') {
          setBiometricEnabled(saved.biometricEnabled);
        }
        if (typeof saved.remindersEnabled === 'boolean') {
          setRemindersEnabled(saved.remindersEnabled);
        }
        if (typeof saved.passwordUpdatedLabel === 'string') {
          setPasswordUpdatedLabel(saved.passwordUpdatedLabel);
        }
        if (Array.isArray(saved.meters)) {
          setMeters(saved.meters);
        }
        if (saved.selectedMeterId) {
          setSelectedMeterId(saved.selectedMeterId);
        }
        if (Array.isArray(saved.transactions)) {
          setTransactions(saved.transactions);
        }
        if (Array.isArray(saved.notifications)) {
          setNotifications(
            saved.notifications.filter(
              (n) => n && !LEGACY_DEMO_NOTIFICATION_IDS.has(n.id)
            )
          );
        }
        if (saved.pendingOtpSession && typeof saved.pendingOtpSession === 'object') {
          setPendingOtpSession(saved.pendingOtpSession);
          if (saved.pendingOtpSession.phoneDigits) {
            setPhoneDigits(saved.pendingOtpSession.phoneDigits);
          }
          if (saved.pendingOtpSession.otpCode) {
            setExpectedOtp(saved.pendingOtpSession.otpCode);
          }
          setOtpVerified(Boolean(saved.pendingOtpSession.otpVerified));
        }
      }
      hasHydratedRef.current = true;
      setIsHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // 2) Sauvegarde continue dès que l'état persistant évolue
  useEffect(() => {
    if (!isHydrated || !hasHydratedRef.current) return;
    savePersistedState({
      accountCreated,
      phoneDigits,
      userPassword,
      existingNumbers,
      hasSeenInitialAddMeter,
      biometricEnabled,
      remindersEnabled,
      passwordUpdatedLabel,
      meters,
      selectedMeterId,
      transactions,
      notifications,
      pendingOtpSession,
    });
  }, [
    isHydrated,
    accountCreated,
    phoneDigits,
    userPassword,
    existingNumbers,
    hasSeenInitialAddMeter,
    biometricEnabled,
    remindersEnabled,
    passwordUpdatedLabel,
    meters,
    selectedMeterId,
    transactions,
    notifications,
    pendingOtpSession,
  ]);

  // 3) Séquence Splash (4 étapes)
  useEffect(() => {
    if (route !== 'splash') return undefined;

    const timers = [];
    let elapsed = 0;

    setSplashDone(false);
    setSplashStep(1);

    STEP_DELAYS_MS.forEach((delay, index) => {
      elapsed += delay;
      const nextStep = index + 2;
      timers.push(setTimeout(() => setSplashStep(nextStep), elapsed));
    });

    timers.push(
      setTimeout(() => {
        setSplashDone(true);
      }, elapsed + PRESENTATION_TRANSITION_DELAY_MS)
    );

    return () => {
      timers.forEach((id) => clearTimeout(id));
    };
  }, [route, splashRunId]);

  // 4) Routage intelligent après le Splash selon l'état réel de l'utilisateur
  useEffect(() => {
    if (route !== 'splash' || !splashDone || !isHydrated) return;

    // Cas A : Inscription ou récupération interrompue en cours (numéro saisi, OTP ou code secret en attente)
    if (pendingOtpSession && pendingOtpSession.phoneDigits) {
      const flow = pendingOtpSession.flow === 'forgot' ? 'forgot' : 'register';
      const otpRoute = flow === 'forgot' ? 'forgot_otp' : 'register_otp';
      const secretRoute = flow === 'forgot' ? 'forgot_secret' : 'register_secret';

      if (
        pendingOtpSession.step === 'secret' &&
        pendingOtpSession.otpVerified
      ) {
        const verifiedAge =
          Date.now() - (pendingOtpSession.otpVerifiedAt || 0);
        if (verifiedAge <= SECRET_SESSION_TTL_MS) {
          setOtpVerified(true);
          setRoute(secretRoute);
          return;
        }
        // Session de création du code secret expirée -> retour OTP expiré
        const expiredSession = {
          ...pendingOtpSession,
          step: 'otp',
          otpVerified: false,
          otpExpiresAt: 0,
        };
        setPendingOtpSession(expiredSession);
        setOtpVerified(false);
        setOtpInitialShowSms(false);
        setOtpInitialExpiredReason(
          'Votre session de vérification a expiré. Veuillez recevoir un nouveau code.'
        );
        setRoute(otpRoute);
        return;
      }

      // Retour sur l'écran OTP : si le délai est dépassé, OtpVerificationScreen affiche automatiquement l'expiration
      setOtpInitialShowSms(false);
      setOtpInitialExpiredReason(
        Date.now() >= (pendingOtpSession.otpExpiresAt || 0)
          ? 'Ce code de vérification a expiré. Veuillez recevoir un autre code.'
          : ''
      );
      setRoute(otpRoute);
      return;
    }

    // Cas B : L'utilisateur a déjà créé un compte -> démarre directement sur la page Connexion
    if (accountCreated) {
      setRoute('login');
      return;
    }

    // Cas C : Nouvel utilisateur -> Présentation puis Inscription
    setRoute('presentation');
  }, [route, splashDone, isHydrated, accountCreated, pendingOtpSession]);

  const handleResetFlow = () => {
    clearPersistedState();
    setAccountCreated(false);
    setPhoneDigits('');
    setExpectedOtp(DEFAULT_OTP_CODE);
    setOtpVerified(false);
    setPendingOtpSession(null);
    setOtpSendNonce(0);
    setOtpInitialShowSms(true);
    setOtpInitialExpiredReason('');
    setExistingNumbers(['770000000']);
    setHasSeenInitialAddMeter(false);
    setAddMeterReturnToHome(false);
    setMeters([]);
    setSelectedMeterId(null);
    setTransactions([]);
    setPendingPayment(null);
    setLastReceipt(null);
    setMeterDetailBackRoute('meters');
    setHomeInitialSearch('');
    setEmergencyOutcome('success');
    setEmergencyTargetMeter(null);
    setLastEmergencyReceipt(null);
    setUserPassword('');
    setBiometricEnabled(true);
    setRemindersEnabled(true);
    setPasswordUpdatedLabel('Dernière modification récente');
    triggeredLowAlertKeysRef.current.clear();
    setNotifications(createInitialNotifications());
    setRechargeMeterOverride(null);
    setSplashStep(1);
    setSplashDone(false);
    setRoute('splash');
    setSplashRunId((n) => n + 1);
  };

  // Étape 1 -> Étape 2 : enregistrement du numéro + démarrage session OTP horodatée
  const startOtpSession = (digits, flow) => {
    const now = Date.now();
    const freshCode = DEFAULT_OTP_CODE;
    const session = {
      flow,
      step: 'otp',
      phoneDigits: digits,
      otpCode: freshCode,
      previousCodes: [],
      otpSentAt: now,
      resendAvailableAt: now + OTP_RESEND_COOLDOWN_MS,
      otpExpiresAt: now + OTP_EXPIRATION_MS,
      otpVerified: false,
      otpVerifiedAt: null,
      failedAttempts: 0,
    };
    setPhoneDigits(digits);
    setExpectedOtp(freshCode);
    setOtpVerified(false);
    setPendingOtpSession(session);
    setOtpInitialShowSms(true);
    setOtpInitialExpiredReason('');
    setOtpSendNonce((n) => n + 1);
    setRoute(flow === 'forgot' ? 'forgot_otp' : 'register_otp');
  };

  const handleSubmitPhone = (digits) => {
    startOtpSession(digits, 'register');
  };

  const handleGoToLogin = () => {
    setPendingOtpSession(null);
    setRoute('login');
  };

  const handleStartForgotPassword = () => {
    setOtpVerified(false);
    setPendingOtpSession(null);
    setRoute('forgot_phone');
  };

  const handleSubmitForgotPhone = (digits) => {
    startOtpSession(digits, 'forgot');
  };

  const handleForgotOtpVerified = () => {
    const now = Date.now();
    setOtpVerified(true);
    setPendingOtpSession((prev) =>
      prev
        ? {
            ...prev,
            step: 'secret',
            otpVerified: true,
            otpVerifiedAt: now,
          }
        : null
    );
    setRoute('forgot_secret');
  };

  const handleForgotSecretComplete = (newCode) => {
    if (!otpVerified) return;
    if (newCode) {
      setUserPassword(String(newCode));
      setPasswordUpdatedLabel('Modifié à l’instant');
    }
    if (phoneDigits && !existingNumbers.includes(phoneDigits)) {
      setExistingNumbers((prev) => [...prev, phoneDigits]);
    }
    setAccountCreated(true);
    setPendingOtpSession(null);
    setHasSeenInitialAddMeter(true);
    setRoute('home');
  };

  // Étape 2 -> Étape 3 (UNIQUEMENT après validation OTP non expiré)
  const handleOtpVerified = () => {
    const now = Date.now();
    setOtpVerified(true);
    setPendingOtpSession((prev) =>
      prev
        ? {
            ...prev,
            step: 'secret',
            otpVerified: true,
            otpVerifiedAt: now,
          }
        : null
    );
    setRoute('register_secret');
  };

  const handleEditPhoneFromOtp = (flow = 'register') => {
    setOtpVerified(false);
    setPendingOtpSession(null);
    setOtpInitialExpiredReason('');
    setRoute(flow === 'forgot' ? 'forgot_phone' : 'register_phone');
  };

  const handleResendOtp = () => {
    const now = Date.now();
    const prev = pendingOtpSession;
    const prevCode = prev?.otpCode || expectedOtp;
    const prevList = Array.isArray(prev?.previousCodes)
      ? prev.previousCodes
      : [];
    const updatedPrevious = prevCode
      ? Array.from(new Set([...prevList, prevCode]))
      : prevList;
    const nextCode = generateNextOtpCode(prevCode, updatedPrevious);

    setExpectedOtp(nextCode);
    setOtpInitialShowSms(true);
    setOtpInitialExpiredReason('');
    setOtpSendNonce((n) => n + 1);
    setPendingOtpSession({
      flow: prev?.flow || (route === 'forgot_otp' ? 'forgot' : 'register'),
      step: 'otp',
      phoneDigits: prev?.phoneDigits || phoneDigits,
      otpCode: nextCode,
      previousCodes: updatedPrevious,
      otpSentAt: now,
      resendAvailableAt: now + OTP_RESEND_COOLDOWN_MS,
      otpExpiresAt: now + OTP_EXPIRATION_MS,
      otpVerified: false,
      otpVerifiedAt: null,
      failedAttempts: 0,
    });
  };

  const handleOtpFailedAttempt = (nextAttempts) => {
    setPendingOtpSession((prev) =>
      prev ? { ...prev, failedAttempts: nextAttempts } : prev
    );
  };

  const handleInvalidateOtp = () => {
    setPendingOtpSession((prev) =>
      prev ? { ...prev, resendAvailableAt: 0, otpExpiresAt: 0 } : prev
    );
  };

  // Étape 3 -> Compte créé + Ajout compteur (une seule fois) ou Accueil
  const handleSecretCodeComplete = (code) => {
    if (!otpVerified) return;

    if (code) {
      setUserPassword(String(code));
    }

    if (phoneDigits && !existingNumbers.includes(phoneDigits)) {
      setExistingNumbers((prev) => [...prev, phoneDigits]);
    }

    setAccountCreated(true);
    setPendingOtpSession(null);

    if (!hasSeenInitialAddMeter) {
      setAddMeterReturnToHome(false);
      setRoute('add_meter');
    } else {
      setRoute('home');
    }
  };

  const handleSkipAddMeter = () => {
    setHasSeenInitialAddMeter(true);
    setRoute('home');
  };

  const handleAddMeter = (newMeter) => {
    setHasSeenInitialAddMeter(true);
    setMeters((prev) => [...prev, newMeter]);
    setSelectedMeterId(newMeter.id);
    setRoute('home');
  };

  const handleOpenAddMeterFromHome = () => {
    setAddMeterReturnToHome(true);
    setRoute('add_meter');
  };

  const handleBackFromAddMeter = () => {
    setHasSeenInitialAddMeter(true);
    setRoute('home');
  };

  const handleOpenExistingMeter = (meter) => {
    setHasSeenInitialAddMeter(true);
    setSelectedMeterId(meter.id);
    setRoute('home');
  };

  const handleOpenRecharge = (meter) => {
    setRechargeMeterOverride(null);
    if (meter?.id) {
      setSelectedMeterId(meter.id);
    }
    setRoute('recharge');
  };

  const handleNotificationRecharge = (notif) => {
    const targetName = String(notif?.meterName || 'Boutique').toLowerCase();
    const matched = meters.find(
      (m) => String(m.name || '').trim().toLowerCase() === targetName
    );
    if (matched) {
      setRechargeMeterOverride(null);
      setSelectedMeterId(matched.id);
    } else {
      setRechargeMeterOverride({
        id: 'notif-boutique',
        name: notif?.meterName || 'Boutique',
        formattedNumber: '4578 4257 855',
        balance: '3,2',
        status: 'Faible',
      });
    }
    setRoute('recharge');
  };

  const handleSelectTab = (tabId) => {
    if (tabId === 'accueil') {
      setHomeInitialSearch('');
      setRoute('home');
    } else if (tabId === 'compteurs') {
      setRoute('meters');
    } else if (tabId === 'activite') {
      setRoute('activity');
    } else if (tabId === 'parametres') {
      setRoute('settings');
    }
  };

  const handleOpenMeterDetail = (meter, fromRoute = 'meters') => {
    if (meter?.id) {
      setSelectedMeterId(meter.id);
    }
    setMeterDetailBackRoute(fromRoute);
    setRoute('meter_detail');
  };

  const handleSaveMeterEdit = (updatedMeter) => {
    setMeters((prev) =>
      prev.map((m) => {
        if (m.id !== updatedMeter.id) return m;
        const threshold = updatedMeter.alertThreshold ?? 15;
        return {
          ...m,
          name: updatedMeter.name,
          alertThreshold: threshold,
          status: getMeterStatusInfo(m.balance).label,
        };
      })
    );
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.meterId === updatedMeter.id
          ? { ...tx, meterName: updatedMeter.name }
          : tx
      )
    );
    setRoute('meter_detail');
  };

  const handleRemoveMeter = (meterToRemove) => {
    setMeters((prev) => {
      const next = prev.filter((m) => m.id !== meterToRemove.id);
      if (selectedMeterId === meterToRemove.id) {
        setSelectedMeterId(next[0]?.id || null);
      }
      return next;
    });
    setRoute('meters');
  };

  const handleOpenEmergencyCredit = (meter) => {
    if (meter?.id) {
      setSelectedMeterId(meter.id);
    }
    setEmergencyTargetMeter(meter || null);
    setRoute('emergency_credit');
  };

  const handleStartEmergencyProcessing = (meter, forceError = false) => {
    const target =
      meter || meters.find((m) => m.id === selectedMeterId) || meters[0];
    setEmergencyTargetMeter(target || null);

    const endsWithZeroTriple = String(target?.number || '').endsWith('000');
    const shouldFail =
      forceError || Boolean(target?.hasActiveEmergencyCredit) || endsWithZeroTriple;

    setEmergencyOutcome(shouldFail ? 'error' : 'success');
    setRoute('emergency_credit_processing');
  };

  const handleViewMeterHistory = (meter) => {
    if (meter?.id) {
      setSelectedMeterId(meter.id);
    }
    setHomeInitialSearch(meter?.name || '');
    setRoute('transaction_search');
  };

  // Après validation du moyen de paiement dans le bottom sheet -> simulation Wave
  const handleStartPayment = ({ meter, amount, methodId, estimatedKwh }) => {
    setPendingPayment({
      meter,
      amount,
      methodId,
      methodLabel: PAYMENT_LABELS[methodId] || 'Wave',
      estimatedKwh,
    });
    setRoute('wave_unlock');
  };

  const handleWaveUnlocked = () => {
    setRoute('wave_pay');
  };

  // Après clic sur « Payer » dans Wave : chargement de 3 secondes avant résultat
  const handleStartProcessing = (outcome) => {
    setPendingOutcome(outcome);
    setRoute('recharge_processing');
  };

  useEffect(() => {
    if (route !== 'recharge_processing') return undefined;

    const timerId = setTimeout(() => {
      if (pendingOutcome === 'error') {
        handlePaymentTransmissionError();
      } else {
        handlePaymentSuccess();
      }
    }, PAYMENT_PROCESSING_DELAY_MS);

    return () => clearTimeout(timerId);
  }, [route, pendingOutcome]);

  // Chargement de 3 secondes pour l'activation du crédit d'urgence
  useEffect(() => {
    if (route !== 'emergency_credit_processing') return undefined;

    const timerId = setTimeout(() => {
      const target =
        emergencyTargetMeter ||
        meters.find((m) => m.id === selectedMeterId) ||
        meters[0];

      if (emergencyOutcome === 'error' || !target) {
        setRoute('emergency_credit_error');
        return;
      }

      const emergencyKwh = 5;
      setMeters((prev) =>
        prev.map((m) => {
          if (m.id !== target.id) return m;
          const currentBal = parseKwh(m.balance);
          const nextNum = currentBal + emergencyKwh;
          return {
            ...m,
            balance: nextNum.toFixed(1).replace('.', ','),
            status: getMeterStatusInfo(nextNum).label,
            hasActiveEmergencyCredit: true,
          };
        })
      );

      const emergencyReceipt = {
        id: generateNumericId('TC'),
        meterId: target.id,
        meterName: target.name,
        meterFormattedNumber: target.formattedNumber,
        amount: 0,
        kwhAdded: '5,0',
        methodLabel: 'Activation à distance',
        dateLabel: formatFrenchDateNow(),
        referenceId: generateNumericId('TC'),
        type: 'emergency',
        status: 'success',
        createdAt: Date.now(),
      };
      emergencyReceipt.referenceId = emergencyReceipt.id;

      setTransactions((prev) => [emergencyReceipt, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif-em-${Date.now()}`,
          type: 'emergency',
          category: 'alertes',
          section: 'today',
          unread: true,
          hidden: false,
          title: 'Crédit d’urgence activé',
          description: `${target.name} · Votre crédit d’urgence a été activé à distance.`,
          timeLabel: formatTimeNowHHMM(),
          meterName: target.name,
          kwhAdded: '5,0',
          methodLabel: 'Activation à distance',
          referenceId: emergencyReceipt.referenceId,
        },
        ...prev,
      ]);
      setLastEmergencyReceipt(emergencyReceipt);
      setRoute('emergency_credit_success');
    }, PAYMENT_PROCESSING_DELAY_MS);

    return () => clearTimeout(timerId);
  }, [route, emergencyOutcome, emergencyTargetMeter]);

  const handlePaymentSuccess = () => {
    if (!pendingPayment) {
      setRoute('home');
      return;
    }

    const kwhNum = Number((pendingPayment.amount * 0.0077).toFixed(1));
    const kwhAddedLabel = String(kwhNum).replace('.', ',');
    const dateLabel = formatFrenchDateNow();
    const transactionId = generateNumericId('TX');

    const receipt = {
      id: transactionId,
      meterId: pendingPayment.meter.id,
      meterName: pendingPayment.meter.name,
      meterFormattedNumber: pendingPayment.meter.formattedNumber,
      amount: pendingPayment.amount,
      kwhAdded: kwhAddedLabel,
      methodLabel: pendingPayment.methodLabel,
      dateLabel,
      transactionId,
      status: 'success',
      createdAt: Date.now(),
    };

    // Met à jour le solde du compteur et recalcule son statut (> 30 Suffisant, 15-30 Faible, < 15 Très faible)
    setMeters((prev) =>
      prev.map((m) => {
        if (m.id !== pendingPayment.meter.id) return m;
        const currentBal = parseKwh(m.balance);
        const nextNum = currentBal + kwhNum;
        const updatedBal = nextNum.toFixed(1).replace('.', ',');
        return {
          ...m,
          balance: updatedBal,
          status: getMeterStatusInfo(nextNum).label,
          hasActiveEmergencyCredit: false,
        };
      })
    );
    setTransactions((prev) => [
      receipt,
      ...prev.filter((tx) => tx.id !== pendingPayment.retryFromId),
    ]);
    setNotifications((prev) => [
      {
        id: `notif-tx-${Date.now()}`,
        type: 'recharge',
        category: 'recharges',
        section: 'today',
        unread: true,
        hidden: false,
        title: 'Recharge confirmée',
        description: `${pendingPayment.meter.name} · ${String(pendingPayment.amount).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA (${kwhAddedLabel} kWh) chargés via ${pendingPayment.methodLabel}.`,
        timeLabel: formatTimeNowHHMM(),
        meterName: pendingPayment.meter.name,
        amount: pendingPayment.amount,
        kwhAdded: kwhAddedLabel,
        methodLabel: pendingPayment.methodLabel,
        referenceId: transactionId,
      },
      ...prev,
    ]);
    setLastReceipt(receipt);
    setRoute('recharge_success');
  };

  const handlePaymentTransmissionError = () => {
    if (!pendingPayment) {
      setRoute('home');
      return;
    }

    const referenceId = generateNumericId('TC');
    const dateLabel = formatFrenchDateNow();
    const receipt = {
      id: referenceId,
      meterId: pendingPayment.meter.id,
      meterName: pendingPayment.meter.name,
      meterFormattedNumber: pendingPayment.meter.formattedNumber,
      amount: pendingPayment.amount,
      methodLabel: pendingPayment.methodLabel,
      dateLabel,
      referenceId,
      manualToken: generateManualToken(),
      status: 'pending',
      createdAt: Date.now(),
    };

    setTransactions((prev) => [receipt, ...prev]);
    setLastReceipt(receipt);
    setRoute('recharge_error');
  };

  // Relancer la transmission après échec (bouton « Réessayer la transmission »)
  const handleRetryTransmission = () => {
    const fallbackMeter =
      pendingPayment?.meter ||
      meters.find((m) => m.id === lastReceipt?.meterId) ||
      meters[0] || {
        id: lastReceipt?.meterId || 'default',
        name: lastReceipt?.meterName || 'Maison',
        formattedNumber: lastReceipt?.meterFormattedNumber || '0000 0000 000',
      };

    setPendingPayment((prev) => ({
      meter: prev?.meter || fallbackMeter,
      amount: prev?.amount || lastReceipt?.amount || 5000,
      methodId: prev?.methodId || 'wave',
      methodLabel: prev?.methodLabel || lastReceipt?.methodLabel || 'Wave',
      estimatedKwh: prev?.estimatedKwh || '38,5',
      retryFromId: lastReceipt?.id || null,
    }));
    setPendingOutcome('success');
    setRoute('recharge_processing');
  };

  // Notifications progressives automatiques par paliers : 15 kWh (1ère), 10 kWh (2ème), 5 kWh (3ème)
  useEffect(() => {
    if (!isHydrated || meters.length === 0) return;

    const newAlerts = [];
    const timeLabel = formatTimeNowHHMM();

    meters.forEach((meter) => {
      const kwh = parseKwh(meter.balance);

      // Réinitialise les paliers déjà dépassés après une recharge
      LOW_CREDIT_NOTIFICATION_STAGES.forEach((stageDef) => {
        const key = `${meter.id}:stage-${stageDef.stage}`;
        if (kwh > stageDef.threshold) {
          triggeredLowAlertKeysRef.current.delete(key);
        }
      });

      const triggeredStages = getTriggeredLowCreditStages(meter.balance);
      triggeredStages.forEach((stageDef) => {
        const key = `${meter.id}:stage-${stageDef.stage}`;
        if (!triggeredLowAlertKeysRef.current.has(key)) {
          triggeredLowAlertKeysRef.current.add(key);
          newAlerts.push({
            id: `notif-low-${meter.id}-s${stageDef.threshold}`,
            type: 'low_credit',
            severity: stageDef.severity,
            alertStage: stageDef.stage,
            category: 'alertes',
            section: 'today',
            unread: true,
            hidden: false,
            title: stageDef.title,
            description: stageDef.buildDescription(meter.name, meter.balance),
            timeLabel,
            meterName: meter.name,
            meterId: meter.id,
          });
        }
      });
    });

    if (newAlerts.length > 0) {
      setNotifications((prev) => {
        const existingIds = new Set(prev.map((n) => n.id));
        const toAdd = newAlerts
          .filter((a) => !existingIds.has(a.id))
          .sort((a, b) => b.alertStage - a.alertStage);
        if (toAdd.length === 0) return prev;
        // Envoie aussi une notification système pour le palier le plus critique nouvellement atteint
        if (remindersEnabled && toAdd[0]) {
          sendImmediateSystemNotification({
            title: toAdd[0].title,
            body: toAdd[0].description,
            data: {
              targetRoute: 'recharge',
              meterId: toAdd[0].meterId,
              meterName: toAdd[0].meterName,
            },
          });
        }
        return [...toAdd, ...prev];
      });
    }
  }, [meters, isHydrated, remindersEnabled]);

  // Demande la permission système une fois connecté à l'accueil et planifie les rappels hors application
  useEffect(() => {
    if (!isHydrated || !accountCreated || !remindersEnabled) return;
    if (route === 'home' && !hasRequestedNotifPermRef.current) {
      hasRequestedNotifPermRef.current = true;
      requestNotificationPermission().then((perm) => {
        if (perm.granted) {
          syncBackgroundReminders(meters, true);
        }
      });
    }
  }, [isHydrated, accountCreated, remindersEnabled, route, meters]);

  // Met à jour les rappels programmés en arrière-plan dès que les soldes des compteurs évoluent
  useEffect(() => {
    if (!isHydrated) return;
    syncBackgroundReminders(meters, Boolean(accountCreated && remindersEnabled));
  }, [isHydrated, accountCreated, remindersEnabled, meters]);

  // Redirige directement vers l'écran cible lorsqu'on clique sur une notification du téléphone
  useEffect(() => {
    return subscribeToNotificationResponses((data) => {
      if (!accountCreated) return;
      if (data?.targetRoute === 'recharge') {
        if (data.meterId) {
          setSelectedMeterId(data.meterId);
        }
        setRoute('recharge');
        return;
      }
      if (data?.targetRoute === 'notifications') {
        setRoute('notifications');
        return;
      }
      setRoute('home');
    });
  }, [accountCreated]);

  // Gestion native du bouton Retour Android (évite de fermer l'appli depuis un sous-écran)
  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const onBackPress = () => {
      switch (route) {
        case 'recharge_processing':
        case 'emergency_credit_processing':
          return true;
        case 'transaction_search':
        case 'notifications':
        case 'recharge':
        case 'recharge_success':
        case 'recharge_error':
        case 'emergency_credit_success':
        case 'meters':
        case 'activity':
        case 'settings':
          setRoute('home');
          return true;
        case 'wave_unlock':
        case 'wave_pay':
          setRoute('recharge');
          return true;
        case 'meter_detail':
          setRoute(meterDetailBackRoute || 'meters');
          return true;
        case 'edit_meter':
        case 'meter_info':
        case 'emergency_credit':
          setRoute('meter_detail');
          return true;
        case 'emergency_credit_error':
          setRoute('emergency_credit');
          return true;
        case 'change_password':
          setRoute('settings');
          return true;
        case 'add_meter':
          setRoute(addMeterReturnToHome ? 'home' : 'meters');
          return true;
        case 'register_otp':
          setRoute('register_phone');
          return true;
        case 'register_phone':
          setRoute('presentation');
          return true;
        case 'forgot_phone':
        case 'forgot_otp':
        case 'forgot_secret':
          setRoute('login');
          return true;
        default:
          return false;
      }
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [route, meterDetailBackRoute, addMeterReturnToHome]);

  const topInset = isWebDesktop ? 16 : insets.top;
  const bottomInset = isWebDesktop ? 16 : insets.bottom;
  const isSplash = route === 'splash';
  const isWhiteWaveScreen = route === 'wave_unlock' || route === 'wave_pay';

  const renderScreen = () => {
    switch (route) {
      case 'splash':
        return <SplashScreen step={splashStep} bottomInset={bottomInset} />;

      case 'presentation':
        return (
          <PresentationScreen
            onCreateAccount={() => setRoute('register_phone')}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'login':
        return (
          <LoginScreen
            expectedCode={userPassword || '1234'}
            biometricEnabled={biometricEnabled}
            onSuccess={() => {
              setAccountCreated(true);
              setHasSeenInitialAddMeter(true);
              setRoute('home');
            }}
            onForgotPassword={handleStartForgotPassword}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'forgot_phone':
        return (
          <PhoneRegisterScreen
            mode="reset"
            initialDigits={phoneDigits}
            existingNumbers={existingNumbers}
            isKeyboardActive
            onSubmitPhone={handleSubmitForgotPhone}
            onGoToLogin={handleGoToLogin}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'forgot_otp':
        return (
          <OtpVerificationScreen
            phoneDigits={pendingOtpSession?.phoneDigits || phoneDigits}
            expectedCode={pendingOtpSession?.otpCode || expectedOtp}
            previousCodes={pendingOtpSession?.previousCodes || []}
            resendAvailableAt={pendingOtpSession?.resendAvailableAt || 0}
            otpExpiresAt={pendingOtpSession?.otpExpiresAt || 0}
            otpSendNonce={otpSendNonce}
            initialShowSmsBanner={otpInitialShowSms}
            initialExpiredReason={otpInitialExpiredReason}
            failedAttempts={pendingOtpSession?.failedAttempts || 0}
            onFailedAttempt={handleOtpFailedAttempt}
            onInvalidateOtp={handleInvalidateOtp}
            onVerified={handleForgotOtpVerified}
            onEditPhone={() => handleEditPhoneFromOtp('forgot')}
            onResendCode={handleResendOtp}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'forgot_secret':
        if (!otpVerified) {
          return (
            <PhoneRegisterScreen
              mode="reset"
              initialDigits={phoneDigits}
              existingNumbers={existingNumbers}
              isKeyboardActive
              onSubmitPhone={handleSubmitForgotPhone}
              onGoToLogin={handleGoToLogin}
              topInset={topInset}
              bottomInset={bottomInset}
            />
          );
        }
        return (
          <SecretCodeScreen
            mode="reset"
            onComplete={handleForgotSecretComplete}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'register_phone':
        return (
          <PhoneRegisterScreen
            initialDigits={phoneDigits}
            existingNumbers={existingNumbers}
            isKeyboardActive
            onSubmitPhone={handleSubmitPhone}
            onGoToLogin={handleGoToLogin}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'register_otp':
        return (
          <OtpVerificationScreen
            phoneDigits={pendingOtpSession?.phoneDigits || phoneDigits}
            expectedCode={pendingOtpSession?.otpCode || expectedOtp}
            previousCodes={pendingOtpSession?.previousCodes || []}
            resendAvailableAt={pendingOtpSession?.resendAvailableAt || 0}
            otpExpiresAt={pendingOtpSession?.otpExpiresAt || 0}
            otpSendNonce={otpSendNonce}
            initialShowSmsBanner={otpInitialShowSms}
            initialExpiredReason={otpInitialExpiredReason}
            failedAttempts={pendingOtpSession?.failedAttempts || 0}
            onFailedAttempt={handleOtpFailedAttempt}
            onInvalidateOtp={handleInvalidateOtp}
            onVerified={handleOtpVerified}
            onEditPhone={() => handleEditPhoneFromOtp('register')}
            onResendCode={handleResendOtp}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'register_secret':
        if (!otpVerified) {
          return (
            <PhoneRegisterScreen
              initialDigits={phoneDigits}
              existingNumbers={existingNumbers}
              isKeyboardActive
              onSubmitPhone={handleSubmitPhone}
              onGoToLogin={handleGoToLogin}
              topInset={topInset}
              bottomInset={bottomInset}
            />
          );
        }
        return (
          <SecretCodeScreen
            onComplete={handleSecretCodeComplete}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'add_meter':
        return (
          <AddMeterScreen
            showSkip={!hasSeenInitialAddMeter && !addMeterReturnToHome}
            existingMeters={meters}
            onBack={handleBackFromAddMeter}
            onSkip={handleSkipAddMeter}
            onAddMeter={handleAddMeter}
            onOpenExistingMeter={handleOpenExistingMeter}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'recharge': {
        const activeMeter =
          rechargeMeterOverride ||
          meters.find((m) => m.id === selectedMeterId) ||
          meters[0];
        return (
          <RechargeScreen
            meter={activeMeter}
            onBack={() => {
              setRechargeMeterOverride(null);
              setRoute('home');
            }}
            onConfirmPayment={handleStartPayment}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );
      }

      case 'wave_unlock':
        return (
          <WaveUnlockScreen
            onUnlocked={handleWaveUnlocked}
            onCancel={() => setRoute('recharge')}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'wave_pay':
        return (
          <WavePayScreen
            meter={pendingPayment?.meter}
            amount={pendingPayment?.amount || 5000}
            onBack={() => setRoute('recharge')}
            onPaySuccess={() => handleStartProcessing('success')}
            onPayTransmissionError={() => handleStartProcessing('error')}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'recharge_processing':
        return (
          <RechargeProcessingScreen
            meter={pendingPayment?.meter}
            amount={pendingPayment?.amount || 5000}
            methodLabel={pendingPayment?.methodLabel || 'Wave'}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'recharge_success':
        return (
          <RechargeSuccessScreen
            receipt={lastReceipt}
            onBackHome={() => setRoute('home')}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'recharge_error':
        return (
          <RechargeTransmissionErrorScreen
            receipt={lastReceipt}
            onRetry={handleRetryTransmission}
            onBackHome={() => setRoute('home')}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'notifications':
        return (
          <NotificationsScreen
            notifications={notifications}
            onBack={() => setRoute('home')}
            onOpenSettings={() => setRoute('settings')}
            onMarkAllRead={() =>
              setNotifications((prev) =>
                prev.map((n) => ({ ...n, unread: false }))
              )
            }
            onMarkOneRead={(id) =>
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
              )
            }
            onHideNotification={(id) =>
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, hidden: true } : n))
              )
            }
            onPressRechargeAction={handleNotificationRecharge}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'settings':
        return (
          <SettingsScreen
            biometricEnabled={biometricEnabled}
            onToggleBiometric={setBiometricEnabled}
            remindersEnabled={remindersEnabled}
            onToggleReminders={setRemindersEnabled}
            primaryMeter={
              meters.find((m) => m.id === selectedMeterId) || meters[0] || null
            }
            passwordUpdatedLabel={passwordUpdatedLabel}
            onChangePasswordPress={() => setRoute('change_password')}
            onLogout={() => setRoute('login')}
            onSelectTab={handleSelectTab}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'change_password':
        return (
          <ChangePasswordScreen
            currentPassword={userPassword}
            onBack={() => setRoute('settings')}
            onPasswordChanged={(nextPwd) => {
              setUserPassword(nextPwd);
              setPasswordUpdatedLabel('Modifié à l’instant');
              setRoute('settings');
            }}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'activity':
        return (
          <ActivityScreen
            meters={meters}
            transactions={transactions}
            onSelectTab={handleSelectTab}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'meters':
        return (
          <MetersListScreen
            meters={meters}
            transactions={transactions}
            onSelectMeterDetail={(m) => handleOpenMeterDetail(m, 'meters')}
            onAddMeterPress={handleOpenAddMeterFromHome}
            onSelectTab={handleSelectTab}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'meter_detail': {
        const activeMeter =
          meters.find((m) => m.id === selectedMeterId) || meters[0];
        return (
          <MeterDetailScreen
            meter={activeMeter}
            onBack={() => setRoute(meterDetailBackRoute || 'meters')}
            onEditPress={() => setRoute('edit_meter')}
            onConfirmRemove={handleRemoveMeter}
            onRechargePress={handleOpenRecharge}
            onEmergencyCreditPress={handleOpenEmergencyCredit}
            onConsultInfoPress={(m) => {
              if (m?.id) setSelectedMeterId(m.id);
              setRoute('meter_info');
            }}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );
      }

      case 'meter_info': {
        const activeMeter =
          meters.find((m) => m.id === selectedMeterId) || meters[0];
        return (
          <MeterInfoScreen
            meter={activeMeter}
            transactions={transactions}
            onBack={() => setRoute('meter_detail')}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );
      }

      case 'edit_meter': {
        const activeMeter =
          meters.find((m) => m.id === selectedMeterId) || meters[0];
        return (
          <EditMeterScreen
            meter={activeMeter}
            existingMeters={meters}
            onBack={() => setRoute('meter_detail')}
            onSave={handleSaveMeterEdit}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );
      }

      case 'emergency_credit': {
        const activeMeter =
          meters.find((m) => m.id === selectedMeterId) ||
          emergencyTargetMeter ||
          meters[0];
        return (
          <EmergencyCreditScreen
            meter={activeMeter}
            onBack={() => setRoute('meter_detail')}
            onConfirmRequest={(m) => handleStartEmergencyProcessing(m, false)}
            onConfirmForceError={(m) => handleStartEmergencyProcessing(m, true)}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );
      }

      case 'emergency_credit_processing': {
        const activeMeter =
          emergencyTargetMeter ||
          meters.find((m) => m.id === selectedMeterId) ||
          meters[0];
        return (
          <EmergencyCreditProcessingScreen
            meter={activeMeter}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );
      }

      case 'emergency_credit_success':
        return (
          <EmergencyCreditSuccessScreen
            receipt={lastEmergencyReceipt}
            onBackHome={() => {
              setHomeInitialSearch('');
              setRoute('home');
            }}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'emergency_credit_error': {
        const activeMeter =
          emergencyTargetMeter ||
          meters.find((m) => m.id === selectedMeterId) ||
          meters[0];
        return (
          <EmergencyCreditErrorScreen
            meter={activeMeter}
            onBack={() => setRoute('emergency_credit')}
            onRetry={() => setRoute('emergency_credit')}
            onBackHome={() => {
              setHomeInitialSearch('');
              setRoute('home');
            }}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );
      }

      case 'transaction_search':
        return (
          <TransactionSearchScreen
            meters={meters}
            transactions={transactions}
            initialQuery={homeInitialSearch}
            onBack={() => {
              setHomeInitialSearch('');
              setRoute('home');
            }}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );

      case 'home':
      default:
        if (meters.length === 0) {
          return (
            <HomeEmptyScreen
              onAddFirstMeter={handleOpenAddMeterFromHome}
              onSelectTab={handleSelectTab}
              topInset={topInset}
              bottomInset={bottomInset}
            />
          );
        }
        return (
          <HomeWithMeterScreen
            meters={meters}
            transactions={transactions}
            selectedMeterId={selectedMeterId}
            unreadNotificationsCount={
              notifications.filter((n) => !n.hidden && n.unread).length
            }
            onSelectMeter={setSelectedMeterId}
            onOpenMeterDetail={(m) => handleOpenMeterDetail(m, 'home')}
            onAddMeterPress={handleOpenAddMeterFromHome}
            onRechargePress={handleOpenRecharge}
            onNotificationsPress={() => setRoute('notifications')}
            onOpenTransactionSearch={() => {
              setHomeInitialSearch('');
              setRoute('transaction_search');
            }}
            onSelectTab={handleSelectTab}
            topInset={topInset}
            bottomInset={bottomInset}
          />
        );
    }
  };

  const screenBgColor = isSplash
    ? '#0047ab'
    : isWhiteWaveScreen
      ? '#ffffff'
      : '#f5f7fa';

  const renderedScreen = (
    <ScreenTransitionView
      routeKey={route}
      transition={routeTransition}
      backgroundColor={screenBgColor}
    >
      {renderScreen()}
    </ScreenTransitionView>
  );

  if (isWebDesktop) {
    return (
      <View style={styles.webBackdrop}>
        <StatusBar style="light" />
        <View style={styles.webToolbar}>
          <Pressable onPress={handleResetFlow} style={styles.webResetBtn}>
            <Text style={styles.webResetText}>Rejouer depuis le début</Text>
          </Pressable>
        </View>
        <View style={styles.phoneFrame}>{renderedScreen}</View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.mobileRoot,
        {
          backgroundColor: isSplash
            ? '#0047ab'
            : isWhiteWaveScreen
              ? '#ffffff'
              : '#f5f7fa',
        },
      ]}
    >
      <StatusBar style={isSplash ? 'light' : 'dark'} />
      {renderedScreen}
    </View>
  );
}

function resolveSafeWebPath(rawPathname) {
  const normalized = normalizePathname(rawPathname);
  if (isProtectedAdminPath(normalized) && !isAdminAuthenticated()) {
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState({}, '', '/');
    }
    return '/';
  }
  return normalized;
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_700Bold,
    PlusJakartaSans_300Light,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  const [webPath, setWebPath] = useState(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return '/';
    return resolveSafeWebPath(window.location.pathname);
  });

  const navigateWebPath = useCallback((nextPath, options = {}) => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const target = resolveSafeWebPath(nextPath);
    const current = normalizePathname(window.location.pathname);
    if (current !== target) {
      if (options.replace) {
        window.history.replaceState({}, '', target);
      } else {
        window.history.pushState({}, '', target);
      }
    }
    setWebPath(target);
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
    const handlePopState = () => {
      setWebPath(resolveSafeWebPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isAdminRoute = Platform.OS === 'web' && isAdminPortalPath(webPath);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.title = isAdminRoute
      ? 'WoyofalConnect • Portail Administrateur SENELEC'
      : 'WoyofalConnect';
  }, [isAdminRoute]);

  if (!fontsLoaded) {
    return (
      <View
        style={[
          styles.loadingFallback,
          isAdminRoute && { backgroundColor: '#0A2463' },
        ]}
      >
        <StatusBar style="light" />
      </View>
    );
  }

  if (isAdminRoute) {
    return (
      <SafeAreaProvider>
        <AdminPortalApp currentPath={webPath} onNavigate={navigateWebPath} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingFallback: {
    flex: 1,
    backgroundColor: '#0047ab',
  },
  mobileRoot: {
    flex: 1,
  },
  webBackdrop: {
    flex: 1,
    minHeight: '100%',
    backgroundColor: '#0b1220',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
    gap: 14,
  },
  webToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webResetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 183, 3, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 183, 3, 0.4)',
  },
  webResetText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: '#ffb703',
  },
  phoneFrame: {
    width: 390,
    height: 844,
    borderRadius: 40,
    overflow: 'hidden',
    borderWidth: 6,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
});
