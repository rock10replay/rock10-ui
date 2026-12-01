import { useState } from 'react';
import { cn } from '../../utils/cn';
import { CalendarCatalogModal } from './CalendarCatalogModal';
import { CalendarDayView } from './CalendarDayView';
import { CalendarDuplicateModal } from './CalendarDuplicateModal';
import { CalendarItemDetailModal } from './CalendarItemDetailModal';
import { CalendarItemFormModal } from './CalendarItemFormModal';
import { CalendarMonthView } from './CalendarMonthView';
import { CalendarToolbar } from './CalendarToolbar';
import { CalendarWeekView } from './CalendarWeekView';
import { CalendarYearView } from './CalendarYearView';
import { DEFAULT_ENABLED_KINDS } from './calendarTheme';
import type { CalendarItem, CalendarOccurrence, CalendarProps } from './calendarTypes';
import { useCalendarState } from './useCalendarState';

export function Calendar(props: CalendarProps) {
  const {
    startHour = 6,
    endHour = 23,
    weekStartsOn = 0,
    readOnly = false,
    enableFilters = true,
    enableCatalogManagement = true,
    enabledKinds = DEFAULT_ENABLED_KINDS,
    locations = [],
    onSelectOccurrence,
    onSlotClick,
    className,
  } = props;

  const state = useCalendarState(props);

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CalendarItem | null>(null);
  const [slotDate, setSlotDate] = useState(state.currentDate);
  const [slotStartTime, setSlotStartTime] = useState<string | undefined>(undefined);
  const [detailOccurrence, setDetailOccurrence] = useState<CalendarOccurrence | null>(null);
  const [duplicateOccurrence, setDuplicateOccurrence] = useState<CalendarOccurrence | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);

  const handleOpenNew = (targetDate?: string, targetStartTime?: string) => {
    if (readOnly) return;
    setEditingItem(null);
    setSlotDate(targetDate || state.currentDate);
    setSlotStartTime(targetStartTime);
    setFormOpen(true);
  };

  const handleSlotClick = (date: string, startTime?: string) => {
    onSlotClick?.(date, startTime);
    handleOpenNew(date, startTime);
  };

  const handleSelectOccurrence = (occ: CalendarOccurrence) => {
    onSelectOccurrence?.(occ);
    setDetailOccurrence(occ);
  };

  const handleSaveItem = (itemData: Omit<CalendarItem, 'id'> & { id?: string }) => {
    if (editingItem && itemData.id) {
      state.updateItem(itemData as CalendarItem);
    } else {
      state.createItem(itemData);
    }
  };

  const handleDrillToDay = (date: string) => {
    state.setDate(date);
    state.setView('day');
  };

  const handleSelectYearMonth = (monthFirstDate: string) => {
    state.setDate(monthFirstDate);
    state.setView('month');
  };

  return (
    <div
      className={cn(
        'rounded-2xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-surface shadow-sm overflow-hidden flex flex-col',
        className
      )}
    >
      <CalendarToolbar
        currentView={state.currentView}
        currentDate={state.currentDate}
        weekStartsOn={weekStartsOn}
        onViewChange={state.setView}
        onNavigate={state.navigateStep}
        onToday={state.goToday}
        onNewItem={() => handleOpenNew(state.currentDate)}
        onOpenCatalog={() => setCatalogOpen(true)}
        readOnly={readOnly}
        enableFilters={enableFilters}
        enableCatalogManagement={enableCatalogManagement}
        enabledKinds={enabledKinds}
        filters={state.filters}
        activeFilterCount={state.activeFilterCount}
        onFiltersChange={state.setFilters}
        onToggleKindFilter={state.toggleKindFilter}
        onClearFilters={state.clearFilters}
        instructors={state.instructors}
        classGroups={state.classGroups}
        locations={locations}
      />

      {state.currentView === 'day' && (
        <CalendarDayView
          date={state.currentDate}
          occurrences={state.occurrencesByDate.get(state.currentDate) || []}
          startHour={startHour}
          endHour={endHour}
          readOnly={readOnly}
          onSelectOccurrence={handleSelectOccurrence}
          onSlotClick={handleSlotClick}
          onDuplicateOccurrence={setDuplicateOccurrence}
          onToggleTaskComplete={state.toggleTaskComplete}
        />
      )}

      {state.currentView === 'week' && (
        <CalendarWeekView
          currentDate={state.currentDate}
          weekStartsOn={weekStartsOn}
          occurrencesByDate={state.occurrencesByDate}
          startHour={startHour}
          endHour={endHour}
          readOnly={readOnly}
          onSelectOccurrence={handleSelectOccurrence}
          onSlotClick={handleSlotClick}
          onDrillToDay={handleDrillToDay}
          onDuplicateOccurrence={setDuplicateOccurrence}
          onToggleTaskComplete={state.toggleTaskComplete}
        />
      )}

      {state.currentView === 'month' && (
        <CalendarMonthView
          currentDate={state.currentDate}
          weekStartsOn={weekStartsOn}
          occurrencesByDate={state.occurrencesByDate}
          readOnly={readOnly}
          onSelectOccurrence={handleSelectOccurrence}
          onSlotClick={(d) => handleSlotClick(d)}
          onDrillToDay={handleDrillToDay}
          onToggleTaskComplete={state.toggleTaskComplete}
        />
      )}

      {state.currentView === 'year' && (
        <CalendarYearView
          currentDate={state.currentDate}
          weekStartsOn={weekStartsOn}
          occurrencesByDate={state.occurrencesByDate}
          onSelectMonth={handleSelectYearMonth}
          onSelectDay={handleDrillToDay}
        />
      )}

      <CalendarItemFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingItem={editingItem}
        initialDate={slotDate}
        initialStartTime={slotStartTime}
        enabledKinds={enabledKinds}
        instructors={state.instructors}
        classGroups={state.classGroups}
        participantsCatalog={state.participantsCatalog}
        locations={locations}
        onSave={handleSaveItem}
        onRegisterParticipant={state.registerParticipant}
      />

      <CalendarItemDetailModal
        occurrence={detailOccurrence}
        onClose={() => setDetailOccurrence(null)}
        readOnly={readOnly}
        onEdit={(item) => {
          setEditingItem(item);
          setFormOpen(true);
        }}
        onDuplicate={(occ) => setDuplicateOccurrence(occ)}
        onToggleTaskComplete={state.toggleTaskComplete}
        onDeleteSeries={state.deleteItem}
        onExcludeOccurrence={state.excludeOccurrenceDate}
      />

      <CalendarDuplicateModal
        occurrence={duplicateOccurrence}
        onClose={() => setDuplicateOccurrence(null)}
        onConfirm={(occ, opts) => state.duplicateItem(occ.item, opts)}
      />

      <CalendarCatalogModal
        isOpen={catalogOpen}
        onClose={() => setCatalogOpen(false)}
        instructors={state.instructors}
        classGroups={state.classGroups}
        onAddInstructor={state.registerInstructor}
        onAddClassGroup={state.registerClassGroup}
      />
    </div>
  );
}

export default Calendar;
