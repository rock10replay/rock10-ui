import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  addYears,
  compareDateStrings,
  daysBetween,
  formatDisplayDate,
  formatLocalDate,
  formatPeriodLabel,
  getMonthGridDates,
  getMonthName,
  getStartOfWeek,
  getVisibleRange,
  getWeekDates,
  getWeekdayLabels,
  minutesToTime,
  parseLocalDate,
  stepDateByView,
  timeToMinutes,
} from './calendarDateUtils';

describe('calendarDateUtils', () => {
  it('parses and formats local dates without UTC shift', () => {
    const parsed = parseLocalDate('2026-12-01');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(11);
    expect(parsed.getDate()).toBe(1);
    expect(formatLocalDate(parsed)).toBe('2026-12-01');
    expect(formatDisplayDate('2026-12-01')).toBe('01/12/2026');
  });

  it('handles invalid date strings gracefully', () => {
    const fallback = parseLocalDate('invalid');
    expect(fallback).toBeInstanceOf(Date);
  });

  it('adds days, months (clamped end-of-month), and years accurately', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2024-01-31', 1)).toBe('2024-02-29'); // leap year
    expect(addYears('2024-02-29', 1)).toBe('2025-02-28');
  });

  it('compares and computes day differences', () => {
    expect(compareDateStrings('2026-12-01', '2026-12-01')).toBe(0);
    expect(compareDateStrings('2026-12-01', '2026-12-05')).toBe(-1);
    expect(compareDateStrings('2026-12-10', '2026-12-05')).toBe(1);
    expect(daysBetween('2026-12-01', '2026-12-10')).toBe(9);
  });

  it('computes week start, week dates, and 42-cell month grid', () => {
    // 2026-12-01 is Tuesday (day 2)
    expect(getStartOfWeek('2026-12-01', 0)).toBe('2026-11-29');
    expect(getStartOfWeek('2026-12-01', 1)).toBe('2026-11-30');

    const week = getWeekDates('2026-12-01', 0);
    expect(week).toHaveLength(7);
    expect(week[0]).toBe('2026-11-29');
    expect(week[6]).toBe('2026-12-05');

    const grid = getMonthGridDates('2026-12-01', 0);
    expect(grid).toHaveLength(42);
    expect(grid.filter((c) => c.inCurrentMonth)).toHaveLength(31);
  });

  it('computes visible range and date stepping for all 4 views', () => {
    expect(getVisibleRange('2026-12-01', 'day')).toEqual({
      start: '2026-12-01',
      end: '2026-12-01',
    });
    expect(getVisibleRange('2026-12-01', 'week', 0)).toEqual({
      start: '2026-11-29',
      end: '2026-12-05',
    });
    expect(getVisibleRange('2026-12-01', 'year')).toEqual({
      start: '2026-01-01',
      end: '2026-12-31',
    });

    expect(stepDateByView('2026-12-01', 'day', 1)).toBe('2026-12-02');
    expect(stepDateByView('2026-12-01', 'week', -1)).toBe('2026-11-24');
    expect(stepDateByView('2026-12-01', 'month', 1)).toBe('2027-01-01');
    expect(stepDateByView('2026-12-01', 'year', 1)).toBe('2027-12-01');
  });

  it('converts time strings and formats period labels', () => {
    expect(timeToMinutes('08:30')).toBe(510);
    expect(timeToMinutes(undefined)).toBe(0);
    expect(timeToMinutes('invalid')).toBe(0);
    expect(minutesToTime(510)).toBe('08:30');

    expect(getWeekdayLabels(1, 'short')[0]).toBe('Seg');
    expect(getMonthName(0)).toBe('Janeiro');
    expect(getMonthName(11, true)).toBe('Dez');

    expect(formatPeriodLabel('2026-12-01', 'day')).toContain('1 de Dezembro de 2026');
    expect(formatPeriodLabel('2026-12-01', 'week', 0)).toContain('29 Nov');
    expect(formatPeriodLabel('2026-12-10', 'week', 0)).toContain('6 – 12 de Dezembro');
    expect(formatPeriodLabel('2026-12-30', 'week', 0)).toContain('2026');
    expect(formatPeriodLabel('2026-12-01', 'month')).toBe('Dezembro de 2026');
    expect(formatPeriodLabel('2026-12-01', 'year')).toBe('2026');
  });
});
