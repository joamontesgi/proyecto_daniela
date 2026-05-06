export function todayIso() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export function formatDate(value) {
  if (!value) return '—';
  try {
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  } catch {
    return String(value);
  }
}

export function yesNo(v) {
  return v ? 'Sí' : 'No';
}

export const IC_LABELS = {
  A: 'A — Riesgo de IC',
  B: 'B — Pre-IC',
  C: 'C — IC sintomática',
  D: 'D — IC avanzada',
};

export function calcularEdad(fechaIso) {
  if (!fechaIso) return '';
  const d = new Date(fechaIso);
  if (Number.isNaN(d.getTime())) return '';
  const today = new Date();
  let edad = today.getFullYear() - d.getFullYear();
  const m = today.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < d.getDate())) edad--;
  return edad > 0 && edad <= 100 ? String(edad) : '';
}

export function ymKey(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function lastMonthsLabels(n = 6) {
  const arr = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const k = ymKey(d);
    const label = d.toLocaleDateString('es', { month: 'short', year: '2-digit' });
    arr.push({ key: k, label });
  }
  return arr;
}
