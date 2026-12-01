import { useCallback, useMemo, useState } from 'react';
import { getTodayDateString, getVisibleRange, stepDateByView } from './calendarDateUtils';
import {
  countActiveFilters,
  filterCalendarItems,
  groupOccurrencesByDate,
  INITIAL_CALENDAR_FILTERS,
} from './calendarFiltering';
import { buildDuplicatedItem } from './calendarRecurrence';
import { DEFAULT_ENABLED_KINDS } from './calendarTheme';
import type {
  CalendarClassGroup,
  CalendarDuplicateOptions,
  CalendarFilterState,
  CalendarInstructor,
  CalendarItem,
  CalendarItemKind,
  CalendarParticipant,
  CalendarProps,
  CalendarView,
} from './calendarTypes';

function generateCalendarId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function useCalendarState(props: CalendarProps) {
  const {
    items: controlledItems,
    defaultItems = [],
    onItemsChange,
    onCreateItem,
    onUpdateItem,
    onDeleteItem,
    onDuplicateItem,
    onToggleTaskComplete,
    view: controlledView,
    defaultView = 'week',
    onViewChange,
    date: controlledDate,
    defaultDate,
    onDateChange,
    instructors: propInstructors = [],
    onAddInstructor,
    classGroups: propClassGroups = [],
    onAddClassGroup,
    participants: propParticipants = [],
    onAddParticipant,
    weekStartsOn = 0,
    enabledKinds = DEFAULT_ENABLED_KINDS,
  } = props;

  const [internalView, setInternalView] = useState<CalendarView>(defaultView);
  const [internalDate, setInternalDate] = useState<string>(() => defaultDate || getTodayDateString());
  const [internalItems, setInternalItems] = useState<CalendarItem[]>(defaultItems);
  const [extraInstructors, setExtraInstructors] = useState<CalendarInstructor[]>([]);
  const [extraClassGroups, setExtraClassGroups] = useState<CalendarClassGroup[]>([]);
  const [extraParticipants, setExtraParticipants] = useState<CalendarParticipant[]>([]);
  const [filters, setFilters] = useState<CalendarFilterState>(INITIAL_CALENDAR_FILTERS);

  const currentView = controlledView ?? internalView;
  const currentDate = controlledDate ?? internalDate;
  const items = controlledItems ?? internalItems;

  const instructors = useMemo(() => {
    const map = new Map<string, CalendarInstructor>();
    for (const inst of [...propInstructors, ...extraInstructors]) map.set(inst.id, inst);
    return Array.from(map.values());
  }, [propInstructors, extraInstructors]);

  const classGroups = useMemo(() => {
    const map = new Map<string, CalendarClassGroup>();
    for (const grp of [...propClassGroups, ...extraClassGroups]) map.set(grp.id, grp);
    return Array.from(map.values());
  }, [propClassGroups, extraClassGroups]);

  const participantsCatalog = useMemo(() => {
    const map = new Map<string, CalendarParticipant>();
    for (const p of [...propParticipants, ...extraParticipants]) map.set(p.id, p);
    for (const item of items) {
      for (const p of item.participants || []) {
        if (!map.has(p.id)) map.set(p.id, p);
      }
    }
    return Array.from(map.values());
  }, [propParticipants, extraParticipants, items]);

  const commitItems = useCallback(
    (nextItems: CalendarItem[]) => {
      if (controlledItems === undefined) setInternalItems(nextItems);
      onItemsChange?.(nextItems);
    },
    [controlledItems, onItemsChange]
  );

  const setView = useCallback(
    (nextView: CalendarView) => {
      if (controlledView === undefined) setInternalView(nextView);
      onViewChange?.(nextView);
    },
    [controlledView, onViewChange]
  );

  const setDate = useCallback(
    (nextDate: string) => {
      if (controlledDate === undefined) setInternalDate(nextDate);
      onDateChange?.(nextDate);
    },
    [controlledDate, onDateChange]
  );

  const navigateStep = useCallback(
    (direction: -1 | 1) => setDate(stepDateByView(currentDate, currentView, direction)),
    [currentDate, currentView, setDate]
  );

  const goToday = useCallback(() => setDate(getTodayDateString()), [setDate]);

  const createItem = useCallback(
    (itemInput: Omit<CalendarItem, 'id'> & { id?: string }) => {
      const created: CalendarItem = { ...itemInput, id: itemInput.id || generateCalendarId('cal') };
      commitItems([...items, created]);
      onCreateItem?.(created);
      return created;
    },
    [items, commitItems, onCreateItem]
  );

  const updateItem = useCallback(
    (updated: CalendarItem) => {
      commitItems(items.map((entry) => (entry.id === updated.id ? updated : entry)));
      onUpdateItem?.(updated);
      return updated;
    },
    [items, commitItems, onUpdateItem]
  );

  const deleteItem = useCallback(
    (itemId: string) => {
      const target = items.find((entry) => entry.id === itemId);
      if (!target) return;
      commitItems(items.filter((entry) => entry.id !== itemId));
      onDeleteItem?.(itemId, target);
    },
    [items, commitItems, onDeleteItem]
  );

  const excludeOccurrenceDate = useCallback(
    (itemId: string, occurrenceDate: string) => {
      const target = items.find((entry) => entry.id === itemId);
      if (!target) return;
      const existing = target.recurrence?.exceptionDates || [];
      updateItem({
        ...target,
        recurrence: {
          frequency: target.recurrence?.frequency ?? 'none',
          ...target.recurrence,
          exceptionDates: Array.from(new Set([...existing, occurrenceDate])),
        },
      });
    },
    [items, updateItem]
  );

  const duplicateItem = useCallback(
    (source: CalendarItem, options: CalendarDuplicateOptions) => {
      const duplicated = buildDuplicatedItem(source, options, () => generateCalendarId('cal'));
      commitItems([...items, duplicated]);
      onDuplicateItem?.(duplicated, source, options);
      return duplicated;
    },
    [items, commitItems, onDuplicateItem]
  );

  const toggleTaskComplete = useCallback(
    (item: CalendarItem) => {
      const nextCompleted = !item.completed;
      const updated: CalendarItem = {
        ...item,
        completed: nextCompleted,
        status: nextCompleted ? 'completed' : 'scheduled',
      };
      updateItem(updated);
      onToggleTaskComplete?.(updated, nextCompleted);
    },
    [updateItem, onToggleTaskComplete]
  );

  const registerInstructor = useCallback(
    (input: Omit<CalendarInstructor, 'id'> & { id?: string }) => {
      const created: CalendarInstructor = { ...input, id: input.id || generateCalendarId('inst') };
      setExtraInstructors((prev) => [...prev, created]);
      onAddInstructor?.(created);
      return created;
    },
    [onAddInstructor]
  );

  const registerClassGroup = useCallback(
    (input: Omit<CalendarClassGroup, 'id'> & { id?: string }) => {
      const created: CalendarClassGroup = { ...input, id: input.id || generateCalendarId('grp') };
      setExtraClassGroups((prev) => [...prev, created]);
      onAddClassGroup?.(created);
      return created;
    },
    [onAddClassGroup]
  );

  const registerParticipant = useCallback(
    (input: Omit<CalendarParticipant, 'id'> & { id?: string }) => {
      const created: CalendarParticipant = { ...input, id: input.id || generateCalendarId('part') };
      setExtraParticipants((prev) => [...prev, created]);
      onAddParticipant?.(created);
      return created;
    },
    [onAddParticipant]
  );

  const toggleKindFilter = useCallback((kind: CalendarItemKind) => {
    setFilters((prev) => {
      const exists = prev.kinds.includes(kind);
      return {
        ...prev,
        kinds: exists ? prev.kinds.filter((k) => k !== kind) : [...prev.kinds, kind],
      };
    });
  }, []);

  const clearFilters = useCallback(() => setFilters(INITIAL_CALENDAR_FILTERS), []);

  const visibleRange = useMemo(
    () => getVisibleRange(currentDate, currentView, weekStartsOn),
    [currentDate, currentView, weekStartsOn]
  );

  const filteredItems = useMemo(
    () => filterCalendarItems(items, filters, enabledKinds),
    [items, filters, enabledKinds]
  );

  const { occurrences, occurrencesByDate } = useMemo(
    () => groupOccurrencesByDate(filteredItems, visibleRange.start, visibleRange.end),
    [filteredItems, visibleRange]
  );

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  return {
    currentView,
    setView,
    currentDate,
    setDate,
    navigateStep,
    goToday,
    items,
    instructors,
    classGroups,
    participantsCatalog,
    filters,
    setFilters,
    toggleKindFilter,
    clearFilters,
    activeFilterCount,
    visibleRange,
    occurrences,
    occurrencesByDate,
    createItem,
    updateItem,
    deleteItem,
    excludeOccurrenceDate,
    duplicateItem,
    toggleTaskComplete,
    registerInstructor,
    registerClassGroup,
    registerParticipant,
  };
}
