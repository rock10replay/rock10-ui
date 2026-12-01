import type { CalendarView } from './calendarTypes';

const WEEKDAY_SHORT_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WEEKDAY_LONG_PT = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];
const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];
const MONTH_SHORT_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Converte string YYYY-MM-DD em Date no fuso local sem sofrer deslocamento UTC.
 */
export function parseLocalDate(dateStr: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(year, month, day);
}

/**
 * Formata Date local para YYYY-MM-DD.
 */
export function formatLocalDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getTodayDateString(): string {
  return formatLocalDate(new Date());
}

export function addDays(dateStr: string, amount: number): string {
  const date = parseLocalDate(dateStr);
  date.setDate(date.getDate() + amount);
  return formatLocalDate(date);
}

/**
 * Soma meses preservando o último dia válido do mês destino (ex.: 31/01 + 1 mês -> 28/02).
 */
export function addMonths(dateStr: string, amount: number): string {
  const source = parseLocalDate(dateStr);
  const originalDay = source.getDate();
  const target = new Date(source.getFullYear(), source.getMonth() + amount, 1);
  const lastDayOfTargetMonth = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(originalDay, lastDayOfTargetMonth));
  return formatLocalDate(target);
}

export function addYears(dateStr: string, amount: number): string {
  return addMonths(dateStr, amount * 12);
}

export function compareDateStrings(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

export function daysBetween(startStr: string, endStr: string): number {
  const start = parseLocalDate(startStr);
  const end = parseLocalDate(endStr);
  const utcStart = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const utcEnd = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.round((utcEnd - utcStart) / 86_400_000);
}

export function getStartOfWeek(dateStr: string, weekStartsOn: 0 | 1 = 0): string {
  const date = parseLocalDate(dateStr);
  const day = date.getDay();
  const diff = (day - weekStartsOn + 7) % 7;
  date.setDate(date.getDate() - diff);
  return formatLocalDate(date);
}

export function getWeekDates(dateStr: string, weekStartsOn: 0 | 1 = 0): string[] {
  const start = getStartOfWeek(dateStr, weekStartsOn);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export interface MonthGridCell {
  date: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

export function getMonthGridDates(dateStr: string, weekStartsOn: 0 | 1 = 0): MonthGridCell[] {
  const ref = parseLocalDate(dateStr);
  const year = ref.getFullYear();
  const month = ref.getMonth();
  const firstOfMonth = formatLocalDate(new Date(year, month, 1));
  const gridStart = getStartOfWeek(firstOfMonth, weekStartsOn);

  return Array.from({ length: 42 }, (_, idx) => {
    const cellDate = addDays(gridStart, idx);
    const parsed = parseLocalDate(cellDate);
    return {
      date: cellDate,
      dayNumber: parsed.getDate(),
      inCurrentMonth: parsed.getFullYear() === year && parsed.getMonth() === month,
    };
  });
}

export function getVisibleRange(
  dateStr: string,
  view: CalendarView,
  weekStartsOn: 0 | 1 = 0
): { start: string; end: string } {
  if (view === 'day') {
    return { start: dateStr, end: dateStr };
  }
  if (view === 'week') {
    const week = getWeekDates(dateStr, weekStartsOn);
    return { start: week[0], end: week[6] };
  }
  if (view === 'month') {
    const grid = getMonthGridDates(dateStr, weekStartsOn);
    return { start: grid[0].date, end: grid[grid.length - 1].date };
  }
  const year = parseLocalDate(dateStr).getFullYear();
  return { start: `${year}-01-01`, end: `${year}-12-31` };
}

export function stepDateByView(dateStr: string, view: CalendarView, direction: -1 | 1): string {
  if (view === 'day') return addDays(dateStr, direction);
  if (view === 'week') return addDays(dateStr, direction * 7);
  if (view === 'month') return addMonths(dateStr, direction);
  return addYears(dateStr, direction);
}

export function timeToMinutes(timeStr?: string): number {
  if (!timeStr) return 0;
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!match) return 0;
  const hours = Math.min(23, Math.max(0, Number(match[1])));
  const minutes = Math.min(59, Math.max(0, Number(match[2])));
  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  const hours = Math.floor(clamped / 60);
  const mins = clamped % 60;
  return `${pad2(hours)}:${pad2(mins)}`;
}

export function formatDisplayDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function getWeekdayLabels(weekStartsOn: 0 | 1 = 0, format: 'short' | 'long' = 'short'): string[] {
  const source = format === 'long' ? WEEKDAY_LONG_PT : WEEKDAY_SHORT_PT;
  if (weekStartsOn === 0) return [...source];
  return [...source.slice(1), source[0]];
}

export function getMonthName(monthIndex: number, short = false): string {
  const normalized = ((monthIndex % 12) + 12) % 12;
  return short ? MONTH_SHORT_PT[normalized] : MONTH_NAMES_PT[normalized];
}

export function formatPeriodLabel(
  dateStr: string,
  view: CalendarView,
  weekStartsOn: 0 | 1 = 0
): string {
  const parsed = parseLocalDate(dateStr);
  const day = parsed.getDate();
  const monthIdx = parsed.getMonth();
  const year = parsed.getFullYear();

  if (view === 'day') {
    const weekday = WEEKDAY_LONG_PT[parsed.getDay()];
    return `${weekday}, ${day} de ${MONTH_NAMES_PT[monthIdx]} de ${year}`;
  }

  if (view === 'week') {
    const week = getWeekDates(dateStr, weekStartsOn);
    const start = parseLocalDate(week[0]);
    const end = parseLocalDate(week[6]);
    if (start.getMonth() === end.getMonth()) {
      return `${start.getDate()} – ${end.getDate()} de ${MONTH_NAMES_PT[start.getMonth()]} ${start.getFullYear()}`;
    }
    if (start.getFullYear() === end.getFullYear()) {
      return `${start.getDate()} ${MONTH_SHORT_PT[start.getMonth()]} – ${end.getDate()} ${MONTH_SHORT_PT[end.getMonth()]} ${end.getFullYear()}`;
    }
    return `${start.getDate()} ${MONTH_SHORT_PT[start.getMonth()]} ${start.getFullYear()} – ${end.getDate()} ${MONTH_SHORT_PT[end.getMonth()]} ${end.getFullYear()}`;
  }

  if (view === 'month') {
    return `${MONTH_NAMES_PT[monthIdx]} de ${year}`;
  }

  return `${year}`;
}
