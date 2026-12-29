import { Platform } from 'react-native';

const CLIENT_STORAGE_KEY = 'woyofalconnect_state_v1';

function parseKwhNumber(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const cleaned = String(value || '0')
    .replace(/[^\d,.-]/g, '')
    .replace(',', '.');
  const num = Number.parseFloat(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export function formatSpacedNumber(num, decimals = 0) {
  const safe = Number.isFinite(num) ? num : 0;
  const fixed = decimals > 0 ? safe.toFixed(decimals) : String(Math.round(safe));
  const [intPart, decPart] = fixed.split('.');
  const spacedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return decPart !== undefined ? `${spacedInt},${decPart}` : spacedInt;
}

export function formatSenegalPhone(digits) {
  const clean = String(digits || '').replace(/\D/g, '');
  if (!clean) return '';
  const local = clean.startsWith('221') ? clean.slice(3) : clean;
  if (local.length === 9) {
    return `+221 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`;
  }
  return `+221 ${local}`;
}

function generateDemoToken20() {
  const groups = [];
  for (let i = 0; i < 5; i += 1) {
    groups.push(String(Math.floor(1000 + Math.random() * 9000)));
  }
  return groups.join(' ');
}

export function readRawClientState() {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.localStorage) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(CLIENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeRawClientState(nextState) {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  try {
    window.localStorage.setItem(CLIENT_STORAGE_KEY, JSON.stringify(nextState));
    return true;
  } catch {
    return false;
  }
}

function mapClientTransactionToAdmin(tx, clientPhone, index) {
  const rawId = String(tx.id || tx.referenceId || `TX-${index + 1}`);
  const id = rawId.startsWith('#') ? rawId : `#${rawId}`;
  const amountRaw = Number(tx.amount) || 0;
  const kwhNum = parseKwhNumber(tx.kwhAdded || (amountRaw > 0 ? amountRaw * 0.0077 : 0));
  const kwhFormatted = `${formatSpacedNumber(kwhNum, 1)} kWh`;
  const operator = tx.methodLabel || 'Wave';

  let status = 'Crédit chargé';
  let statusType = 'success';
  if (tx.type === 'emergency') {
    status = 'Mode secours';
    statusType = 'warning';
  } else if (tx.status === 'pending' && tx.manualToken) {
    status = 'Token disponible';
    statusType = 'info';
  } else if (tx.status === 'pending') {
    status = 'Transmission en cours';
    statusType = 'info';
  } else if (tx.status === 'error' || tx.status === 'failed') {
    status = 'Échec';
    statusType = 'error';
  }

  return {
    rawId: tx.id,
    id,
    phone: tx.phone || clientPhone || '—',
    meterId: tx.meterId || null,
    meterNumber: tx.meterFormattedNumber || tx.meterNumber || '—',
    operator,
    amount: `${formatSpacedNumber(amountRaw)} FCFA`,
    amountRaw,
    kwh: kwhFormatted,
    kwhNum,
    status,
    statusType,
    dateLabel: tx.dateLabel || "Aujourd'hui",
    periodBucket: 'today',
    antiDoublePayment: 'Vérifié',
    token: tx.manualToken || tx.token || '—',
    createdAt: tx.createdAt || Date.now(),
  };
}

function mapClientMeterToAdmin(meter, clientPhone, index) {
  const balanceKwh = parseKwhNumber(meter.balance);
  const isEmergency = Boolean(meter.hasActiveEmergencyCredit);

  let status = 'Suffisant';
  let statusType = 'success';
  let balanceDisplay = `${formatSpacedNumber(balanceKwh, 1)} kWh`;

  if (isEmergency) {
    status = "Crédit d'urgence";
    statusType = 'warning';
    balanceDisplay = `${formatSpacedNumber(balanceKwh, 1)} kWh (Urgence)`;
  } else if (balanceKwh > 30) {
    status = 'Suffisant';
    statusType = 'success';
  } else if (balanceKwh >= 15) {
    status = 'Faible';
    statusType = 'error';
  } else {
    status = 'Insuffisant';
    statusType = 'warning';
  }

  const linkedAccounts = Array.isArray(meter.linkedAccounts)
    ? meter.linkedAccounts
    : clientPhone
      ? [clientPhone]
      : [];

  return {
    id: meter.id || `meter-${index + 1}`,
    meterNumber: meter.formattedNumber || meter.number || '—',
    name: meter.name || '',
    balanceDisplay,
    balanceKwh,
    status,
    statusType,
    hasActiveEmergencyCredit: isEmergency,
    updatedOrder: index + 1,
    linkedAccounts,
  };
}

function buildWeeklySeries(transactions) {
  const dayLabels = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];
  const totalsFcfa = [0, 0, 0, 0, 0, 0, 0];
  const totalsKwh = [0, 0, 0, 0, 0, 0, 0];

  transactions.forEach((tx) => {
    const dt = new Date(tx.createdAt || Date.now());
    const jsDay = dt.getDay(); // 0=Sun..6=Sat
    const idx = jsDay === 0 ? 6 : jsDay - 1;
    totalsFcfa[idx] += tx.amountRaw;
    totalsKwh[idx] += tx.kwhNum;
  });

  const maxFcfa = Math.max(...totalsFcfa, 0);
  const scaleMax = maxFcfa > 0 ? Math.ceil(maxFcfa / 5000) * 5000 : 15000;
  const formatTick = (val) => {
    if (val === 0) return '0';
    if (val >= 1000000) return `${(val / 1000000).toFixed(1).replace('.0', '')}M FCFA`;
    if (val >= 1000) return `${Math.round(val / 1000)}k FCFA`;
    return `${val} FCFA`;
  };

  const todayJsDay = new Date().getDay();
  const todayIdx = todayJsDay === 0 ? 6 : todayJsDay - 1;

  return {
    title: 'Évolution des recharges (7 jours)',
    yTicks: [
      formatTick(scaleMax),
      formatTick(Math.round((scaleMax * 2) / 3)),
      formatTick(Math.round(scaleMax / 3)),
      '0',
    ],
    maxValue: scaleMax,
    hasData: maxFcfa > 0,
    defaultSelectedIndex: todayIdx,
    items: dayLabels.map((label, idx) => ({
      label,
      primary: totalsFcfa[idx],
      secondary: 0,
      formattedAmount: `${formatSpacedNumber(totalsFcfa[idx])} FCFA`,
      kwh: `${formatSpacedNumber(totalsKwh[idx], 1)} kWh`,
    })),
  };
}

function buildMonthlySeries(transactions) {
  const weekLabels = ['Sem. 1', 'Sem. 2', 'Sem. 3', 'Sem. 4'];
  const totalsFcfa = [0, 0, 0, 0];
  const totalsKwh = [0, 0, 0, 0];

  transactions.forEach((tx) => {
    const dt = new Date(tx.createdAt || Date.now());
    const weekIdx = Math.min(3, Math.floor((dt.getDate() - 1) / 7));
    totalsFcfa[weekIdx] += tx.amountRaw;
    totalsKwh[weekIdx] += tx.kwhNum;
  });

  const maxFcfa = Math.max(...totalsFcfa, 0);
  const scaleMax = maxFcfa > 0 ? Math.ceil(maxFcfa / 10000) * 10000 : 30000;
  const formatTick = (val) => {
    if (val === 0) return '0';
    if (val >= 1000000) return `${(val / 1000000).toFixed(1).replace('.0', '')}M FCFA`;
    if (val >= 1000) return `${Math.round(val / 1000)}k FCFA`;
    return `${val} FCFA`;
  };

  const currentWeekIdx = Math.min(3, Math.floor((new Date().getDate() - 1) / 7));

  return {
    title: 'Évolution des recharges (30 jours)',
    yTicks: [
      formatTick(scaleMax),
      formatTick(Math.round((scaleMax * 2) / 3)),
      formatTick(Math.round(scaleMax / 3)),
      '0',
    ],
    maxValue: scaleMax,
    hasData: maxFcfa > 0,
    defaultSelectedIndex: currentWeekIdx,
    items: weekLabels.map((label, idx) => ({
      label,
      primary: totalsFcfa[idx],
      secondary: 0,
      formattedAmount: `${formatSpacedNumber(totalsFcfa[idx])} FCFA`,
      kwh: `${formatSpacedNumber(totalsKwh[idx], 1)} kWh`,
    })),
  };
}

function buildOperatorDistribution(transactions) {
  const buckets = {
    wave: { id: 'wave', label: 'Wave', color: '#0047AB', count: 0, volume: 0 },
    orange_money: {
      id: 'orange_money',
      label: 'Orange Money',
      color: '#FFB703',
      count: 0,
      volume: 0,
    },
    yas: { id: 'yas', label: 'Yas', color: '#64748B', count: 0, volume: 0 },
  };

  let totalMatched = 0;
  transactions.forEach((tx) => {
    const op = String(tx.operator || '').toLowerCase();
    if (op.includes('wave')) {
      buckets.wave.count += 1;
      buckets.wave.volume += tx.amountRaw;
      totalMatched += 1;
    } else if (op.includes('orange')) {
      buckets.orange_money.count += 1;
      buckets.orange_money.volume += tx.amountRaw;
      totalMatched += 1;
    } else if (op.includes('yas') || op.includes('free')) {
      buckets.yas.count += 1;
      buckets.yas.volume += tx.amountRaw;
      totalMatched += 1;
    }
  });

  const segments = Object.values(buckets).map((b) => ({
    id: b.id,
    label: b.label,
    color: b.color,
    count: b.count,
    percentage: totalMatched > 0 ? Math.round((b.count / totalMatched) * 100) : 0,
    volume: `${formatSpacedNumber(b.volume)} FCFA`,
  }));

  return {
    hasData: totalMatched > 0,
    centerLabel: 'Total',
    centerValue: totalMatched > 0 ? '100 %' : '0 %',
    segments,
  };
}

export function buildLiveAdminSnapshot() {
  const raw = readRawClientState();
  const clientPhone = formatSenegalPhone(raw?.phoneDigits || '');
  const rawMeters = Array.isArray(raw?.meters) ? raw.meters : [];
  const rawTransactions = Array.isArray(raw?.transactions) ? raw.transactions : [];
  const rawNotifications = Array.isArray(raw?.notifications) ? raw.notifications : [];

  const transactions = rawTransactions.map((tx, idx) =>
    mapClientTransactionToAdmin(tx, clientPhone, idx)
  );
  const meters = rawMeters.map((m, idx) =>
    mapClientMeterToAdmin(m, clientPhone, idx)
  );

  const totalVolumeFcfa = transactions.reduce((acc, tx) => acc + tx.amountRaw, 0);
  const totalEnergyKwh = transactions.reduce((acc, tx) => acc + tx.kwhNum, 0);
  const loadedCount = transactions.filter((tx) => tx.statusType === 'success').length;
  const failedOrPendingCount = transactions.filter(
    (tx) => tx.statusType === 'error' || tx.statusType === 'info'
  ).length;
  const autoRate =
    transactions.length > 0
      ? `${formatSpacedNumber((loadedCount / transactions.length) * 100, 1)} % automatique`
      : '0 % automatique';

  const activeMetersCount = meters.filter((m) => m.linkedAccounts.length > 0).length;
  const emergencyMetersCount = meters.filter((m) => m.hasActiveEmergencyCredit).length;
  const connectedRate =
    meters.length > 0
      ? `${formatSpacedNumber((activeMetersCount / meters.length) * 100, 1)} % connectés`
      : '0 % connectés';

  const notifications = rawNotifications.slice(0, 6).map((n, idx) => ({
    id: n.id || `admin-notif-${idx}`,
    title: n.title || 'Alerte WoyofalConnect',
    message: n.description || '',
    time: n.timeLabel || "À l'instant",
    type:
      n.type === 'emergency' || n.type === 'alert'
        ? 'warning'
        : n.type === 'error'
          ? 'error'
          : 'info',
  }));

  return {
    transactions,
    meters,
    notifications,
    dashboardKpis: {
      volumeJour: {
        title: 'Volume rechargé (jour)',
        value: formatSpacedNumber(totalVolumeFcfa),
        unit: 'FCFA',
        secondary:
          transactions.length > 0
            ? `${transactions.length} opération${transactions.length > 1 ? 's' : ''} enregistrée${transactions.length > 1 ? 's' : ''}`
            : 'Aucune opération',
      },
      energieDistribuee: {
        title: 'Énergie distribuée',
        value: formatSpacedNumber(totalEnergyKwh, totalEnergyKwh % 1 === 0 ? 0 : 1),
        unit: 'kWh',
        secondary: 'Consommation estimée',
      },
    },
    transactionsKpis: {
      totalJour: {
        label: 'Transactions (jour)',
        value: formatSpacedNumber(transactions.length),
        secondary:
          transactions.length > 0 ? 'Synchronisation en direct' : 'Aucune opération',
      },
      creditsCharges: {
        label: 'Crédits chargés',
        value: formatSpacedNumber(loadedCount),
        secondary: autoRate,
      },
      echecsAttente: {
        label: 'Échecs & Attente',
        value: formatSpacedNumber(failedOrPendingCount),
        secondary:
          failedOrPendingCount > 0
            ? `${failedOrPendingCount} à traiter`
            : 'Aucun incident',
        hasAlert: failedOrPendingCount > 0,
      },
    },
    metersKpis: {
      enregistres: {
        label: 'Compteurs enregistrés',
        value: formatSpacedNumber(meters.length),
        secondary: meters.length > 0 ? 'Parc synchronisé' : 'Aucun compteur',
      },
      actifs: {
        label: 'Compteurs actifs',
        value: formatSpacedNumber(activeMetersCount),
        secondary: connectedRate,
      },
      urgenceActif: {
        label: "Crédit d'urgence actif",
        value: formatSpacedNumber(emergencyMetersCount),
        secondary:
          emergencyMetersCount > 0
            ? `${emergencyMetersCount} en cours`
            : 'Aucun en cours',
        hasAlert: emergencyMetersCount > 0,
      },
    },
    charts: {
      semaine: buildWeeklySeries(transactions),
      mois: buildMonthlySeries(transactions),
      operators: buildOperatorDistribution(transactions),
    },
  };
}

export function retryAdminTransactionInClientStore(txRawId) {
  const raw = readRawClientState();
  if (!raw || !Array.isArray(raw.transactions)) return null;

  let updatedToken = null;
  let creditedMeterId = null;
  let kwhToCredit = 0;

  const nextTransactions = raw.transactions.map((tx) => {
    if (tx.id !== txRawId) return tx;
    const token = tx.manualToken || tx.token || generateDemoToken20();
    updatedToken = token;
    creditedMeterId = tx.meterId;
    const amountRaw = Number(tx.amount) || 0;
    const wasAlreadyLoaded = tx.status === 'success';
    if (!wasAlreadyLoaded && amountRaw > 0) {
      kwhToCredit = Number((amountRaw * 0.0077).toFixed(1));
    }
    return {
      ...tx,
      status: 'success',
      manualToken: token,
      kwhAdded: tx.kwhAdded || String(kwhToCredit || Number((amountRaw * 0.0077).toFixed(1))).replace('.', ','),
    };
  });

  const nextMeters = Array.isArray(raw.meters)
    ? raw.meters.map((m) => {
        if (!creditedMeterId || m.id !== creditedMeterId || kwhToCredit <= 0) return m;
        const current = parseKwhNumber(m.balance);
        const nextVal = current + kwhToCredit;
        return {
          ...m,
          balance: nextVal.toFixed(1).replace('.', ','),
          hasActiveEmergencyCredit: false,
        };
      })
    : [];

  writeRawClientState({
    ...raw,
    transactions: nextTransactions,
    meters: nextMeters,
  });

  return { token: updatedToken };
}

export function revokeMeterAccountInClientStore(meterId, phoneToRevoke) {
  const raw = readRawClientState();
  if (!raw || !Array.isArray(raw.meters)) return false;

  const clientPhone = formatSenegalPhone(raw.phoneDigits || '');
  const nextMeters = raw.meters.map((m) => {
    if (m.id !== meterId) return m;
    const existing = Array.isArray(m.linkedAccounts)
      ? m.linkedAccounts
      : clientPhone
        ? [clientPhone]
        : [];
    return {
      ...m,
      linkedAccounts: existing.filter((p) => p !== phoneToRevoke),
    };
  });

  return writeRawClientState({
    ...raw,
    meters: nextMeters,
  });
}

export function subscribeLiveAdminSnapshot(onChange) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return () => {};
  }

  const notify = () => onChange(buildLiveAdminSnapshot());
  const handleStorage = (event) => {
    if (!event || event.key === CLIENT_STORAGE_KEY || event.key === null) {
      notify();
    }
  };
  const handleFocus = () => notify();

  window.addEventListener('storage', handleStorage);
  window.addEventListener('focus', handleFocus);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener('focus', handleFocus);
  };
}
