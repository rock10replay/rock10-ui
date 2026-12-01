export type CalendarView = 'day' | 'week' | 'month' | 'year';

export type CalendarItemKind = 'event' | 'task' | 'class' | 'schedule';

export type CalendarColor =
  | 'primary'
  | 'secondary'
  | 'blue'
  | 'purple'
  | 'amber'
  | 'rose'
  | 'emerald'
  | 'slate';

export type CalendarItemStatus = 'scheduled' | 'completed' | 'cancelled' | 'pending';

export type CalendarRecurrenceFrequency =
  | 'none'
  | 'daily'
  | 'weekly'
  | 'biweekly'
  | 'monthly'
  | 'yearly';

export interface CalendarRecurrenceRule {
  frequency: CalendarRecurrenceFrequency;
  /** Intervalo entre ciclos (ex.: 2 = a cada 2 semanas). Padrão: 1 */
  interval?: number;
  /** Dias da semana (0 = Dom .. 6 = Sáb) para frequência weekly / biweekly */
  daysOfWeek?: number[];
  /** Data limite inclusiva no formato YYYY-MM-DD */
  endDate?: string;
  /** Quantidade máxima de ocorrências */
  count?: number;
  /** Datas individuais removidas/canceladas da série (YYYY-MM-DD) */
  exceptionDates?: string[];
}

export interface CalendarParticipant {
  id: string;
  name: string;
  role?: string;
  email?: string;
  avatarUrl?: string;
  status?: 'confirmed' | 'pending' | 'declined';
}

export interface CalendarInstructor {
  id: string;
  name: string;
  specialty?: string;
  color?: CalendarColor;
  avatarUrl?: string;
}

export interface CalendarClassGroup {
  id: string;
  name: string;
  modality?: string;
  instructorId?: string;
  location?: string;
  maxCapacity?: number;
  color?: CalendarColor;
}

export interface CalendarResource {
  id: string;
  name: string;
  category?: string;
}

export interface CalendarItem {
  id: string;
  title: string;
  description?: string;
  kind: CalendarItemKind;
  /** Data de início no formato local YYYY-MM-DD */
  date: string;
  /** Data de término opcional para eventos multi-dia (YYYY-MM-DD) */
  endDate?: string;
  /** Horário de início HH:mm */
  startTime?: string;
  /** Horário de término HH:mm */
  endTime?: string;
  allDay?: boolean;
  color?: CalendarColor;
  status?: CalendarItemStatus;
  completed?: boolean;
  participants?: CalendarParticipant[];
  instructorId?: string;
  instructorName?: string;
  classGroupId?: string;
  classGroupName?: string;
  location?: string;
  maxCapacity?: number;
  recurrence?: CalendarRecurrenceRule;
  tags?: string[];
  meta?: Record<string, unknown>;
}

export interface CalendarOccurrence {
  occurrenceId: string;
  sourceId: string;
  occurrenceDate: string;
  isRecurringInstance: boolean;
  item: CalendarItem;
}

export interface CalendarDuplicateOptions {
  targetDate: string;
  startTime?: string;
  endTime?: string;
  title?: string;
  titleSuffix?: string;
  keepRecurrence?: boolean;
  keepParticipants?: boolean;
}

export interface CalendarFilterState {
  search: string;
  kinds: CalendarItemKind[];
  instructorId: string;
  classGroupId: string;
  participantId: string;
  location: string;
}

export interface CalendarProps {
  items?: CalendarItem[];
  defaultItems?: CalendarItem[];
  onItemsChange?: (items: CalendarItem[]) => void;

  onCreateItem?: (item: CalendarItem) => void;
  onUpdateItem?: (item: CalendarItem) => void;
  onDeleteItem?: (itemId: string, item: CalendarItem) => void;
  onDuplicateItem?: (
    duplicated: CalendarItem,
    source: CalendarItem,
    options: CalendarDuplicateOptions
  ) => void;
  onToggleTaskComplete?: (item: CalendarItem, completed: boolean) => void;
  onSelectOccurrence?: (occurrence: CalendarOccurrence) => void;
  onSlotClick?: (date: string, startTime?: string) => void;

  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;

  date?: string;
  defaultDate?: string;
  onDateChange?: (date: string) => void;

  instructors?: CalendarInstructor[];
  onAddInstructor?: (instructor: CalendarInstructor) => void;

  classGroups?: CalendarClassGroup[];
  onAddClassGroup?: (classGroup: CalendarClassGroup) => void;

  participants?: CalendarParticipant[];
  onAddParticipant?: (participant: CalendarParticipant) => void;

  locations?: CalendarResource[];

  startHour?: number;
  endHour?: number;
  weekStartsOn?: 0 | 1;
  locale?: string;
  readOnly?: boolean;
  enableFilters?: boolean;
  enableCatalogManagement?: boolean;
  enabledKinds?: CalendarItemKind[];
  className?: string;
}
