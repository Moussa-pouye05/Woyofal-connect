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
