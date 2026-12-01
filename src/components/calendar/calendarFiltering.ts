import { expandCalendarOccurrences } from './calendarRecurrence';
import type {
  CalendarFilterState,
  CalendarItem,
  CalendarItemKind,
  CalendarOccurrence,
} from './calendarTypes';

export const INITIAL_CALENDAR_FILTERS: CalendarFilterState = {
  search: '',
  kinds: [],
  instructorId: '',
  classGroupId: '',
  participantId: '',
  location: '',
};

export function filterCalendarItems(
  items: CalendarItem[],
  filters: CalendarFilterState,
  enabledKinds: CalendarItemKind[]
): CalendarItem[] {
  const query = filters.search.trim().toLowerCase();

  return items.filter((item) => {
    if (!enabledKinds.includes(item.kind)) return false;
    if (filters.kinds.length > 0 && !filters.kinds.includes(item.kind)) return false;
    if (filters.instructorId && item.instructorId !== filters.instructorId) return false;
    if (filters.classGroupId && item.classGroupId !== filters.classGroupId) return false;
    if (filters.location && item.location !== filters.location) return false;
    if (
      filters.participantId &&
      !(item.participants || []).some((p) => p.id === filters.participantId)
    ) {
      return false;
    }
    if (query) {
      const haystack = [
        item.title,
        item.description,
        item.instructorName,
        item.classGroupName,
        item.location,
        ...(item.participants || []).map((p) => p.name),
        ...(item.tags || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function groupOccurrencesByDate(
  filteredItems: CalendarItem[],
  rangeStart: string,
  rangeEnd: string
): { occurrences: CalendarOccurrence[]; occurrencesByDate: Map<string, CalendarOccurrence[]> } {
  const occurrences = expandCalendarOccurrences(filteredItems, rangeStart, rangeEnd);
  const occurrencesByDate = new Map<string, CalendarOccurrence[]>();

  for (const occ of occurrences) {
    const list = occurrencesByDate.get(occ.occurrenceDate);
    if (list) list.push(occ);
    else occurrencesByDate.set(occ.occurrenceDate, [occ]);
  }

  return { occurrences, occurrencesByDate };
}

export function countActiveFilters(filters: CalendarFilterState): number {
  let count = 0;
  if (filters.search.trim()) count += 1;
  if (filters.kinds.length > 0) count += filters.kinds.length;
  if (filters.instructorId) count += 1;
  if (filters.classGroupId) count += 1;
  if (filters.participantId) count += 1;
  if (filters.location) count += 1;
  return count;
}
