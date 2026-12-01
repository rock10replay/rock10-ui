import { useEffect, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  GraduationCap,
  MapPin,
  Repeat,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Modal } from '../Modal';
import { formatDisplayDate } from './calendarDateUtils';
import { CalendarKindIcon } from './calendarIcons';
import { describeRecurrence } from './calendarRecurrence';
import {
  CALENDAR_KIND_META,
  CALENDAR_STATUS_META,
} from './calendarTheme';
import type { CalendarItem, CalendarOccurrence } from './calendarTypes';

export interface CalendarItemDetailModalProps {
  occurrence: CalendarOccurrence | null;
  onClose: () => void;
  readOnly?: boolean;
  onEdit: (item: CalendarItem) => void;
  onDuplicate: (occurrence: CalendarOccurrence) => void;
  onToggleTaskComplete: (item: CalendarItem) => void;
  onDeleteSeries: (itemId: string) => void;
  onExcludeOccurrence: (itemId: string, occurrenceDate: string) => void;
}

export function CalendarItemDetailModal({
  occurrence,
  onClose,
  readOnly = false,
  onEdit,
  onDuplicate,
  onToggleTaskComplete,
  onDeleteSeries,
  onExcludeOccurrence,
}: CalendarItemDetailModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
  }, [occurrence?.occurrenceId]);

  if (!occurrence) return null;

  const { item, occurrenceDate } = occurrence;
  const statusKey = item.completed ? 'completed' : item.status || 'scheduled';
  const statusMeta = CALENDAR_STATUS_META[statusKey];
  const isRecurring = Boolean(item.recurrence && item.recurrence.frequency !== 'none');

  return (
    <Modal
      isOpen={Boolean(occurrence)}
      onClose={onClose}
      size="md"
      title={item.title}
      footer={
        !readOnly ? (
          <div className="w-full flex flex-col gap-2">
            {confirmDelete ? (
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
                <span className="text-xs font-bold text-rose-700 dark:text-rose-300">
                  {isRecurring ? 'Como deseja excluir?' : 'Confirmar exclusão?'}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                    Cancelar
                  </Button>
                  {isRecurring && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        onExcludeOccurrence(item.id, occurrenceDate);
                        onClose();
                      }}
                    >
                      Só esta ocorrência
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      onDeleteSeries(item.id);
                      onClose();
                    }}
                  >
                    {isRecurring ? 'Toda a série' : 'Confirmar exclusão'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  leftIcon={<Trash2 className="w-4 h-4" />}
                  onClick={() => setConfirmDelete(true)}
                >
                  Excluir
                </Button>

                <div className="flex flex-wrap items-center gap-2">
                  {item.kind === 'task' && (
                    <Button
                      type="button"
                      variant="success"
                      size="sm"
                      leftIcon={<CheckCircle2 className="w-4 h-4" />}
                      onClick={() => {
                        onToggleTaskComplete(item);
                        onClose();
                      }}
                    >
                      {item.completed ? 'Reabrir' : 'Concluir'}
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    leftIcon={<Copy className="w-4 h-4" />}
                    onClick={() => {
                      onClose();
                      onDuplicate(occurrence);
                    }}
                  >
                    Duplicar
                  </Button>

                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    leftIcon={<Edit3 className="w-4 h-4" />}
                    onClick={() => {
                      onClose();
                      onEdit(item);
                    }}
                  >
                    Editar
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : undefined
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary" size="md">
            <CalendarKindIcon kind={item.kind} className="w-3.5 h-3.5" />
            {CALENDAR_KIND_META[item.kind].label}
          </Badge>
          <Badge variant={statusMeta.badgeVariant} size="md">
            {statusMeta.label}
          </Badge>
          {isRecurring && (
            <Badge variant="purple" size="md">
              <Repeat className="w-3.5 h-3.5" />
              {describeRecurrence(item.recurrence)}
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2 text-gray-700 dark:text-dark-text">
            <CalendarIcon className="w-4 h-4 text-primary-500 shrink-0" />
            <div>
              <span className="block text-[11px] text-gray-400">Data</span>
              <span className="font-bold">{formatDisplayDate(occurrenceDate)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-gray-700 dark:text-dark-text">
            <Clock className="w-4 h-4 text-primary-500 shrink-0" />
            <div>
              <span className="block text-[11px] text-gray-400">Horário</span>
              <span className="font-bold">
                {item.allDay || !item.startTime
                  ? 'Dia inteiro'
                  : `${item.startTime}${item.endTime ? ` – ${item.endTime}` : ''}`}
              </span>
            </div>
          </div>

          {item.instructorName && (
            <div className="flex items-center gap-2 text-gray-700 dark:text-dark-text">
              <UserCheck className="w-4 h-4 text-primary-500 shrink-0" />
              <div>
                <span className="block text-[11px] text-gray-400">Professor / Responsável</span>
                <span className="font-bold">{item.instructorName}</span>
              </div>
            </div>
          )}

          {item.classGroupName && (
            <div className="flex items-center gap-2 text-gray-700 dark:text-dark-text">
              <GraduationCap className="w-4 h-4 text-primary-500 shrink-0" />
              <div>
                <span className="block text-[11px] text-gray-400">Turma</span>
                <span className="font-bold">{item.classGroupName}</span>
              </div>
            </div>
          )}

          {item.location && (
            <div className="flex items-center gap-2 text-gray-700 dark:text-dark-text">
              <MapPin className="w-4 h-4 text-primary-500 shrink-0" />
              <div>
                <span className="block text-[11px] text-gray-400">Local</span>
                <span className="font-bold">{item.location}</span>
              </div>
            </div>
          )}
        </div>

        {item.description && (
          <div className="p-3 rounded-xl bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border text-xs text-gray-700 dark:text-dark-text whitespace-pre-line">
            {item.description}
          </div>
        )}

        {item.participants && item.participants.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-dark-text-muted">
              <Users className="w-3.5 h-3.5" />
              <span>
                Participantes ({item.participants.length}
                {item.maxCapacity ? `/${item.maxCapacity}` : ''})
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {item.participants.map((p) => (
                <span
                  key={p.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-dark-bg border border-gray-200 dark:border-dark-border text-xs font-semibold text-gray-800 dark:text-dark-text"
                >
                  <span>{p.name}</span>
                  {p.role && (
                    <span className="text-[10px] text-gray-500 dark:text-dark-text-muted">
                      ({p.role})
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
