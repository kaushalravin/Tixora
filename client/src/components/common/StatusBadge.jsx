import React from 'react';

const STATUS_STYLES = {
  PUBLISHED: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  ACTIVE: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  VALID: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  DRAFT: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  CANCELLED: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  INVALID: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  EXPIRED: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  COMPLETED: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30',
};

export default function StatusBadge({ status, label, className = '' }) {
  const key = String(status || '').toUpperCase();
  const style = STATUS_STYLES[key] || 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${style} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label || key}
    </span>
  );
}

