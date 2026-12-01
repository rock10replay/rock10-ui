import { cn } from '../../utils/cn';
import {
  formatLocalDate,
  getMonthGridDates,
  getMonthName,
  getTodayDateString,
  getWeekdayLabels,
  parseLocalDate,
} from './calendarDateUtils';
import { CALENDAR_COLOR_STYLES, resolveItemColor } from './calendarTheme';
import type { CalendarOccurrence } from './calendarTypes';

export interface CalendarYearViewProps {
  currentDate: string;
  weekStartsOn: 0 | 1;
  occurrencesByDate: Map<string, CalendarOccurrence[]>;
  onSelectMonth: (monthFirstDate: string) => void;
  onSelectDay: (date: string) => void;
}

export function CalendarYearView({
  currentDate,
  weekStartsOn,
  occurrencesByDate,
  onSelectMonth,
  onSelectDay,
}: CalendarYearViewProps) {
  const year = parseLocalDate(currentDate).getFullYear();
  const today = getTodayDateString();
  const weekdayInitials = getWeekdayLabels(weekStartsOn, 'short').map((l) => l.charAt(0));
  const months = Array.from({ length: 12 }, (_, idx) => idx);

  return (
    <div
      className="p-4 sm:p-5 bg-white dark:bg-dark-surface grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      data-testid="calendar-year-view"
    >
      {months.map((monthIdx) => {
        const monthFirstDate = formatLocalDate(new Date(year, monthIdx, 1));
        const cells = getMonthGridDates(monthFirstDate, weekStartsOn);
        const monthPrefix = monthFirstDate.slice(0, 7);

        let monthCount = 0;
        for (const [dateKey, list] of occurrencesByDate.entries()) {
          if (dateKey.startsWith(monthPrefix)) {
            monthCount += list.length;
          }
        }

        return (
          <div
            key={monthIdx}
            className="rounded-2xl border border-gray-200 dark:border-dark-border bg-gray-50/50 dark:bg-dark-bg/40 p-3 flex flex-col gap-2"
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => onSelectMonth(monthFirstDate)}
                className="text-sm font-bold text-gray-900 dark:text-dark-text hover:text-primary-600 dark:hover:text-primary-400 transition-colors cursor-pointer"
              >
                {getMonthName(monthIdx)}
              </button>
              {monthCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300">
                  {monthCount}
                </span>
              )}
            </div>

            <div className="grid grid-cols-7 gap-0.5 text-center">
              {weekdayInitials.map((initial, i) => (
                <span
                  key={`${monthIdx}-wk-${i}`}
                  className="text-[10px] font-bold text-gray-400 dark:text-dark-text-muted py-1"
                >
                  {initial}
                </span>
              ))}

              {cells.map((cell) => {
                if (!cell.inCurrentMonth) {
                  return <span key={cell.date} className="h-7" />;
                }

                const dayOccurrences = occurrencesByDate.get(cell.date) || [];
                const isToday = cell.date === today;
                const firstColor = dayOccurrences[0]
                  ? CALENDAR_COLOR_STYLES[resolveItemColor(dayOccurrences[0].item)]
                  : null;

                return (
                  <button
                    key={cell.date}
                    type="button"
                    onClick={() => onSelectDay(cell.date)}
                    title={
                      dayOccurrences.length > 0
                        ? `${dayOccurrences.length} item(ns) em ${cell.date}`
                        : cell.date
                    }
                    className={cn(
                      'relative h-7 rounded-lg text-[11px] font-semibold flex flex-col items-center justify-center transition-colors cursor-pointer',
                      isToday
                        ? 'bg-primary-500 text-white font-bold shadow-xs'
                        : dayOccurrences.length > 0
                        ? 'bg-white dark:bg-dark-surface text-gray-900 dark:text-dark-text hover:bg-primary-50 dark:hover:bg-primary-950/40 font-bold'
                        : 'text-gray-700 dark:text-dark-text-muted hover:bg-gray-200/70 dark:hover:bg-dark-surface-light'
                    )}
                  >
                    <span>{cell.dayNumber}</span>
                    {firstColor && !isToday && (
                      <span className={cn('w-1.5 h-1.5 rounded-full -mt-0.5', firstColor.dot)} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
