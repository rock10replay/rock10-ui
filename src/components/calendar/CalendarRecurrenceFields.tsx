import { Repeat } from 'lucide-react';
import { Input } from '../Input';
import { Select } from '../Select';
import { cn } from '../../utils/cn';
import { getWeekdayLabels } from './calendarDateUtils';
import { describeRecurrence } from './calendarRecurrence';
import type { CalendarRecurrenceFrequency, CalendarRecurrenceRule } from './calendarTypes';

export interface CalendarRecurrenceFieldsProps {
  value: CalendarRecurrenceRule;
  onChange: (next: CalendarRecurrenceRule) => void;
}

const FREQUENCY_OPTIONS: { value: CalendarRecurrenceFrequency; label: string }[] = [
  { value: 'none', label: 'Não se repete' },
  { value: 'daily', label: 'Diária' },
  { value: 'weekly', label: 'Semanal' },
  { value: 'biweekly', label: 'Quinzenal' },
  { value: 'monthly', label: 'Mensal' },
  { value: 'yearly', label: 'Anual' },
];

type RecurrenceEndMode = 'never' | 'date' | 'count';

export function CalendarRecurrenceFields({ value, onChange }: CalendarRecurrenceFieldsProps) {
  const weekdayLabels = getWeekdayLabels(0, 'short');
  const isActive = value.frequency !== 'none';
  const showWeekdays = value.frequency === 'weekly' || value.frequency === 'biweekly';

  const endMode: RecurrenceEndMode =
    value.endDate !== undefined ? 'date' : value.count !== undefined ? 'count' : 'never';

  const handleFrequencyChange = (frequency: CalendarRecurrenceFrequency) => {
    if (frequency === 'none') {
      onChange({ frequency: 'none' });
      return;
    }
    onChange({
      ...value,
      frequency,
      interval: value.interval || 1,
    });
  };

  const toggleWeekday = (dayIndex: number) => {
    const current = value.daysOfWeek || [];
    const nextDays = current.includes(dayIndex)
      ? current.filter((d) => d !== dayIndex)
      : [...current, dayIndex].sort((a, b) => a - b);
    onChange({ ...value, daysOfWeek: nextDays });
  };

  const handleEndModeChange = (mode: RecurrenceEndMode) => {
    if (mode === 'never') {
      onChange({ ...value, endDate: undefined, count: undefined });
    } else if (mode === 'date') {
      onChange({ ...value, count: undefined, endDate: value.endDate || '' });
    } else {
      onChange({ ...value, endDate: undefined, count: value.count || 10 });
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50/60 dark:bg-dark-bg/50 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-dark-text">
          <Repeat className="w-4 h-4 text-primary-500" />
          <span>Recorrência</span>
        </div>
        <span className="text-xs font-medium text-gray-500 dark:text-dark-text-muted">
          {describeRecurrence(value)}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Select
          label="Frequência"
          selectSize="sm"
          value={value.frequency}
          onChange={(e) => handleFrequencyChange(e.target.value as CalendarRecurrenceFrequency)}
          options={FREQUENCY_OPTIONS}
        />

        {isActive && (
          <Input
            label="A cada (intervalo)"
            type="number"
            min={1}
            max={99}
            inputSize="sm"
            value={String(value.interval ?? 1)}
            onChange={(e) =>
              onChange({
                ...value,
                interval: Math.max(1, Number(e.target.value) || 1),
              })
            }
          />
        )}
      </div>

      {showWeekdays && (
        <div className="space-y-1.5">
          <span className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-dark-text">
            Dias da semana
          </span>
          <div className="flex flex-wrap gap-1.5">
            {weekdayLabels.map((label, idx) => {
              const selected = (value.daysOfWeek || []).includes(idx);
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleWeekday(idx)}
                  className={cn(
                    'h-8 px-2.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer',
                    selected
                      ? 'bg-primary-500 border-primary-500 text-white'
                      : 'bg-white dark:bg-dark-surface border-gray-200 dark:border-dark-border text-gray-600 dark:text-dark-text-muted hover:border-primary-400'
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {isActive && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Término da recorrência"
            selectSize="sm"
            value={endMode}
            onChange={(e) => handleEndModeChange(e.target.value as RecurrenceEndMode)}
            options={[
              { value: 'never', label: 'Sem data limite' },
              { value: 'date', label: 'Até uma data' },
              { value: 'count', label: 'Após N ocorrências' },
            ]}
          />

          {endMode === 'date' && (
            <Input
              label="Data limite"
              type="date"
              inputSize="sm"
              value={value.endDate || ''}
              onChange={(e) => onChange({ ...value, endDate: e.target.value })}
            />
          )}

          {endMode === 'count' && (
            <Input
              label="Quantidade de repetições"
              type="number"
              min={1}
              max={365}
              inputSize="sm"
              value={String(value.count ?? 10)}
              onChange={(e) =>
                onChange({
                  ...value,
                  count: Math.max(1, Number(e.target.value) || 1),
                })
              }
            />
          )}
        </div>
      )}
    </div>
  );
}
