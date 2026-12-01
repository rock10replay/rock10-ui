import { Check, Plus, Repeat } from 'lucide-react';
import { cn } from '../../utils/cn';
import {
  getMonthGridDates,
  getTodayDateString,
  getWeekdayLabels,
} from './calendarDateUtils';
import { CALENDAR_COLOR_STYLES, resolveItemColor } from './calendarTheme';
import type { CalendarItem, CalendarOccurrence } from './calendarTypes';

export interface CalendarMonthViewProps {
  currentDate: string;
  weekStartsOn: 0 | 1;
  occurrencesByDate: Map<string, CalendarOccurrence[]>;
  readOnly?: boolean;
  onSelectOccurrence: (occurrence: CalendarOccurrence) => void;
  onSlotClick: (date: string) => void;
  onDrillToDay: (date: string) => void;
  onToggleTaskComplete: (item: CalendarItem) => void;
}

const MAX_VISIBLE_PILLS = 3;

export function CalendarMonthView({
  currentDate,
  weekStartsOn,
  occurrencesByDate,
  readOnly = false,
  onSelectOccurrence,
  onSlotClick,
  onDrillToDay,
  onToggleTaskComplete,
}: CalendarMonthViewProps) {
  const cells = getMonthGridDates(currentDate, weekStartsOn);
  const weekdayLabels = getWeekdayLabels(weekStartsOn, 'short');
  const today = getTodayDateString();

  return (
    <div className="bg-white dark:bg-dark-surface" data-testid="calendar-month-view">
      {/* Cabeçalho dos dias da semana */}
      <div className="grid grid-cols-7 border-b border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-dark-bg/50">
        {weekdayLabels.map((label) => (
          <div
            key={label}
            className="py-2.5 text-center text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-dark-text-muted border-r last:border-r-0 border-gray-200 dark:border-dark-border"
          >
            {label}
          </div>
        ))}
      </div>

      {/* Grade 6x7 */}
      <div className="grid grid-cols-7 auto-rows-[minmax(108px,1fr)] sm:auto-rows-[minmax(124px,1fr)]">
        {cells.map((cell) => {
          const dayOccurrences = occurrencesByDate.get(cell.date) || [];
          const isToday = cell.date === today;
          const visible = dayOccurrences.slice(0, MAX_VISIBLE_PILLS);
          const overflowCount = Math.max(0, dayOccurrences.length - MAX_VISIBLE_PILLS);

          return (
            <div
              key={cell.date}
              onClick={() => !readOnly && onSlotClick(cell.date)}
              className={cn(
                'group relative border-r border-b [&:nth-child(7n)]:border-r-0 border-gray-200 dark:border-dark-border p-1.5 sm:p-2 transition-colors flex flex-col gap-1',
                cell.inCurrentMonth
                  ? 'bg-white dark:bg-dark-surface'
                  : 'bg-gray-50/70 dark:bg-dark-bg/40 text-gray-400 dark:text-dark-text-muted',
                !readOnly && 'hover:bg-primary-50/25 dark:hover:bg-primary-950/15 cursor-pointer'
              )}
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDrillToDay(cell.date);
                  }}
                  className={cn(
                    'w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors cursor-pointer',
                    isToday
                      ? 'bg-primary-500 text-white shadow-xs'
                      : cell.inCurrentMonth
                      ? 'text-gray-800 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-light'
                      : 'text-gray-400 dark:text-dark-text-muted hover:bg-gray-100 dark:hover:bg-dark-surface-light'
                  )}
                >
                  {cell.dayNumber}
                </button>

                {!readOnly && (
                  <button
                    type="button"
                    aria-label={`Novo item em ${cell.date}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSlotClick(cell.date);
                    }}
                    className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-lg bg-gray-100 dark:bg-dark-surface-light text-gray-600 dark:text-dark-text flex items-center justify-center hover:bg-primary-500 hover:text-white transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="space-y-1 flex-1 min-w-0">
                {visible.map((occ) => {
                  const color = CALENDAR_COLOR_STYLES[resolveItemColor(occ.item)];
                  const isTask = occ.item.kind === 'task';
                  const isDone = Boolean(occ.item.completed || occ.item.status === 'completed');

                  return (
                    <div
                      key={occ.occurrenceId}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectOccurrence(occ);
                      }}
                      className={cn(
                        'flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-l-2 text-[11px] font-semibold truncate transition-colors cursor-pointer',
                        color.surface,
                        color.border,
                        color.accent,
                        color.text,
                        isDone && 'opacity-60'
                      )}
                    >
                      {isTask && !readOnly && (
                        <button
                          type="button"
                          aria-label={`Marcar tarefa ${occ.item.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleTaskComplete(occ.item);
                          }}
                          className={cn(
                            'w-3 h-3 rounded border flex items-center justify-center shrink-0 cursor-pointer',
                            isDone
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-gray-400 bg-white dark:bg-dark-surface'
                          )}
                        >
                          {isDone && <Check className="w-2 h-2 stroke-[3]" />}
                        </button>
                      )}
                      {occ.item.startTime && (
                        <span className="text-[10px] opacity-80 shrink-0">{occ.item.startTime}</span>
                      )}
                      <span className={cn('truncate', isDone && 'line-through')}>{occ.item.title}</span>
                      {occ.item.recurrence && occ.item.recurrence.frequency !== 'none' && (
                        <Repeat className="w-2.5 h-2.5 shrink-0 ml-auto opacity-75" />
                      )}
                    </div>
                  );
                })}

                {overflowCount > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDrillToDay(cell.date);
                    }}
                    className="w-full text-left px-1.5 py-0.5 text-[11px] font-bold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                  >
                    +{overflowCount} mais
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
