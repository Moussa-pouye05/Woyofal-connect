/**
 * Règles métier de statut compteur et seuils de notifications crédit faible
 * - kWh > 30       -> Suffisant (vert)
 * - 15 <= kWh <= 30 -> Faible (jaune/ambre)
 * - kWh < 15       -> Très faible (rouge)
 *
 * Notifications progressives par paliers :
 * - 1ère notification à <= 15 kWh
 * - 2ème notification à <= 10 kWh
 * - 3ème notification à <= 5 kWh
 */

export const SUFFICIENT_MIN_KWH = 30;
export const VERY_LOW_MAX_KWH = 15;

export const LOW_CREDIT_NOTIFICATION_STAGES = [
  {
    stage: 1,
    threshold: 15,
    title: 'Crédit faible (15 kWh)',
    severity: 'warning',
    buildDescription: (meterName, balance) =>
      `${meterName} · Votre solde est à ${balance} kWh. Pensez à recharger.`,
  },
  {
    stage: 2,
    threshold: 10,
    title: 'Crédit très faible (10 kWh)',
    severity: 'warning',
    buildDescription: (meterName, balance) =>
      `${meterName} · Votre solde est à ${balance} kWh. Recharge recommandée rapidement.`,
  },
  {
    stage: 3,
    threshold: 5,
    title: 'Crédit critique (5 kWh)',
    severity: 'critical',
    buildDescription: (meterName, balance) =>
      `${meterName} · Solde critique à ${balance} kWh. Coupure imminente, rechargez maintenant.`,
  },
];

export function parseKwh(balance) {
  return parseFloat(String(balance ?? '0').replace(',', '.')) || 0;
}

export function getMeterStatusInfo(balance) {
  const kwh = parseKwh(balance);

  if (kwh > SUFFICIENT_MIN_KWH) {
    return {
      level: 'sufficient',
      label: 'Suffisant',
      isLow: false,
      isCritical: false,
      kwh,
    };
  }

  if (kwh >= VERY_LOW_MAX_KWH) {
    return {
      level: 'low',
      label: 'Faible',
      isLow: true,
      isCritical: false,
      kwh,
    };
  }

  return {
    level: 'very_low',
    label: 'Très faible',
    isLow: true,
    isCritical: true,
    kwh,
  };
}

export function getTriggeredLowCreditStages(balance) {
  const kwh = parseKwh(balance);
  return LOW_CREDIT_NOTIFICATION_STAGES.filter((s) => kwh <= s.threshold);
}
