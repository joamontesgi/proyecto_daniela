/**
 * Devuelve la fecha de hoy en formato YYYY-MM-DD (zona local).
 */
export function todayIso() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Formatea una fecha (ISO o Date) a "DD/MM/YYYY". Devuelve "—" si no hay valor.
 */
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

/**
 * Devuelve "Sí" / "No" para booleanos.
 */
export function yesNo(v) {
  return v ? 'Sí' : 'No';
}

/**
 * Mapa de etiquetas para clasificación de IC.
 */
export const IC_LABELS = {
  A: 'A — Riesgo de IC',
  B: 'B — Pre-IC',
  C: 'C — IC sintomática',
  D: 'D — IC avanzada',
};
