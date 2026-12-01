import { Check, Copy, MapPin, Repeat, UserCheck, Users } from 'lucide-react';
import { cn } from '../../utils/cn';
import { formatDisplayDate, getTodayDateString } from './calendarDateUtils';
import { CalendarKindIcon } from './calendarIcons';
import { computeDayOverlapLayout } from './calendarRecurrence';
import { CALENDAR_COLOR_STYLES, CALENDAR_KIND_META, resolveItemColor } from './calendarTheme';
import type { CalendarItem, CalendarOccurrence } from './calendarTypes';

export interface CalendarDayViewProps {
  date: string;
  occurrences: CalendarOccurrence[];
  startHour: number;
  endHour: number;
  readOnly?: boolean;
  onSelectOccurrence: (occurrence: CalendarOccurrence) => void;
  onSlotClick: (date: string, startTime?: string) => void;
  onDuplicateOccurrence: (occurrence: CalendarOccurrence) => void;
  onToggleTaskComplete: (item: CalendarItem) => void;
}

const HOUR_HEIGHT_PX = 64;

export function CalendarDayView({
  date,
  occurrences,
  startHour,
  endHour,
  readOnly = false,
  onSelectOccurrence,
  onSlotClick,
  onDuplicateOccurrence,
  onToggleTaskComplete,
}: CalendarDayViewProps) {
  const isToday = date === getTodayDateString();
  const hours = Array.from({ length: Math.max(1, endHour - startHour) }, (_, i) => startHour + i);
  const allDayItems = occurrences.filter((occ) => occ.item.allDay || !occ.item.startTime);
  const positioned = computeDayOverlapLayout(occurrences, startHour, endHour);

  return (
    <div className="flex flex-col bg-white dark:bg-dark-surface" data-testid="calendar-day-view">
      {/* Cabeçalho do dia */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-dark-bg/50">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-bold',
              isToday
                ? 'bg-primary-500 text-white'
                : 'bg-gray-200/80 dark:bg-dark-surface-light text-gray-700 dark:text-dark-text'
            )}
          >
            {isToday ? 'Hoje' : formatDisplayDate(date)}
          </span>
          <span className="text-xs font-semibold text-gray-500 dark:text-dark-text-muted">
            {occurrences.length} {occurrences.length === 1 ? 'registro' : 'registros'} no dia
          </span>
        </div>
        {!readOnly && (
          <button
            type="button"
            onClick={() => onSlotClick(date)}
            className="text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
          >
            + Adicionar neste dia
          </button>
        )}
      </div>

      {/* Faixa Dia Inteiro / Tarefas sem horário */}
      {allDayItems.length > 0 && (
        <div className="px-5 py-3 border-b border-gray-200 dark:border-dark-border bg-gray-50/40 dark:bg-dark-bg/30 space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-dark-text-muted">
            Dia inteiro & Tarefas
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {allDayItems.map((occ) => {
              const color = CALENDAR_COLOR_STYLES[resolveItemColor(occ.item)];
              const isTask = occ.item.kind === 'task';
              const isDone = Boolean(occ.item.completed || occ.item.status === 'completed');

              return (
                <div
                  key={occ.occurrenceId}
                  onClick={() => onSelectOccurrence(occ)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectOccurrence(occ);
                    }
                  }}
                  className={cn(
                    'group flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-l-4 transition-all cursor-pointer',
                    color.surface,
                    color.border,
                    color.accent,
                    isDone && 'opacity-65'
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isTask && !readOnly && (
                      <button
                        type="button"
                        aria-label={`Marcar tarefa ${occ.item.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleTaskComplete(occ.item);
                        }}
                        className={cn(
                          'w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer',
                          isDone
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-gray-400 dark:border-gray-500 bg-white dark:bg-dark-surface'
                        )}
                      >
                        {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                      </button>
                    )}
                    <CalendarKindIcon kind={occ.item.kind} className={cn('w-3.5 h-3.5 shrink-0', color.text)} />
                    <span className={cn('text-xs font-bold truncate', color.text, isDone && 'line-through')}>
                      {occ.item.title}
                    </span>
                  </div>
                  {!readOnly && (
                    <button
                      type="button"
                      title="Duplicar"
                      aria-label={`Duplicar ${occ.item.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDuplicateOccurrence(occ);
                      }}
                      className="opacity-70 group-hover:opacity-100 p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-opacity cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-gray-600 dark:text-dark-text" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Linha do Tempo por Hora */}
      <div className="relative overflow-y-auto max-h-[620px] [color-scheme:light] dark:[color-scheme:dark]">
        <div
          className="relative grid grid-cols-[64px_1fr]"
          style={{ height: `${hours.length * HOUR_HEIGHT_PX}px` }}
        >
          {/* Coluna de horários */}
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

          {/* Área de slots e cards */}
          <div className="relative">
            {hours.map((hour) => {
              const slotTime = `${String(hour).padStart(2, '0')}:00`;
              return (
                <div
                  key={hour}
                  style={{ height: `${HOUR_HEIGHT_PX}px` }}
                  onClick={() => !readOnly && onSlotClick(date, slotTime)}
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
                    left: `calc(${leftPct}% + 4px)`,
                    width: `calc(${widthPct}% - 8px)`,
                  }}
                  className={cn(
                    'group absolute rounded-xl border border-l-4 px-3 py-1.5 shadow-xs overflow-hidden cursor-pointer transition-all flex flex-col justify-between',
                    color.surface,
                    color.border,
                    color.accent,
                    isDone && 'opacity-65'
                  )}
                >
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <CalendarKindIcon kind={item.kind} className={cn('w-3.5 h-3.5 shrink-0', color.text)} />
                        <span className={cn('text-xs font-bold truncate', color.text, isDone && 'line-through')}>
                          {item.title}
                        </span>
                        {item.recurrence && item.recurrence.frequency !== 'none' && (
                          <Repeat className="w-3 h-3 shrink-0 text-gray-500 dark:text-dark-text-muted" />
                        )}
                      </div>
                      <p className="text-[11px] font-semibold text-gray-600 dark:text-dark-text-muted mt-0.5">
                        {item.startTime}
                        {item.endTime ? ` – ${item.endTime}` : ''} • {CALENDAR_KIND_META[item.kind].label}
                      </p>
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
                        className="opacity-70 group-hover:opacity-100 p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-opacity shrink-0 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5 text-gray-600 dark:text-dark-text" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-gray-600 dark:text-dark-text-muted mt-1">
                    {item.instructorName && (
                      <span className="inline-flex items-center gap-1 truncate">
                        <UserCheck className="w-3 h-3" /> {item.instructorName}
                      </span>
                    )}
                    {item.classGroupName && (
                      <span className="inline-flex items-center gap-1 truncate font-semibold">
                        Turma: {item.classGroupName}
                      </span>
                    )}
                    {item.location && (
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3" /> {item.location}
                      </span>
                    )}
                    {item.participants && item.participants.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3 h-3" /> {item.participants.length}
                        {item.maxCapacity ? `/${item.maxCapacity}` : ''}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
