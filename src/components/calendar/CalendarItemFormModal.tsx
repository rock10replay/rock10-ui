import { UserPlus } from 'lucide-react';
import { Button } from '../Button';
import { Input } from '../Input';
import { Modal } from '../Modal';
import { MultiSelect, type MultiSelectOption } from '../MultiSelect';
import { Select } from '../Select';
import { Switch } from '../Switch';
import { Textarea } from '../Textarea';
import { cn } from '../../utils/cn';
import { CalendarKindIcon } from './calendarIcons';
import { CalendarRecurrenceFields } from './CalendarRecurrenceFields';
import {
  CALENDAR_COLOR_OPTIONS,
  CALENDAR_COLOR_STYLES,
  CALENDAR_KIND_META,
  CALENDAR_STATUS_META,
} from './calendarTheme';
import type {
  CalendarClassGroup,
  CalendarInstructor,
  CalendarItem,
  CalendarItemKind,
  CalendarItemStatus,
  CalendarParticipant,
  CalendarResource,
} from './calendarTypes';
import { useCalendarItemForm } from './useCalendarItemForm';

export interface CalendarItemFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem?: CalendarItem | null;
  initialDate: string;
  initialStartTime?: string;
  enabledKinds: CalendarItemKind[];
  instructors: CalendarInstructor[];
  classGroups: CalendarClassGroup[];
  participantsCatalog: CalendarParticipant[];
  locations?: CalendarResource[];
  onSave: (itemData: Omit<CalendarItem, 'id'> & { id?: string }) => void;
  onRegisterParticipant?: (input: Omit<CalendarParticipant, 'id'>) => CalendarParticipant;
}

export function CalendarItemFormModal({
  isOpen,
  onClose,
  editingItem,
  initialDate,
  initialStartTime,
  enabledKinds,
  instructors,
  classGroups,
  participantsCatalog,
  locations = [],
  onSave,
  onRegisterParticipant,
}: CalendarItemFormModalProps) {
  const form = useCalendarItemForm({
    isOpen,
    editingItem,
    initialDate,
    initialStartTime,
    enabledKinds,
    instructors,
    classGroups,
    participantsCatalog,
    onSave,
    onClose,
    onRegisterParticipant,
  });

  const participantOptions: MultiSelectOption[] = participantsCatalog.map((p) => ({
    value: p.id,
    label: p.name,
    description: p.role || p.email,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={editingItem ? 'Editar item da agenda' : 'Novo item na agenda'}
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="calendar-item-form" variant="primary">
            {editingItem ? 'Salvar alterações' : 'Adicionar na agenda'}
          </Button>
        </>
      }
    >
      <form id="calendar-item-form" onSubmit={form.handleSubmit} className="space-y-4">
        {form.errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
            {form.errorMsg}
          </div>
        )}

        <div className="space-y-1.5">
          <span className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-dark-text">
            Tipo de registro
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {enabledKinds.map((itemKind) => {
              const active = form.kind === itemKind;
              return (
                <button
                  key={itemKind}
                  type="button"
                  onClick={() => form.handleKindChange(itemKind)}
                  className={cn(
                    'flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer',
                    active
                      ? 'bg-primary-500 border-primary-500 text-white shadow-xs'
                      : 'bg-gray-50 dark:bg-dark-bg border-gray-200 dark:border-dark-border text-gray-700 dark:text-dark-text hover:border-primary-400'
                  )}
                >
                  <CalendarKindIcon kind={itemKind} className="w-3.5 h-3.5" />
                  <span>{CALENDAR_KIND_META[itemKind].label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
          <Input
            label="Título"
            placeholder="Ex.: Aula Beach Tennis Intermediário"
            value={form.title}
            onChange={(e) => form.setTitle(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-dark-text">
              Cor
            </span>
            <div className="flex items-center gap-1.5 h-10 px-2 rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-bg">
              {CALENDAR_COLOR_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  title={opt.label}
                  aria-label={`Cor ${opt.label}`}
                  onClick={() => {
                    form.setColor(opt.value);
                    form.setColorCustomized(true);
                  }}
                  className={cn(
                    'w-5 h-5 rounded-full transition-transform cursor-pointer',
                    CALENDAR_COLOR_STYLES[opt.value].swatch,
                    form.color === opt.value
                      ? 'ring-2 ring-offset-2 ring-gray-900 dark:ring-white dark:ring-offset-dark-bg scale-110'
                      : 'opacity-70 hover:opacity-100'
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Data inicial"
            type="date"
            value={form.date}
            onChange={(e) => form.setDate(e.target.value)}
            required
          />
          <Input
            label="Data final (opcional)"
            type="date"
            value={form.endDate}
            onChange={(e) => form.setEndDate(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Switch
            label="Dia inteiro / Sem horário fixo"
            checked={form.allDay}
            onChange={(e) => form.setAllDay(e.target.checked)}
            switchSize="sm"
          />

          {!form.allDay && (
            <div className="flex items-center gap-2">
              <Input
                label="Início"
                type="time"
                inputSize="sm"
                fullWidth={false}
                value={form.startTime}
                onChange={(e) => form.setStartTime(e.target.value)}
              />
              <Input
                label="Término"
                type="time"
                inputSize="sm"
                fullWidth={false}
                value={form.endTime}
                onChange={(e) => form.setEndTime(e.target.value)}
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {classGroups.length > 0 && (
            <Select
              label="Turma"
              value={form.classGroupId}
              onChange={(e) => form.handleClassGroupSelect(e.target.value)}
              options={[
                { value: '', label: 'Sem turma vinculada' },
                ...classGroups.map((g) => ({ value: g.id, label: g.name })),
              ]}
            />
          )}

          {instructors.length > 0 ? (
            <Select
              label="Professor / Responsável"
              value={form.instructorId}
              onChange={(e) => form.handleInstructorSelect(e.target.value)}
              options={[
                { value: '', label: 'Sem professor selecionado' },
                ...instructors.map((inst) => ({ value: inst.id, label: inst.name })),
              ]}
            />
          ) : (
            <Input
              label="Professor / Responsável"
              placeholder="Nome do professor"
              value={form.instructorName}
              onChange={(e) => form.setInstructorName(e.target.value)}
            />
          )}

          <div>
            <Input
              label="Local / Quadra / Sala"
              placeholder="Ex.: Quadra 01"
              list="calendar-location-suggestions"
              value={form.location}
              onChange={(e) => form.setLocation(e.target.value)}
            />
            {locations.length > 0 && (
              <datalist id="calendar-location-suggestions">
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.name} />
                ))}
              </datalist>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Lotação máx."
              type="number"
              min={1}
              placeholder="Ex.: 8"
              value={form.maxCapacity}
              onChange={(e) => form.setMaxCapacity(e.target.value)}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => form.setStatus(e.target.value as CalendarItemStatus)}
              options={(Object.keys(CALENDAR_STATUS_META) as CalendarItemStatus[]).map((key) => ({
                value: key,
                label: CALENDAR_STATUS_META[key].label,
              }))}
            />
          </div>
        </div>

        <div className="space-y-2">
          <MultiSelect
            label="Participantes / Alunos"
            placeholder="Selecionar participantes..."
            options={participantOptions}
            value={form.selectedParticipantIds}
            onChange={(vals) => form.setSelectedParticipantIds(vals.map(String))}
            emptyLabel="Nenhum participante cadastrado"
          />

          {onRegisterParticipant && (
            <div className="flex items-center gap-2">
              <Input
                inputSize="sm"
                placeholder="Adicionar participante rápido..."
                value={form.quickParticipantName}
                onChange={(e) => form.setQuickParticipantName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    form.handleQuickAddParticipant();
                  }
                }}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<UserPlus className="w-3.5 h-3.5" />}
                onClick={form.handleQuickAddParticipant}
                disabled={!form.quickParticipantName.trim()}
              >
                Incluir
              </Button>
            </div>
          )}
        </div>

        <CalendarRecurrenceFields value={form.recurrence} onChange={form.setRecurrence} />

        <Textarea
          label="Observações / Descrição"
          placeholder="Detalhes da aula, pauta da reunião ou checklist da tarefa..."
          rows={2}
          value={form.description}
          onChange={(e) => form.setDescription(e.target.value)}
        />
      </form>
    </Modal>
  );
}
