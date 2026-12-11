export const SENEGAL_MOBILE_PREFIXES = ['70', '71', '75', '76', '77', '78'];

export function isValidSenegalPhone(digits = '') {
  const clean = String(digits).replace(/\D/g, '');
  return /^(70|71|75|76|77|78)\d{7}$/.test(clean);
}

export function hasInvalidSenegalPrefix(digits = '') {
  const clean = String(digits).replace(/\D/g, '');
  if (clean.length === 0) return false;
  if (clean.length === 1) return clean[0] !== '7';
  return !SENEGAL_MOBILE_PREFIXES.includes(clean.slice(0, 2));
}

export function formatSenegalPhone(digits = '') {
  const clean = String(digits).replace(/\D/g, '').slice(0, 9);
  const parts = [];
  if (clean.length > 0) parts.push(clean.slice(0, 2));
  if (clean.length > 2) parts.push(clean.slice(2, 5));
  if (clean.length > 5) parts.push(clean.slice(5, 7));
  if (clean.length > 7) parts.push(clean.slice(7, 9));
  return parts.join(' ');
}

export function formatMeterNumber(raw = '') {
  const digits = String(raw).replace(/\D/g, '').slice(0, 11);
  const parts = [];
  if (digits.length > 0) parts.push(digits.slice(0, 4));
  if (digits.length > 4) parts.push(digits.slice(4, 8));
  if (digits.length > 8) parts.push(digits.slice(8, 11));
  return parts.join(' ');
}

export function formatFcfa(value) {
  const num = Number(value) || 0;
  return String(Math.round(num)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
