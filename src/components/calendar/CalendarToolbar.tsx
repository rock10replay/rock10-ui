import { ChevronLeft, ChevronRight, Plus, Search, Users, X } from 'lucide-react';
import { Button } from '../Button';
import { Input } from '../Input';
import { SegmentedControl, type SegmentedControlOption } from '../SegmentedControl';
import { Select } from '../Select';
import { cn } from '../../utils/cn';
import { formatPeriodLabel } from './calendarDateUtils';
import { CalendarKindIcon } from './calendarIcons';
import { CALENDAR_KIND_META } from './calendarTheme';
import type {
  CalendarClassGroup,
  CalendarFilterState,
  CalendarInstructor,
  CalendarItemKind,
  CalendarResource,
  CalendarView,
} from './calendarTypes';

export interface CalendarToolbarProps {
  currentView: CalendarView;
  currentDate: string;
  weekStartsOn: 0 | 1;
  onViewChange: (view: CalendarView) => void;
  onNavigate: (direction: -1 | 1) => void;
  onToday: () => void;
  onNewItem: () => void;
  onOpenCatalog?: () => void;
  readOnly?: boolean;
  enableFilters?: boolean;
  enableCatalogManagement?: boolean;
  enabledKinds: CalendarItemKind[];
  filters: CalendarFilterState;
  activeFilterCount: number;
  onFiltersChange: (next: CalendarFilterState) => void;
  onToggleKindFilter: (kind: CalendarItemKind) => void;
  onClearFilters: () => void;
  instructors: CalendarInstructor[];
  classGroups: CalendarClassGroup[];
  locations?: CalendarResource[];
}

const VIEW_OPTIONS: SegmentedControlOption<CalendarView>[] = [
  { value: 'day', label: 'Dia' },
  { value: 'week', label: 'Semana', mobileLabel: 'Sem' },
  { value: 'month', label: 'Mês' },
  { value: 'year', label: 'Ano' },
];

export function CalendarToolbar({
  currentView,
  currentDate,
  weekStartsOn,
  onViewChange,
  onNavigate,
  onToday,
  onNewItem,
  onOpenCatalog,
  readOnly = false,
  enableFilters = true,
  enableCatalogManagement = true,
  enabledKinds,
  filters,
  activeFilterCount,
  onFiltersChange,
  onToggleKindFilter,
  onClearFilters,
  instructors,
  classGroups,
  locations = [],
}: CalendarToolbarProps) {
  const periodLabel = formatPeriodLabel(currentDate, currentView, weekStartsOn);

  return (
    <div className="border-b border-gray-200 dark:border-dark-border bg-white dark:bg-dark-surface px-4 py-3.5 sm:px-5 space-y-3">
      {/* Linha principal: Navegação + Título + Alternador de Visão + Ações */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onToday}
            className="h-10 px-3.5 rounded-xl"
          >
            Hoje
          </Button>

          <div className="inline-flex items-center rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-bg p-0.5">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              aria-label="Período anterior"
              title="Período anterior"
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-gray-600 dark:text-dark-text hover:bg-white dark:hover:bg-dark-surface transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate(1)}
              aria-label="Próximo período"
              title="Próximo período"
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-gray-600 dark:text-dark-text hover:bg-white dark:hover:bg-dark-surface transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-dark-text capitalize tracking-tight">
            {periodLabel}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SegmentedControl
            options={VIEW_OPTIONS}
            value={currentView}
            onChange={onViewChange}
            size="sm"
          />

          {!readOnly && enableCatalogManagement && onOpenCatalog && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              leftIcon={<Users className="w-4 h-4" />}
              onClick={onOpenCatalog}
              className="h-10"
            >
              <span className="hidden sm:inline">Turmas & Prof.</span>
              <span className="sm:hidden">Turmas</span>
            </Button>
          )}

          {!readOnly && (
            <Button
              type="button"
              variant="primary"
              size="md"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={onNewItem}
              className="h-10"
            >
              Novo
            </Button>
          )}
        </div>
      </div>

      {/* Barra de Filtros */}
      {enableFilters && (
        <div className="flex flex-col xl:flex-row xl:items-center gap-2.5 pt-2 border-t border-gray-100 dark:border-dark-border/60">
          <div className="flex-1 min-w-[200px]">
            <Input
              variant="filter"
              inputSize="sm"
              placeholder="Buscar eventos, tarefas, turmas, professores..."
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              startIcon={<Search className="w-3.5 h-3.5" />}
              clearable
              onClear={() => onFiltersChange({ ...filters, search: '' })}
            />
          </div>

          {/* Pills de tipo */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por tipo">
            {enabledKinds.map((kind) => {
              const active = filters.kinds.includes(kind);
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => onToggleKindFilter(kind)}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer select-none',
                    active
                      ? 'bg-primary-500 text-white border-primary-500 shadow-xs'
                      : 'bg-gray-50 dark:bg-dark-bg text-gray-600 dark:text-dark-text-muted border-gray-200 dark:border-dark-border hover:border-gray-300 dark:hover:border-gray-600'
                  )}
                >
                  <CalendarKindIcon kind={kind} className="w-3.5 h-3.5" />
                  <span>{CALENDAR_KIND_META[kind].pluralLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Filtros de Professor, Turma e Local */}
          <div className="flex flex-wrap items-center gap-2">
            {instructors.length > 0 && (
              <Select
                aria-label="Filtrar por professor"
                variant="filter"
                selectSize="sm"
                fullWidth={false}
                className="min-w-[140px]"
                value={filters.instructorId}
                onChange={(e) => onFiltersChange({ ...filters, instructorId: e.target.value })}
                options={[
                  { value: '', label: 'Todos professores' },
                  ...instructors.map((inst) => ({ value: inst.id, label: inst.name })),
                ]}
              />
            )}

            {classGroups.length > 0 && (
              <Select
                aria-label="Filtrar por turma"
                variant="filter"
                selectSize="sm"
                fullWidth={false}
                className="min-w-[140px]"
                value={filters.classGroupId}
                onChange={(e) => onFiltersChange({ ...filters, classGroupId: e.target.value })}
                options={[
                  { value: '', label: 'Todas as turmas' },
                  ...classGroups.map((grp) => ({ value: grp.id, label: grp.name })),
                ]}
              />
            )}

            {locations.length > 0 && (
              <Select
                aria-label="Filtrar por local"
                variant="filter"
                selectSize="sm"
                fullWidth={false}
                className="min-w-[130px]"
                value={filters.location}
                onChange={(e) => onFiltersChange({ ...filters, location: e.target.value })}
                options={[
                  { value: '', label: 'Todos locais' },
                  ...locations.map((loc) => ({ value: loc.name, label: loc.name })),
                ]}
              />
            )}

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Limpar ({activeFilterCount})
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
