// Utilitaires d'export CSV / Reçu HTML basés uniquement sur les données réelles saisies par les utilisateurs.

export function exportDashboardCsvReport(transactions = []) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  const header = ['Référence', 'Téléphone', 'N° Compteur', 'Opérateur', 'Montant', 'Statut'];
  const rows = transactions.map((tx) => [
    tx.id,
    tx.phone,
    tx.meterNumber,
    tx.operator,
    tx.amount,
    tx.status,
  ]);
  const csvLines = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
    .join('\n');

  const blob = new Blob([`\uFEFF${csvLines}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `woyofalconnect-rapport-admin-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function exportTransactionsCsvReport(transactions = []) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  const header = [
    'Référence',
    'Client',
    'N° Compteur',
    'Opérateur',
    'Montant',
    'Énergie',
    'Statut',
    'Date & Heure',
    'Token 20 chiffres',
  ];
  const rows = transactions.map((tx) => [
    tx.id,
    tx.phone,
    tx.meterNumber,
    tx.operator,
    tx.amount,
    tx.kwh,
    tx.status,
    tx.dateLabel,
    tx.token,
  ]);
  const csvLines = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
    .join('\n');

  const blob = new Blob([`\uFEFF${csvLines}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `woyofalconnect-transactions-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function downloadTransactionReceipt(tx) {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !tx) {
    return false;
  }

  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>Reçu ${tx.id} — WoyofalConnect SENELEC</title>
<style>
  body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; background: #F5F7FA; color: #0A2463; padding: 32px; }
  .sheet { max-width: 560px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px; padding: 32px; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #E2E8F0; padding-bottom: 16px; margin-bottom: 20px; }
  .brand { font-size: 18px; font-weight: 700; color: #0A2463; }
  .sub { font-size: 12px; color: #64748B; }
  .pill { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #E8F0FE; color: #0047AB; }
  .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #F1F5F9; font-variant-numeric: tabular-nums; }
  .label { color: #64748B; font-size: 13px; }
  .val { font-weight: 600; font-size: 14px; }
  .token { margin-top: 20px; background: #F5F7FA; border: 1px solid #E2E8F0; border-radius: 10px; padding: 14px; }
  .token-code { font-size: 18px; font-weight: 700; letter-spacing: 1px; font-variant-numeric: tabular-nums; margin-top: 6px; }
  .footer { margin-top: 24px; font-size: 11px; color: #64748B; text-align: center; }
</style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">WoyofalConnect • SENELEC</div>
        <div class="sub">Reçu officiel Back-Office Administrateur</div>
      </div>
      <span class="pill">${tx.status}</span>
    </div>
    <div class="row"><span class="label">Référence</span><span class="val">${tx.id}</span></div>
    <div class="row"><span class="label">Client</span><span class="val">${tx.phone}</span></div>
    <div class="row"><span class="label">N° Compteur</span><span class="val">${tx.meterNumber}</span></div>
    <div class="row"><span class="label">Opérateur</span><span class="val">${tx.operator}</span></div>
    <div class="row"><span class="label">Montant</span><span class="val">${tx.amount} • ${tx.kwh}</span></div>
    <div class="row"><span class="label">Date & Heure</span><span class="val">${tx.dateLabel}</span></div>
    <div class="row"><span class="label">Contrôle anti-double paiement</span><span class="val">${tx.antiDoublePayment}</span></div>
    <div class="token">
      <div class="label">Token 20 chiffres</div>
      <div class="token-code">${tx.token}</div>
    </div>
    <div class="footer">© 2026 SENELEC • WoyofalConnect Admin — Document généré électroniquement</div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `recu-${tx.id.replace('#', '')}.html`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function exportMetersCsvReport(meters = []) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  const header = ['N° Compteur', 'Comptes liés', 'Numéros associés', 'Solde / Urgence', 'Statut'];
  const rows = meters.map((m) => [
    m.meterNumber,
    m.linkedAccounts.length,
    m.linkedAccounts.join(' | '),
    m.balanceDisplay,
    m.status,
  ]);
  const csvLines = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
    .join('\n');

  const blob = new Blob([`\uFEFF${csvLines}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `woyofalconnect-parc-compteurs-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
