import {
  addDays,
  addMonths,
  addYears,
  compareDateStrings,
  daysBetween,
  getStartOfWeek,
  getWeekdayLabels,
  parseLocalDate,
  timeToMinutes,
} from './calendarDateUtils';
import type {
  CalendarDuplicateOptions,
  CalendarItem,
  CalendarOccurrence,
  CalendarRecurrenceRule,
} from './calendarTypes';

const MAX_RECURRENCE_OCCURRENCES = 1000;

function makeOccurrence(
  item: CalendarItem,
  occurrenceDate: string,
  isRecurringInstance: boolean
): CalendarOccurrence {
  return {
    occurrenceId: `${item.id}::${occurrenceDate}`,
    sourceId: item.id,
    occurrenceDate,
    isRecurringInstance,
    item,
  };
}

function expandSingleItem(
  item: CalendarItem,
  rangeStart: string,
  rangeEnd: string
): CalendarOccurrence[] {
  const effectiveEnd =
    item.endDate && compareDateStrings(item.endDate, item.date) >= 0 ? item.endDate : item.date;

  if (compareDateStrings(effectiveEnd, rangeStart) < 0 || compareDateStrings(item.date, rangeEnd) > 0) {
    return [];
  }

  const exceptions = new Set(item.recurrence?.exceptionDates || []);
  const results: CalendarOccurrence[] = [];
  let cursor = compareDateStrings(item.date, rangeStart) < 0 ? rangeStart : item.date;
  const stopAt = compareDateStrings(effectiveEnd, rangeEnd) > 0 ? rangeEnd : effectiveEnd;

  while (compareDateStrings(cursor, stopAt) <= 0 && results.length < MAX_RECURRENCE_OCCURRENCES) {
    if (!exceptions.has(cursor)) {
      results.push(makeOccurrence(item, cursor, false));
    }
    cursor = addDays(cursor, 1);
  }
  return results;
}

function expandWeeklyItem(
  item: CalendarItem,
  rule: CalendarRecurrenceRule,
  rangeStart: string,
  rangeEnd: string
): CalendarOccurrence[] {
  const baseInterval = Math.max(1, rule.interval ?? 1);
  const stepWeeks = rule.frequency === 'biweekly' ? baseInterval * 2 : baseInterval;
  const startDay = parseLocalDate(item.date).getDay();
  const targetDays =
    rule.daysOfWeek && rule.daysOfWeek.length > 0
      ? Array.from(new Set(rule.daysOfWeek)).sort((a, b) => a - b)
      : [startDay];

  const exceptions = new Set(rule.exceptionDates || []);
  const effectiveRangeEnd =
    rule.endDate && compareDateStrings(rule.endDate, rangeEnd) < 0 ? rule.endDate : rangeEnd;

  if (compareDateStrings(effectiveRangeEnd, item.date) < 0) return [];

  const firstWeekSunday = getStartOfWeek(item.date, 0);
  const occurrences: CalendarOccurrence[] = [];
  let generatedCount = 0;
  let weekOffset = 0;

  while (occurrences.length < MAX_RECURRENCE_OCCURRENCES && generatedCount < MAX_RECURRENCE_OCCURRENCES) {
    const weekStart = addDays(firstWeekSunday, weekOffset * 7);
    if (compareDateStrings(weekStart, effectiveRangeEnd) > 0) break;

    for (const weekday of targetDays) {
      const candidate = addDays(weekStart, weekday);
      if (compareDateStrings(candidate, item.date) < 0) continue;
      if (compareDateStrings(candidate, effectiveRangeEnd) > 0) return occurrences;

      generatedCount += 1;
      if (rule.count && generatedCount > rule.count) return occurrences;

      if (!exceptions.has(candidate) && compareDateStrings(candidate, rangeStart) >= 0) {
        occurrences.push(makeOccurrence(item, candidate, candidate !== item.date));
      }
    }

    weekOffset += stepWeeks;
  }

  return occurrences;
}

function expandLinearItem(
  item: CalendarItem,
  rule: CalendarRecurrenceRule,
  rangeStart: string,
  rangeEnd: string
): CalendarOccurrence[] {
  const interval = Math.max(1, rule.interval ?? 1);
  const exceptions = new Set(rule.exceptionDates || []);
  const effectiveRangeEnd =
    rule.endDate && compareDateStrings(rule.endDate, rangeEnd) < 0 ? rule.endDate : rangeEnd;

  if (compareDateStrings(effectiveRangeEnd, item.date) < 0) return [];

  const occurrences: CalendarOccurrence[] = [];
  let stepIndex = 0;

  while (stepIndex < MAX_RECURRENCE_OCCURRENCES) {
    const candidate =
      rule.frequency === 'daily'
        ? addDays(item.date, stepIndex * interval)
        : rule.frequency === 'monthly'
        ? addMonths(item.date, stepIndex * interval)
        : addYears(item.date, stepIndex * interval);

    if (compareDateStrings(candidate, effectiveRangeEnd) > 0) break;
    if (rule.count && stepIndex + 1 > rule.count) break;

    if (!exceptions.has(candidate) && compareDateStrings(candidate, rangeStart) >= 0) {
      occurrences.push(makeOccurrence(item, candidate, stepIndex > 0));
    }

    stepIndex += 1;
  }

  return occurrences;
}

export function expandCalendarOccurrences(
  items: CalendarItem[],
  rangeStart: string,
  rangeEnd: string
): CalendarOccurrence[] {
  if (compareDateStrings(rangeEnd, rangeStart) < 0) return [];

  const expanded: CalendarOccurrence[] = [];

  for (const item of items) {
    const freq = item.recurrence?.frequency ?? 'none';
    if (freq === 'none') {
      expanded.push(...expandSingleItem(item, rangeStart, rangeEnd));
    } else if (freq === 'weekly' || freq === 'biweekly') {
      expanded.push(...expandWeeklyItem(item, item.recurrence!, rangeStart, rangeEnd));
    } else {
      expanded.push(...expandLinearItem(item, item.recurrence!, rangeStart, rangeEnd));
    }
  }

  return expanded.sort((a, b) => {
    const dateCmp = compareDateStrings(a.occurrenceDate, b.occurrenceDate);
    if (dateCmp !== 0) return dateCmp;

    const aAllDay = Boolean(a.item.allDay || !a.item.startTime);
    const bAllDay = Boolean(b.item.allDay || !b.item.startTime);
    if (aAllDay !== bAllDay) return aAllDay ? -1 : 1;

    const timeCmp = timeToMinutes(a.item.startTime) - timeToMinutes(b.item.startTime);
    if (timeCmp !== 0) return timeCmp;

    return a.item.title.localeCompare(b.item.title);
  });
}

export interface PositionedOccurrence {
  occurrence: CalendarOccurrence;
  columnIndex: number;
  totalColumns: number;
  topPercent: number;
  heightPercent: number;
}

/**
 * Calcula posicionamento e colunas paralelas para eventos sobrepostos no eixo vertical.
 */
export function computeDayOverlapLayout(
  occurrences: CalendarOccurrence[],
  startHour = 6,
  endHour = 23
): PositionedOccurrence[] {
  const minMinute = startHour * 60;
  const maxMinute = endHour * 60;
  const totalMinutes = Math.max(60, maxMinute - minMinute);

  const timed = occurrences
    .filter((occ) => !occ.item.allDay && Boolean(occ.item.startTime))
    .map((occ) => {
      const start = Math.max(minMinute, timeToMinutes(occ.item.startTime));
      const rawEnd = occ.item.endTime ? timeToMinutes(occ.item.endTime) : start + 60;
      const end = Math.min(maxMinute, Math.max(start + 30, rawEnd));
      return { occ, start, end };
    })
    .filter((entry) => entry.start < maxMinute && entry.end > minMinute)
    .sort((a, b) => a.start - b.start || b.end - a.end);

  const placed: Array<{
    occ: CalendarOccurrence;
    start: number;
    end: number;
    columnIndex: number;
    groupId: number;
  }> = [];

  const columnEnds: number[] = [];
  let currentGroupId = -1;
  let groupMaxEnd = -1;

  for (const item of timed) {
    if (item.start >= groupMaxEnd) {
      currentGroupId += 1;
      columnEnds.length = 0;
      groupMaxEnd = item.end;
    } else {
      groupMaxEnd = Math.max(groupMaxEnd, item.end);
    }

    let colIndex = columnEnds.findIndex((endMin) => endMin <= item.start);
    if (colIndex === -1) {
      colIndex = columnEnds.length;
      columnEnds.push(item.end);
    } else {
      columnEnds[colIndex] = item.end;
    }

    placed.push({ ...item, columnIndex: colIndex, groupId: currentGroupId });
  }

  const groupColumnCounts = new Map<number, number>();
  for (const entry of placed) {
    const prev = groupColumnCounts.get(entry.groupId) ?? 0;
    groupColumnCounts.set(entry.groupId, Math.max(prev, entry.columnIndex + 1));
  }

  return placed.map((entry) => {
    const topPercent = ((entry.start - minMinute) / totalMinutes) * 100;
    const heightPercent = Math.max(((entry.end - entry.start) / totalMinutes) * 100, 4.2);
    return {
      occurrence: entry.occ,
      columnIndex: entry.columnIndex,
      totalColumns: groupColumnCounts.get(entry.groupId) ?? 1,
      topPercent,
      heightPercent,
    };
  });
}

export function buildDuplicatedItem(
  source: CalendarItem,
  options: CalendarDuplicateOptions,
  generateId?: () => string
): CalendarItem {
  const suffix = options.titleSuffix ?? ' (Cópia)';
  const nextId =
    generateId?.() ?? `cal_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  const spanDays =
    source.endDate && compareDateStrings(source.endDate, source.date) > 0
      ? daysBetween(source.date, source.endDate)
      : 0;

  const keepParticipants = options.keepParticipants ?? true;
  const keepRecurrence = options.keepRecurrence ?? false;

  return {
    ...source,
    id: nextId,
    title: options.title?.trim() ? options.title.trim() : `${source.title}${suffix}`,
    date: options.targetDate,
    endDate: spanDays > 0 ? addDays(options.targetDate, spanDays) : undefined,
    startTime: options.startTime ?? source.startTime,
    endTime: options.endTime ?? source.endTime,
    completed: false,
    status: 'scheduled',
    participants: keepParticipants && source.participants ? [...source.participants] : [],
    recurrence:
      keepRecurrence && source.recurrence && source.recurrence.frequency !== 'none'
        ? {
            ...source.recurrence,
            daysOfWeek: source.recurrence.daysOfWeek
              ? [...source.recurrence.daysOfWeek]
              : undefined,
            exceptionDates: undefined,
          }
        : undefined,
  };
}

export function describeRecurrence(rule?: CalendarRecurrenceRule): string {
  if (!rule || rule.frequency === 'none') return 'Não se repete';

  const interval = Math.max(1, rule.interval ?? 1);
  const weekdayLabels = getWeekdayLabels(0, 'short');
  const daysText =
    rule.daysOfWeek && rule.daysOfWeek.length > 0
      ? ` (${rule.daysOfWeek.map((d) => weekdayLabels[d] ?? '').filter(Boolean).join(', ')})`
      : '';

  let base = '';
  switch (rule.frequency) {
    case 'daily':
      base = interval === 1 ? 'Todos os dias' : `A cada ${interval} dias`;
      break;
    case 'weekly':
      base = (interval === 1 ? 'Semanal' : `A cada ${interval} semanas`) + daysText;
      break;
    case 'biweekly':
      base = 'Quinzenal' + daysText;
      break;
    case 'monthly':
      base = interval === 1 ? 'Mensal' : `A cada ${interval} meses`;
      break;
    case 'yearly':
      base = interval === 1 ? 'Anual' : `A cada ${interval} anos`;
      break;
  }

  if (rule.count) {
    return `${base} • ${rule.count}x`;
  }
  if (rule.endDate) {
    const [y, m, d] = rule.endDate.split('-');
    return `${base} • até ${d}/${m}/${y}`;
  }
  return base;
}
