import { describe, expect, it } from 'vitest';
import {
  buildDuplicatedItem,
  computeDayOverlapLayout,
  describeRecurrence,
  expandCalendarOccurrences,
} from './calendarRecurrence';
import type { CalendarItem } from './calendarTypes';

describe('calendarRecurrence', () => {
  it('expands single and multi-day events within range', () => {
    const items: CalendarItem[] = [
      {
        id: 'multi',
        title: 'Campeonato 3 Dias',
        kind: 'event',
        date: '2026-12-01',
        endDate: '2026-12-03',
        allDay: true,
      },
      {
        id: 'outside',
        title: 'Fora do intervalo',
        kind: 'event',
        date: '2026-12-20',
      },
    ];

    const occs = expandCalendarOccurrences(items, '2026-12-02', '2026-12-05');
    expect(occs.map((o) => o.occurrenceDate)).toEqual(['2026-12-02', '2026-12-03']);
  });

  it('expands weekly recurrence with multiple daysOfWeek, count, and exceptionDates', () => {
    const items: CalendarItem[] = [
      {
        id: 'turma-1',
        title: 'Aula Beach Tennis',
        kind: 'class',
        date: '2026-12-01', // Tuesday
        startTime: '07:00',
        endTime: '08:00',
        recurrence: {
          frequency: 'weekly',
          interval: 1,
          daysOfWeek: [2, 4], // Tue, Thu
          count: 4,
          exceptionDates: ['2026-12-03'],
        },
      },
    ];

    const occs = expandCalendarOccurrences(items, '2026-12-01', '2026-12-31');
    expect(occs.map((o) => o.occurrenceDate)).toEqual([
      '2026-12-01',
      // 2026-12-03 skipped by exceptionDates
      '2026-12-08',
      '2026-12-10',
    ]);
    expect(occs[0].isRecurringInstance).toBe(false);
    expect(occs[1].isRecurringInstance).toBe(true);
  });

  it('expands biweekly, daily, monthly, and yearly recurrences', () => {
    const items: CalendarItem[] = [
      {
        id: 'daily-1',
        title: 'Checklist Diário',
        kind: 'task',
        date: '2026-12-01',
        recurrence: { frequency: 'daily', interval: 2, endDate: '2026-12-05' },
      },
      {
        id: 'biweekly-1',
        title: 'Reunião Quinzenal',
        kind: 'event',
        date: '2026-12-01',
        recurrence: { frequency: 'biweekly', daysOfWeek: [2], endDate: '2026-12-31' },
      },
      {
        id: 'monthly-1',
        title: 'Mensalidade',
        kind: 'schedule',
        date: '2026-01-31',
        recurrence: { frequency: 'monthly', count: 2 },
      },
      {
        id: 'yearly-1',
        title: 'Aniversário Arena',
        kind: 'event',
        date: '2025-12-15',
        recurrence: { frequency: 'yearly', count: 2 },
      },
    ];

    const decOccs = expandCalendarOccurrences(items, '2026-12-01', '2026-12-31');
    expect(decOccs.filter((o) => o.sourceId === 'daily-1').map((o) => o.occurrenceDate)).toEqual([
      '2026-12-01',
      '2026-12-03',
      '2026-12-05',
    ]);
    expect(
      decOccs.filter((o) => o.sourceId === 'biweekly-1').map((o) => o.occurrenceDate)
    ).toEqual(['2026-12-01', '2026-12-15', '2026-12-29']);
    expect(decOccs.filter((o) => o.sourceId === 'yearly-1').map((o) => o.occurrenceDate)).toEqual([
      '2026-12-15',
    ]);

    const febOccs = expandCalendarOccurrences(items, '2026-02-01', '2026-02-28');
    expect(febOccs.filter((o) => o.sourceId === 'monthly-1').map((o) => o.occurrenceDate)).toEqual([
      '2026-02-28',
    ]);
  });

  it('computes non-overlapping columns for overlapping timed occurrences', () => {
    const items: CalendarItem[] = [
      { id: 'a', title: 'A', kind: 'event', date: '2026-12-01', startTime: '08:00', endTime: '10:00' },
      { id: 'b', title: 'B', kind: 'event', date: '2026-12-01', startTime: '08:30', endTime: '09:30' },
      { id: 'c', title: 'C', kind: 'event', date: '2026-12-01', startTime: '11:00', endTime: '12:00' },
    ];
    const occs = expandCalendarOccurrences(items, '2026-12-01', '2026-12-01');
    const positioned = computeDayOverlapLayout(occs, 6, 22);

    expect(positioned).toHaveLength(3);
    expect(positioned[0].totalColumns).toBe(2);
    expect(positioned[1].totalColumns).toBe(2);
    expect(positioned[0].columnIndex).not.toBe(positioned[1].columnIndex);
    expect(positioned[2].totalColumns).toBe(1);
    expect(positioned[2].columnIndex).toBe(0);
  });

  it('duplicates items preserving duration, optional participants and recurrence', () => {
    const source: CalendarItem = {
      id: 'orig-1',
      title: 'Torneio',
      kind: 'event',
      date: '2026-12-01',
      endDate: '2026-12-03',
      startTime: '09:00',
      endTime: '12:00',
      completed: true,
      status: 'completed',
      participants: [{ id: 'p1', name: 'Ana' }],
      recurrence: { frequency: 'weekly', daysOfWeek: [2], exceptionDates: ['2026-12-08'] },
    };

    const copyNoRec = buildDuplicatedItem(
      source,
      { targetDate: '2026-12-10', keepParticipants: false, keepRecurrence: false },
      () => 'dup-1'
    );
    expect(copyNoRec.id).toBe('dup-1');
    expect(copyNoRec.title).toBe('Torneio (Cópia)');
    expect(copyNoRec.date).toBe('2026-12-10');
    expect(copyNoRec.endDate).toBe('2026-12-12');
    expect(copyNoRec.completed).toBe(false);
    expect(copyNoRec.status).toBe('scheduled');
    expect(copyNoRec.participants).toEqual([]);
    expect(copyNoRec.recurrence).toBeUndefined();

    const copyWithRec = buildDuplicatedItem(
      source,
      { targetDate: '2026-12-10', title: 'Torneio Novo', keepParticipants: true, keepRecurrence: true },
      () => 'dup-2'
    );
    expect(copyWithRec.title).toBe('Torneio Novo');
    expect(copyWithRec.participants).toHaveLength(1);
    expect(copyWithRec.recurrence?.frequency).toBe('weekly');
    expect(copyWithRec.recurrence?.exceptionDates).toBeUndefined();
  });

  it('describes recurrence rules in Portuguese', () => {
    expect(describeRecurrence(undefined)).toBe('Não se repete');
    expect(describeRecurrence({ frequency: 'daily' })).toBe('Todos os dias');
    expect(
      describeRecurrence({ frequency: 'weekly', daysOfWeek: [2, 4], count: 8 })
    ).toBe('Semanal (Ter, Qui) • 8x');
    expect(
      describeRecurrence({ frequency: 'biweekly', daysOfWeek: [1], endDate: '2026-12-31' })
    ).toBe('Quinzenal (Seg) • até 31/12/2026');
    expect(describeRecurrence({ frequency: 'monthly', interval: 2 })).toBe('A cada 2 meses');
    expect(describeRecurrence({ frequency: 'yearly' })).toBe('Anual');
  });
});
