export function formatCurrency(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return '₹0';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number(amount) % 1 === 0 ? 0 : 2,
  }).format(Number(amount));
}

export function formatDateRange(startStr, endStr) {
  if (!startStr) return 'Schedule TBA';
  const start = new Date(startStr);
  if (Number.isNaN(start.getTime())) return 'Schedule TBA';

  const optsDate = { month: 'short', day: 'numeric', year: 'numeric' };
  const optsShort = { month: 'short', day: 'numeric' };

  if (!endStr) {
    return start.toLocaleDateString('en-US', optsDate);
  }
  const end = new Date(endStr);
  if (Number.isNaN(end.getTime())) {
    return start.toLocaleDateString('en-US', optsDate);
  }

  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();

  if (sameDay) {
    return start.toLocaleDateString('en-US', optsDate);
  }

  const sameMonth =
    start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth();

  if (sameMonth) {
    return `${start.toLocaleDateString('en-US', optsShort)}–${end.getDate()}, ${end.getFullYear()}`;
  }

  return `${start.toLocaleDateString('en-US', optsShort)} – ${end.toLocaleDateString('en-US', optsDate)}`;
}

export function formatDateTime(dateStr) {
  if (!dateStr) return 'TBA';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'TBA';
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function toDatetimeLocalValue(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) {
    // If already formatted as YYYY-MM-DDTHH:mm
    return isoString.slice(0, 16);
  }
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function toLocalDateTimePayload(datetimeLocalValue) {
  if (!datetimeLocalValue) return null;
  // Spring LocalDateTime accepts ISO-8601 without timezone offset: YYYY-MM-DDTHH:mm:ss
  return datetimeLocalValue.length === 16 ? `${datetimeLocalValue}:00` : datetimeLocalValue;
}

export function truncateUuid(uuid) {
  if (!uuid) return '';
  const str = String(uuid);
  if (str.length <= 16) return str;
  return `${str.slice(0, 8)}-${str.slice(9, 13)}-${str.slice(-4)}`;
}

const CARD_GRADIENTS = [
  'from-violet-600/35 via-indigo-600/20 to-fuchsia-600/25',
  'from-cyan-500/30 via-blue-600/20 to-violet-600/25',
  'from-emerald-500/30 via-teal-600/20 to-cyan-600/25',
  'from-fuchsia-600/30 via-purple-600/20 to-rose-500/25',
  'from-amber-500/30 via-orange-600/20 to-rose-500/25',
];

export function getDeterministicGradient(seed = '') {
  const str = String(seed);
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return CARD_GRADIENTS[Math.abs(hash) % CARD_GRADIENTS.length];
}

