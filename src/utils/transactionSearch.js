import { formatFcfa } from './formatters';

export function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesTransaction(tx, rawQuery) {
  const q = normalizeSearchText(rawQuery);
  if (!q) return true;

  const formattedAmount = formatFcfa(tx.amount);
  const meterDigits = String(tx.meterFormattedNumber ?? '').replace(/\D/g, '');
  const fields = [
    tx.meterName,
    tx.methodLabel,
    tx.dateLabel,
    tx.amount,
    formattedAmount,
    `${tx.amount} fcfa`,
    `${formattedAmount} fcfa`,
    tx.meterFormattedNumber,
    meterDigits,
    tx.kwhAdded ? `${tx.kwhAdded} kwh` : '',
    tx.type === 'emergency' ? 'depannage credit urgence' : 'recharge',
    tx.transactionId,
    tx.referenceId,
    tx.id,
  ]
    .map(normalizeSearchText)
    .filter(Boolean);

  const hay = fields.join(' | ');
  if (hay.includes(q)) return true;

  const normalizedTokens = q
    .replace(/(\d)\s+(?=\d)/g, '$1')
    .split(' ')
    .filter(Boolean);

  return normalizedTokens.every((token) => hay.includes(token));
}
