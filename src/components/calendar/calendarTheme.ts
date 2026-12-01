import type {
  CalendarColor,
  CalendarItem,
  CalendarItemKind,
  CalendarItemStatus,
} from './calendarTypes';

export interface CalendarColorStyle {
  label: string;
  surface: string;
  border: string;
  text: string;
  accent: string;
  dot: string;
  swatch: string;
}

export const CALENDAR_COLOR_STYLES: Record<CalendarColor, CalendarColorStyle> = {
  primary: {
    label: 'Verde Rock10',
    surface: 'bg-primary-50/90 dark:bg-primary-950/50 hover:bg-primary-100/90 dark:hover:bg-primary-900/60',
    border: 'border-primary-200 dark:border-primary-800/70',
    text: 'text-primary-800 dark:text-primary-200',
    accent: 'border-l-primary-500',
    dot: 'bg-primary-500',
    swatch: 'bg-primary-500',
  },
  secondary: {
    label: 'Laranja Energia',
    surface: 'bg-secondary-50/90 dark:bg-secondary-950/50 hover:bg-secondary-100/90 dark:hover:bg-secondary-900/60',
    border: 'border-secondary-200 dark:border-secondary-800/70',
    text: 'text-secondary-800 dark:text-secondary-200',
    accent: 'border-l-secondary-500',
    dot: 'bg-secondary-500',
    swatch: 'bg-secondary-500',
  },
  blue: {
    label: 'Azul',
    surface: 'bg-blue-50/90 dark:bg-blue-950/50 hover:bg-blue-100/90 dark:hover:bg-blue-900/60',
    border: 'border-blue-200 dark:border-blue-800/70',
    text: 'text-blue-800 dark:text-blue-200',
    accent: 'border-l-blue-500',
    dot: 'bg-blue-500',
    swatch: 'bg-blue-500',
  },
  purple: {
    label: 'Roxo',
    surface: 'bg-purple-50/90 dark:bg-purple-950/50 hover:bg-purple-100/90 dark:hover:bg-purple-900/60',
    border: 'border-purple-200 dark:border-purple-800/70',
    text: 'text-purple-800 dark:text-purple-200',
    accent: 'border-l-purple-500',
    dot: 'bg-purple-500',
    swatch: 'bg-purple-500',
  },
  amber: {
    label: 'Âmbar',
    surface: 'bg-amber-50/90 dark:bg-amber-950/50 hover:bg-amber-100/90 dark:hover:bg-amber-900/60',
    border: 'border-amber-200 dark:border-amber-800/70',
    text: 'text-amber-800 dark:text-amber-200',
    accent: 'border-l-amber-500',
    dot: 'bg-amber-500',
    swatch: 'bg-amber-500',
  },
  rose: {
    label: 'Rosa',
    surface: 'bg-rose-50/90 dark:bg-rose-950/50 hover:bg-rose-100/90 dark:hover:bg-rose-900/60',
    border: 'border-rose-200 dark:border-rose-800/70',
    text: 'text-rose-800 dark:text-rose-200',
    accent: 'border-l-rose-500',
    dot: 'bg-rose-500',
    swatch: 'bg-rose-500',
  },
  emerald: {
    label: 'Esmeralda',
    surface: 'bg-emerald-50/90 dark:bg-emerald-950/50 hover:bg-emerald-100/90 dark:hover:bg-emerald-900/60',
    border: 'border-emerald-200 dark:border-emerald-800/70',
    text: 'text-emerald-800 dark:text-emerald-200',
    accent: 'border-l-emerald-500',
    dot: 'bg-emerald-500',
    swatch: 'bg-emerald-500',
  },
  slate: {
    label: 'Neutro',
    surface: 'bg-slate-100/90 dark:bg-slate-800/70 hover:bg-slate-200/80 dark:hover:bg-slate-700/70',
    border: 'border-slate-200 dark:border-slate-700',
    text: 'text-slate-800 dark:text-slate-200',
    accent: 'border-l-slate-500',
    dot: 'bg-slate-500',
    swatch: 'bg-slate-500',
  },
};

export const CALENDAR_COLOR_OPTIONS: { value: CalendarColor; label: string }[] = (
  Object.keys(CALENDAR_COLOR_STYLES) as CalendarColor[]
).map((key) => ({
  value: key,
  label: CALENDAR_COLOR_STYLES[key].label,
}));

export const CALENDAR_KIND_META: Record<
  CalendarItemKind,
  { label: string; pluralLabel: string; defaultColor: CalendarColor }
> = {
  event: {
    label: 'Evento',
    pluralLabel: 'Eventos',
    defaultColor: 'blue',
  },
  task: {
    label: 'Tarefa',
    pluralLabel: 'Tarefas',
    defaultColor: 'amber',
  },
  class: {
    label: 'Turma / Aula',
    pluralLabel: 'Turmas',
    defaultColor: 'primary',
  },
  schedule: {
    label: 'Horário',
    pluralLabel: 'Horários',
    defaultColor: 'purple',
  },
};

export const CALENDAR_STATUS_META: Record<
  CalendarItemStatus,
  { label: string; badgeVariant: 'primary' | 'success' | 'danger' | 'warning' | 'neutral' }
> = {
  scheduled: { label: 'Agendado', badgeVariant: 'primary' },
  completed: { label: 'Concluído', badgeVariant: 'success' },
  cancelled: { label: 'Cancelado', badgeVariant: 'danger' },
  pending: { label: 'Pendente', badgeVariant: 'warning' },
};

export const DEFAULT_ENABLED_KINDS: CalendarItemKind[] = ['event', 'task', 'class', 'schedule'];

export function resolveItemColor(item: Pick<CalendarItem, 'color' | 'kind'>): CalendarColor {
  if (item.color && CALENDAR_COLOR_STYLES[item.color]) {
    return item.color;
  }
  return CALENDAR_KIND_META[item.kind].defaultColor;
}
