import { FormEvent, useEffect, useState } from 'react';
import { Copy } from 'lucide-react';
import { Button } from '../Button';
import { Input } from '../Input';
import { Modal } from '../Modal';
import { Switch } from '../Switch';
import { addDays, addMonths, formatDisplayDate } from './calendarDateUtils';
import type { CalendarDuplicateOptions, CalendarOccurrence } from './calendarTypes';

export interface CalendarDuplicateModalProps {
  occurrence: CalendarOccurrence | null;
  onClose: () => void;
  onConfirm: (occurrence: CalendarOccurrence, options: CalendarDuplicateOptions) => void;
}

export function CalendarDuplicateModal({
  occurrence,
  onClose,
  onConfirm,
}: CalendarDuplicateModalProps) {
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [keepParticipants, setKeepParticipants] = useState(true);
  const [keepRecurrence, setKeepRecurrence] = useState(false);

  useEffect(() => {
    if (!occurrence) return;
    const { item, occurrenceDate } = occurrence;
    setTitle(`${item.title} (Cópia)`);
    setTargetDate(addDays(occurrenceDate, 1));
    setStartTime(item.startTime || '');
    setEndTime(item.endTime || '');
    setKeepParticipants(true);
    setKeepRecurrence(false);
  }, [occurrence]);

  if (!occurrence) return null;

  const hasRecurrence = Boolean(
    occurrence.item.recurrence && occurrence.item.recurrence.frequency !== 'none'
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!targetDate) return;
    onConfirm(occurrence, {
      title: title.trim() || `${occurrence.item.title} (Cópia)`,
      targetDate,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      keepParticipants,
      keepRecurrence,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={Boolean(occurrence)}
      onClose={onClose}
      size="sm"
      title="Duplicar item da agenda"
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="calendar-duplicate-form"
            variant="primary"
            leftIcon={<Copy className="w-4 h-4" />}
          >
            Duplicar
          </Button>
        </>
      }
    >
      <form id="calendar-duplicate-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 rounded-xl bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border text-xs">
          <span className="text-gray-500 dark:text-dark-text-muted">Origem: </span>
          <strong className="text-gray-900 dark:text-dark-text">{occurrence.item.title}</strong>
          <span className="block text-[11px] text-gray-500 dark:text-dark-text-muted mt-0.5">
            {formatDisplayDate(occurrence.occurrenceDate)}
            {occurrence.item.startTime ? ` • ${occurrence.item.startTime}` : ''}
          </span>
        </div>

        <Input
          label="Título da cópia"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="space-y-2">
          <Input
            label="Data de destino"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            required
          />

          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setTargetDate(addDays(occurrence.occurrenceDate, 1))}
            >
              +1 dia
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setTargetDate(addDays(occurrence.occurrenceDate, 7))}
            >
              +1 semana
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setTargetDate(addMonths(occurrence.occurrenceDate, 1))}
            >
              +1 mês
            </Button>
          </div>
        </div>

        {!occurrence.item.allDay && (
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Início"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
            <Input
              label="Término"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
        )}

        <div className="space-y-2.5 pt-1">
          <Switch
            label="Manter participantes"
            checked={keepParticipants}
            onChange={(e) => setKeepParticipants(e.target.checked)}
            switchSize="sm"
          />

          {hasRecurrence && (
            <Switch
              label="Manter regra de recorrência"
              checked={keepRecurrence}
              onChange={(e) => setKeepRecurrence(e.target.checked)}
              switchSize="sm"
            />
          )}
        </div>
      </form>
    </Modal>
  );
}
