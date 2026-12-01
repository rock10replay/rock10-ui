import { FormEvent, useEffect, useState } from 'react';
import { timeToMinutes } from './calendarDateUtils';
import { CALENDAR_KIND_META } from './calendarTheme';
import type {
  CalendarClassGroup,
  CalendarColor,
  CalendarInstructor,
  CalendarItem,
  CalendarItemKind,
  CalendarItemStatus,
  CalendarParticipant,
  CalendarRecurrenceRule,
} from './calendarTypes';

const DEFAULT_RECURRENCE: CalendarRecurrenceRule = { frequency: 'none' };

export interface UseCalendarItemFormOptions {
  isOpen: boolean;
  editingItem?: CalendarItem | null;
  initialDate: string;
  initialStartTime?: string;
  enabledKinds: CalendarItemKind[];
  instructors: CalendarInstructor[];
  classGroups: CalendarClassGroup[];
  participantsCatalog: CalendarParticipant[];
  onSave: (itemData: Omit<CalendarItem, 'id'> & { id?: string }) => void;
  onClose: () => void;
  onRegisterParticipant?: (input: Omit<CalendarParticipant, 'id'>) => CalendarParticipant;
}

export function useCalendarItemForm({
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
}: UseCalendarItemFormOptions) {
  const [kind, setKind] = useState<CalendarItemKind>(enabledKinds[0] || 'event');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(initialDate);
  const [endDate, setEndDate] = useState('');
  const [allDay, setAllDay] = useState(false);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:00');
  const [color, setColor] = useState<CalendarColor>('primary');
  const [colorCustomized, setColorCustomized] = useState(false);
  const [status, setStatus] = useState<CalendarItemStatus>('scheduled');
  const [classGroupId, setClassGroupId] = useState('');
  const [instructorId, setInstructorId] = useState('');
  const [instructorName, setInstructorName] = useState('');
  const [location, setLocation] = useState('');
  const [maxCapacity, setMaxCapacity] = useState('');
  const [selectedParticipantIds, setSelectedParticipantIds] = useState<string[]>([]);
  const [quickParticipantName, setQuickParticipantName] = useState('');
  const [recurrence, setRecurrence] = useState<CalendarRecurrenceRule>(DEFAULT_RECURRENCE);
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setQuickParticipantName('');

    if (editingItem) {
      setKind(editingItem.kind);
      setTitle(editingItem.title);
      setDate(editingItem.date);
      setEndDate(editingItem.endDate || '');
      setAllDay(Boolean(editingItem.allDay));
      setStartTime(editingItem.startTime || '08:00');
      setEndTime(editingItem.endTime || '09:00');
      setColor(editingItem.color || CALENDAR_KIND_META[editingItem.kind].defaultColor);
      setColorCustomized(Boolean(editingItem.color));
      setStatus(editingItem.status || 'scheduled');
      setClassGroupId(editingItem.classGroupId || '');
      setInstructorId(editingItem.instructorId || '');
      setInstructorName(editingItem.instructorName || '');
      setLocation(editingItem.location || '');
      setMaxCapacity(editingItem.maxCapacity ? String(editingItem.maxCapacity) : '');
      setSelectedParticipantIds((editingItem.participants || []).map((p) => p.id));
      setRecurrence(editingItem.recurrence || DEFAULT_RECURRENCE);
      setDescription(editingItem.description || '');
      return;
    }

    const defaultKind = enabledKinds[0] || 'event';
    const st = initialStartTime || '08:00';
    const [hh, mm] = st.split(':').map(Number);
    const nextHour = `${String(Math.min(23, (hh || 8) + 1)).padStart(2, '0')}:${String(mm || 0).padStart(2, '0')}`;

    setKind(defaultKind);
    setTitle('');
    setDate(initialDate);
    setEndDate('');
    setAllDay(false);
    setStartTime(st);
    setEndTime(nextHour);
    setColor(CALENDAR_KIND_META[defaultKind].defaultColor);
    setColorCustomized(false);
    setStatus('scheduled');
    setClassGroupId('');
    setInstructorId('');
    setInstructorName('');
    setLocation('');
    setMaxCapacity('');
    setSelectedParticipantIds([]);
    setRecurrence(DEFAULT_RECURRENCE);
    setDescription('');
  }, [isOpen, editingItem, initialDate, initialStartTime, enabledKinds]);

  const handleKindChange = (nextKind: CalendarItemKind) => {
    setKind(nextKind);
    if (!colorCustomized) setColor(CALENDAR_KIND_META[nextKind].defaultColor);
  };

  const handleClassGroupSelect = (groupId: string) => {
    setClassGroupId(groupId);
    const group = classGroups.find((g) => g.id === groupId);
    if (!group) return;
    if (!title.trim()) setTitle(group.name);
    if (group.instructorId) {
      setInstructorId(group.instructorId);
      const inst = instructors.find((i) => i.id === group.instructorId);
      if (inst) setInstructorName(inst.name);
    }
    if (group.location) setLocation(group.location);
    if (group.maxCapacity) setMaxCapacity(String(group.maxCapacity));
    if (group.color && !colorCustomized) setColor(group.color);
  };

  const handleInstructorSelect = (nextId: string) => {
    setInstructorId(nextId);
    const inst = instructors.find((i) => i.id === nextId);
    setInstructorName(inst ? inst.name : '');
  };

  const handleQuickAddParticipant = () => {
    const trimmed = quickParticipantName.trim();
    if (!trimmed || !onRegisterParticipant) return;
    const created = onRegisterParticipant({ name: trimmed, status: 'confirmed' });
    setSelectedParticipantIds((prev) => Array.from(new Set([...prev, created.id])));
    setQuickParticipantName('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Informe o título do item.');
      return;
    }
    if (!date) {
      setErrorMsg('Informe a data.');
      return;
    }
    if (endDate && endDate < date) {
      setErrorMsg('A data final não pode ser anterior à data inicial.');
      return;
    }
    if (!allDay && startTime && endTime && timeToMinutes(endTime) <= timeToMinutes(startTime)) {
      setErrorMsg('O horário final deve ser maior que o horário inicial.');
      return;
    }

    const participantMap = new Map(participantsCatalog.map((p) => [p.id, p]));
    const resolvedParticipants = selectedParticipantIds
      .map((id) => participantMap.get(id))
      .filter((p): p is CalendarParticipant => Boolean(p));
    const selectedGroup = classGroups.find((g) => g.id === classGroupId);

    onSave({
      id: editingItem?.id,
      title: title.trim(),
      description: description.trim() || undefined,
      kind,
      date,
      endDate: endDate || undefined,
      allDay,
      startTime: allDay ? undefined : startTime || undefined,
      endTime: allDay ? undefined : endTime || undefined,
      color,
      status,
      completed: status === 'completed',
      classGroupId: classGroupId || undefined,
      classGroupName: selectedGroup?.name || editingItem?.classGroupName,
      instructorId: instructorId || undefined,
      instructorName: instructorName.trim() || undefined,
      location: location.trim() || undefined,
      maxCapacity: maxCapacity ? Math.max(1, Number(maxCapacity)) : undefined,
      participants: resolvedParticipants,
      recurrence:
        recurrence.frequency === 'none'
          ? undefined
          : {
              ...recurrence,
              endDate: recurrence.endDate || undefined,
            },
    });
    onClose();
  };

  return {
    kind,
    title,
    setTitle,
    date,
    setDate,
    endDate,
    setEndDate,
    allDay,
    setAllDay,
    startTime,
    setStartTime,
    endTime,
    setEndTime,
    color,
    setColor,
    setColorCustomized,
    status,
    setStatus,
    classGroupId,
    instructorId,
    instructorName,
    setInstructorName,
    location,
    setLocation,
    maxCapacity,
    setMaxCapacity,
    selectedParticipantIds,
    setSelectedParticipantIds,
    quickParticipantName,
    setQuickParticipantName,
    recurrence,
    setRecurrence,
    description,
    setDescription,
    errorMsg,
    handleKindChange,
    handleClassGroupSelect,
    handleInstructorSelect,
    handleQuickAddParticipant,
    handleSubmit,
  };
}
