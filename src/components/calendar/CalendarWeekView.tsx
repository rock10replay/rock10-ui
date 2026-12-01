import { Check, Copy, Repeat } from 'lucide-react';
import { cn } from '../../utils/cn';
import {
  getTodayDateString,
  getWeekDates,
  getWeekdayLabels,
  parseLocalDate,
} from './calendarDateUtils';
import { CalendarKindIcon } from './calendarIcons';
import { computeDayOverlapLayout } from './calendarRecurrence';
import { CALENDAR_COLOR_STYLES, resolveItemColor } from './calendarTheme';
import type { CalendarItem, CalendarOccurrence } from './calendarTypes';

export interface CalendarWeekViewProps {
  currentDate: string;
  weekStartsOn: 0 | 1;
  occurrencesByDate: Map<string, CalendarOccurrence[]>;
  startHour: number;
  endHour: number;
  readOnly?: boolean;
  onSelectOccurrence: (occurrence: CalendarOccurrence) => void;
  onSlotClick: (date: string, startTime?: string) => void;
  onDrillToDay: (date: string) => void;
  onDuplicateOccurrence: (occurrence: CalendarOccurrence) => void;
  onToggleTaskComplete: (item: CalendarItem) => void;
}

const HOUR_HEIGHT_PX = 56;

export function CalendarWeekView({
  currentDate,
  weekStartsOn,
  occurrencesByDate,
  startHour,
  endHour,
  readOnly = false,
  onSelectOccurrence,
  onSlotClick,
  onDrillToDay,
  onDuplicateOccurrence,
  onToggleTaskComplete,
}: CalendarWeekViewProps) {
  const weekDates = getWeekDates(currentDate, weekStartsOn);
  const weekdayLabels = getWeekdayLabels(weekStartsOn, 'short');
  const today = getTodayDateString();
  const hours = Array.from({ length: Math.max(1, endHour - startHour) }, (_, i) => startHour + i);

  const hasAnyAllDay = weekDates.some((d) =>
    (occurrencesByDate.get(d) || []).some((occ) => occ.item.allDay || !occ.item.startTime)
  );

  return (
    <div className="bg-white dark:bg-dark-surface overflow-x-auto" data-testid="calendar-week-view">
      <div className="min-w-[780px]">
        {/* Cabeçalho dos 7 dias */}
        <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-dark-bg/50">
          <div className="p-2 border-r border-gray-200 dark:border-dark-border text-[10px] font-bold uppercase text-gray-400 flex items-center justify-center">
            Hora
          </div>
          {weekDates.map((dayDate, idx) => {
            const parsed = parseLocalDate(dayDate);
            const isToday = dayDate === today;
            return (
              <button
                key={dayDate}
                type="button"
                onClick={() => onDrillToDay(dayDate)}
                className="py-2.5 px-2 border-r last:border-r-0 border-gray-200 dark:border-dark-border flex flex-col items-center gap-1 hover:bg-gray-100/80 dark:hover:bg-dark-surface-light/60 transition-colors cursor-pointer"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-dark-text-muted">
                  {weekdayLabels[idx]}
                </span>
                <span
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
                    isToday
                      ? 'bg-primary-500 text-white shadow-xs'
                      : 'text-gray-800 dark:text-dark-text'
                  )}
                >
                  {parsed.getDate()}
                </span>
              </button>
            );
          })}
        </div>

        {/* Faixa de Dia Inteiro / Tarefas */}
        {hasAnyAllDay && (
          <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b border-gray-200 dark:border-dark-border bg-gray-50/40 dark:bg-dark-bg/30">
            <div className="p-2 border-r border-gray-200 dark:border-dark-border text-[10px] font-bold text-gray-400 flex items-center justify-center text-center">
              Dia / Tarefa
            </div>
            {weekDates.map((dayDate) => {
              const allDay = (occurrencesByDate.get(dayDate) || []).filter(
                (occ) => occ.item.allDay || !occ.item.startTime
              );
              return (
                <div
                  key={dayDate}
                  className="p-1.5 border-r last:border-r-0 border-gray-200 dark:border-dark-border space-y-1"
                >
                  {allDay.map((occ) => {
                    const color = CALENDAR_COLOR_STYLES[resolveItemColor(occ.item)];
                    const isTask = occ.item.kind === 'task';
                    const isDone = Boolean(occ.item.completed || occ.item.status === 'completed');
                    return (
                      <div
                        key={occ.occurrenceId}
                        onClick={() => onSelectOccurrence(occ)}
                        className={cn(
                          'flex items-center gap-1 px-1.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer truncate',
                          color.surface,
                          color.border,
                          color.text,
                          isDone && 'opacity-60 line-through'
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
                              'w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 cursor-pointer',
                              isDone
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : 'border-gray-400 bg-white dark:bg-dark-surface'
                            )}
                          >
                            {isDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </button>
                        )}
                        <span className="truncate">{occ.item.title}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}

        {/* Grade Horária Semanal */}
        <div className="overflow-y-auto max-h-[580px] [color-scheme:light] dark:[color-scheme:dark]">
          <div
            className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))]"
            style={{ height: `${hours.length * HOUR_HEIGHT_PX}px` }}
          >
            {/* Coluna de horas */}
            <div className="border-r border-gray-200 dark:border-dark-border bg-gray-50/40 dark:bg-dark-bg/30">
              {hours.map((hour) => (
                <div
                  key={hour}
                  style={{ height: `${HOUR_HEIGHT_PX}px` }}
                  className="pr-2 pt-1 text-right text-[11px] font-semibold text-gray-400 dark:text-dark-text-muted border-b border-gray-100 dark:border-dark-border/50"
                >
                  {String(hour).padStart(2, '0')}:00
                </div>
              ))}
            </div>

            {/* 7 colunas dos dias */}
            {weekDates.map((dayDate) => {
              const dayOccurrences = occurrencesByDate.get(dayDate) || [];
              const positioned = computeDayOverlapLayout(dayOccurrences, startHour, endHour);

              return (
                <div
                  key={dayDate}
                  className="relative border-r last:border-r-0 border-gray-200 dark:border-dark-border"
                >
                  {hours.map((hour) => {
                    const slotTime = `${String(hour).padStart(2, '0')}:00`;
                    return (
                      <div
                        key={hour}
                        style={{ height: `${HOUR_HEIGHT_PX}px` }}
                        onClick={() => !readOnly && onSlotClick(dayDate, slotTime)}
                        className={cn(
                          'border-b border-gray-100 dark:border-dark-border/50 transition-colors',
                          !readOnly && 'hover:bg-primary-50/40 dark:hover:bg-primary-950/20 cursor-pointer'
                        )}
                      />
                    );
                  })}

                  {positioned.map(({ occurrence, columnIndex, totalColumns, topPercent, heightPercent }) => {
                    const { item } = occurrence;
                    const color = CALENDAR_COLOR_STYLES[resolveItemColor(item)];
                    const widthPct = 100 / totalColumns;
                    const leftPct = columnIndex * widthPct;
                    const isDone = Boolean(item.completed || item.status === 'completed');

                    return (
                      <div
                        key={occurrence.occurrenceId}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectOccurrence(occurrence);
                        }}
                        style={{
                          top: `${topPercent}%`,
                          height: `${heightPercent}%`,
                          left: `calc(${leftPct}% + 2px)`,
                          width: `calc(${widthPct}% - 4px)`,
                        }}
                        className={cn(
                          'group absolute rounded-lg border border-l-4 px-1.5 py-1 shadow-xs overflow-hidden cursor-pointer transition-all',
                          color.surface,
                          color.border,
                          color.accent,
                          isDone && 'opacity-65'
                        )}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <div className="flex items-center gap-1 min-w-0">
                            <CalendarKindIcon kind={item.kind} className={cn('w-3 h-3 shrink-0', color.text)} />
                            <span className={cn('text-[11px] font-bold truncate', color.text, isDone && 'line-through')}>
                              {item.title}
                            </span>
                          </div>
                          {!readOnly && (
                            <button
                              type="button"
                              title="Duplicar"
                              aria-label={`Duplicar ${item.title}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onDuplicateOccurrence(occurrence);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 shrink-0 transition-opacity cursor-pointer"
                            >
                              <Copy className="w-3 h-3 text-gray-600 dark:text-dark-text" />
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-gray-600 dark:text-dark-text-muted truncate">
                          <span>{item.startTime}</span>
                          {item.instructorName && <span>• {item.instructorName}</span>}
                          {item.recurrence && item.recurrence.frequency !== 'none' && (
                            <Repeat className="w-2.5 h-2.5 shrink-0 ml-auto" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
