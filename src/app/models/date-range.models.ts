export interface DateRange {
  from: string;
  to: string;
}

export type DateRangePreset = 'today' | 'last7' | 'last30' | 'thisMonth' | 'allTime';

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseIsoDate(iso: string): Date | null {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function formatRangeLabel(from: string, to: string): string {
  const start = parseIsoDate(from);
  const end = parseIsoDate(to);
  if (!start && !end) return 'All dates';
  const fmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  if (start && end) {
    if (from === to) return fmt.format(start);
    return `${fmt.format(start)} – ${fmt.format(end)}`;
  }
  if (start) return `From ${fmt.format(start)}`;
  if (end) return `Until ${fmt.format(end)}`;
  return 'All dates';
}

export function presetRange(preset: DateRangePreset): DateRange {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayIso = toIsoDate(today);

  switch (preset) {
    case 'today':
      return { from: todayIso, to: todayIso };
    case 'last7': {
      const from = new Date(today);
      from.setDate(from.getDate() - 6);
      return { from: toIsoDate(from), to: todayIso };
    }
    case 'last30': {
      const from = new Date(today);
      from.setDate(from.getDate() - 29);
      return { from: toIsoDate(from), to: todayIso };
    }
    case 'thisMonth': {
      const from = new Date(today.getFullYear(), today.getMonth(), 1);
      return { from: toIsoDate(from), to: todayIso };
    }
    default:
      return { from: '', to: '' };
  }
}
