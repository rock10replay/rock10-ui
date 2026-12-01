import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Calendar } from './Calendar';
import type {
  CalendarClassGroup,
  CalendarInstructor,
  CalendarItem,
  CalendarParticipant,
  CalendarResource,
} from './calendarTypes';

const instructors: CalendarInstructor[] = [
  { id: 'inst-1', name: 'Prof. Carlos Silva', specialty: 'Beach Tennis', color: 'primary' },
  { id: 'inst-2', name: 'Profa. Mariana Costa', specialty: 'Padel', color: 'purple' },
];

const classGroups: CalendarClassGroup[] = [
  {
    id: 'grp-1',
    name: 'Turma Manhã BT',
    modality: 'Beach Tennis',
    instructorId: 'inst-1',
    location: 'Quadra 01',
    maxCapacity: 6,
    color: 'primary',
  },
];

const participants: CalendarParticipant[] = [
  { id: 'p-1', name: 'Ana Beatriz', role: 'Aluna' },
  { id: 'p-2', name: 'Lucas Mendes', role: 'Aluno' },
];

const locations: CalendarResource[] = [
  { id: 'loc-1', name: 'Quadra 01', category: 'Areia' },
  { id: 'loc-2', name: 'Sala 1', category: 'Admin' },
];

const seedItems: CalendarItem[] = [
  {
    id: 'evt-1',
    title: 'Aula Recorrente BT',
    kind: 'class',
    date: '2026-12-01',
    startTime: '08:00',
    endTime: '09:00',
    instructorId: 'inst-1',
    instructorName: 'Prof. Carlos Silva',
    classGroupId: 'grp-1',
    classGroupName: 'Turma Manhã BT',
    location: 'Quadra 01',
    maxCapacity: 6,
    participants: [participants[0]],
    recurrence: { frequency: 'weekly', daysOfWeek: [2, 4] },
    description: 'Treino semanal',
  },
  {
    id: 'task-1',
    title: 'Revisar redes',
    kind: 'task',
    date: '2026-12-01',
    allDay: true,
    completed: false,
    status: 'pending',
  },
  {
    id: 'evt-2',
    title: 'Reunião Diretoria',
    kind: 'event',
    date: '2026-12-02',
    startTime: '14:00',
    endTime: '15:00',
    instructorId: 'inst-2',
    instructorName: 'Profa. Mariana Costa',
    location: 'Sala 1',
  },
  {
    id: 'evt-3',
    title: 'Treino Tarde A',
    kind: 'schedule',
    date: '2026-12-01',
    startTime: '10:00',
    endTime: '11:00',
    location: 'Quadra 01',
  },
  {
    id: 'evt-4',
    title: 'Treino Tarde B',
    kind: 'event',
    date: '2026-12-01',
    startTime: '10:30',
    endTime: '11:30',
    location: 'Quadra 01',
  },
  {
    id: 'evt-5',
    title: 'Evento Extra Dia 1',
    kind: 'event',
    date: '2026-12-01',
    startTime: '16:00',
    endTime: '17:00',
    location: 'Quadra 01',
  },
];

describe('Calendar Component', () => {
  it('switches across Week, Month, Year, and Day views and drills down', () => {
    render(
      <Calendar
        defaultDate="2026-12-01"
        defaultView="week"
        defaultItems={seedItems}
        instructors={instructors}
        classGroups={classGroups}
        participants={participants}
        locations={locations}
      />
    );

    expect(screen.getByTestId('calendar-week-view')).toBeInTheDocument();
    expect(screen.getAllByText('Aula Recorrente BT').length).toBeGreaterThanOrEqual(1);

    const viewTabs = screen.getByRole('tablist');

    fireEvent.click(within(viewTabs).getByText('Mês'));
    const monthView = screen.getByTestId('calendar-month-view');
    expect(monthView).toBeInTheDocument();
    expect(screen.getByText('Dezembro de 2026')).toBeInTheDocument();

    // Overflow "+N mais" in Dec 1 cell drills to Day view
    const overflowBtn = within(monthView).getByText(/\+\d+ mais/i);
    fireEvent.click(overflowBtn);
    expect(screen.getByTestId('calendar-day-view')).toBeInTheDocument();

    // Back to Month, navigate Next/Prev
    fireEvent.click(within(viewTabs).getByText('Mês'));
    fireEvent.click(screen.getByLabelText('Próximo período'));
    expect(screen.getByText('Janeiro de 2027')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Período anterior'));
    expect(screen.getByText('Dezembro de 2026')).toBeInTheDocument();

    // Year view: click month name -> Month view, back to Year -> click day -> Day view
    fireEvent.click(within(viewTabs).getByText('Ano'));
    const yearView = screen.getByTestId('calendar-year-view');
    expect(yearView).toBeInTheDocument();
    fireEvent.click(within(yearView).getByText('Novembro'));
    expect(screen.getByTestId('calendar-month-view')).toBeInTheDocument();
    expect(screen.getByText('Novembro de 2026')).toBeInTheDocument();

    fireEvent.click(within(viewTabs).getByText('Ano'));
    const yearViewAgain = screen.getByTestId('calendar-year-view');
    fireEvent.click(within(yearViewAgain).getAllByText('15')[0]);
    expect(screen.getByTestId('calendar-day-view')).toBeInTheDocument();

    // Today button
    fireEvent.click(screen.getByText('Hoje'));
    expect(screen.getByTestId('calendar-day-view')).toBeInTheDocument();
  });

  it('filters items by search, kind pills, instructor, class group, and location', () => {
    render(
      <Calendar
        defaultDate="2026-12-01"
        defaultView="week"
        defaultItems={seedItems}
        instructors={instructors}
        classGroups={classGroups}
        locations={locations}
      />
    );

    const searchInput = screen.getByPlaceholderText(/Buscar eventos, tarefas/i);
    fireEvent.change(searchInput, { target: { value: 'Diretoria' } });
    expect(screen.getByText('Reunião Diretoria')).toBeInTheDocument();
    expect(screen.queryByText('Aula Recorrente BT')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText(/Limpar \(1\)/i));
    expect(screen.getAllByText('Aula Recorrente BT').length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByText('Tarefas'));
    expect(screen.getByText('Revisar redes')).toBeInTheDocument();
    expect(screen.queryByText('Reunião Diretoria')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText(/Limpar/i));
    fireEvent.change(screen.getByLabelText('Filtrar por professor'), {
      target: { value: 'inst-2' },
    });
    expect(screen.getByText('Reunião Diretoria')).toBeInTheDocument();
    expect(screen.queryByText('Aula Recorrente BT')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText(/Limpar/i));
    fireEvent.change(screen.getByLabelText('Filtrar por turma'), {
      target: { value: 'grp-1' },
    });
    expect(screen.getAllByText('Aula Recorrente BT').length).toBeGreaterThanOrEqual(1);

    fireEvent.change(screen.getByLabelText('Filtrar por local'), {
      target: { value: 'Sala 1' },
    });
    fireEvent.click(screen.getByText(/Limpar/i));
  });

  it('validates, creates, and edits recurring items with class group auto-fill and participants', () => {
    const onCreateItem = vi.fn();
    const onUpdateItem = vi.fn();

    render(
      <Calendar
        defaultDate="2026-12-01"
        defaultView="day"
        defaultItems={seedItems}
        instructors={instructors}
        classGroups={classGroups}
        participants={participants}
        locations={locations}
        onCreateItem={onCreateItem}
        onUpdateItem={onUpdateItem}
      />
    );

    // Click "+ Adicionar neste dia" in Day View
    fireEvent.click(screen.getByText('+ Adicionar neste dia'));
    expect(screen.getByText('Novo item na agenda')).toBeInTheDocument();

    // Select kind "Turma / Aula" and select a class group to auto-fill fields
    fireEvent.click(screen.getByText('Turma / Aula'));
    fireEvent.change(screen.getByLabelText('Turma'), { target: { value: 'grp-1' } });
    expect(screen.getByLabelText(/Título/i)).toHaveValue('Turma Manhã BT');

    // Change color and test invalid time validation
    fireEvent.click(screen.getByLabelText('Cor Roxo'));
    fireEvent.change(screen.getByLabelText('Início'), { target: { value: '10:00' } });
    fireEvent.change(screen.getByLabelText('Término'), { target: { value: '09:00' } });
    fireEvent.click(screen.getByText('Adicionar na agenda'));
    expect(screen.getByText('O horário final deve ser maior que o horário inicial.')).toBeInTheDocument();

    // Fix time, add participant, configure weekly recurrence with weekday & count
    fireEvent.change(screen.getByLabelText('Término'), { target: { value: '11:00' } });
    fireEvent.change(screen.getByPlaceholderText('Adicionar participante rápido...'), {
      target: { value: 'Marcos Paulo' },
    });
    fireEvent.click(screen.getByText('Incluir'));

    fireEvent.change(screen.getByLabelText('Frequência'), { target: { value: 'weekly' } });
    fireEvent.change(screen.getByLabelText(/A cada/i), { target: { value: '2' } });
    fireEvent.click(screen.getByText('Qui'));
    fireEvent.change(screen.getByLabelText('Término da recorrência'), {
      target: { value: 'count' },
    });
    fireEvent.change(screen.getByLabelText('Quantidade de repetições'), {
      target: { value: '6' },
    });

    fireEvent.change(screen.getByLabelText(/Observações/i), {
      target: { value: 'Levar raquete própria.' },
    });

    fireEvent.click(screen.getByText('Adicionar na agenda'));
    expect(onCreateItem).toHaveBeenCalledTimes(1);
    expect(onCreateItem.mock.calls[0][0].title).toBe('Turma Manhã BT');
    expect(onCreateItem.mock.calls[0][0].recurrence?.daysOfWeek).toEqual([4]);
    expect(onCreateItem.mock.calls[0][0].recurrence?.count).toBe(6);

    expect(screen.getByText('Turma Manhã BT')).toBeInTheDocument();
  });

  it('edits an existing item, toggles tasks across views, and duplicates with shortcuts', () => {
    const onUpdateItem = vi.fn();
    const onToggleTaskComplete = vi.fn();
    const onDuplicateItem = vi.fn();

    render(
      <Calendar
        defaultDate="2026-12-01"
        defaultView="month"
        defaultItems={seedItems}
        instructors={instructors}
        onUpdateItem={onUpdateItem}
        onToggleTaskComplete={onToggleTaskComplete}
        onDuplicateItem={onDuplicateItem}
      />
    );

    // Toggle task directly in MonthView
    fireEvent.click(screen.getByLabelText('Marcar tarefa Revisar redes'));
    expect(onToggleTaskComplete).toHaveBeenCalledTimes(1);

    // Switch to Day view and open detail for Aula Recorrente BT
    fireEvent.click(within(screen.getByRole('tablist')).getByText('Dia'));
    fireEvent.click(screen.getByText('Aula Recorrente BT'));

    // Edit item
    fireEvent.click(screen.getByText('Editar'));
    expect(screen.getByText('Editar item da agenda')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Título/i), {
      target: { value: 'Aula BT Editada' },
    });
    fireEvent.change(screen.getByLabelText('Término da recorrência'), {
      target: { value: 'date' },
    });
    fireEvent.change(screen.getByLabelText('Data limite'), {
      target: { value: '2026-12-31' },
    });
    fireEvent.click(screen.getByText('Salvar alterações'));
    expect(onUpdateItem).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Aula BT Editada')).toBeInTheDocument();

    // Quick duplicate icon button in DayView
    fireEvent.click(screen.getByLabelText('Duplicar Aula BT Editada'));
    expect(screen.getByText('Duplicar item da agenda')).toBeInTheDocument();
    fireEvent.click(screen.getByText('+1 dia'));
    fireEvent.click(screen.getByText('+1 mês'));
    fireEvent.click(screen.getByText('+1 semana'));
    fireEvent.change(screen.getByLabelText('Título da cópia'), {
      target: { value: 'Aula BT Duplicada' },
    });
    fireEvent.click(screen.getByText('Manter regra de recorrência'));
    fireEvent.click(within(screen.getByText('Duplicar item da agenda').closest('div')!.parentElement!).getByText('Duplicar'));

    expect(onDuplicateItem).toHaveBeenCalledTimes(1);
    expect(onDuplicateItem.mock.calls[0][0].title).toBe('Aula BT Duplicada');
    expect(onDuplicateItem.mock.calls[0][0].date).toBe('2026-12-08');
  });

  it('handles task toggle in DetailModal, single-occurrence cancel, and series delete', () => {
    const onDeleteItem = vi.fn();
    const onUpdateItem = vi.fn();
    const onToggleTaskComplete = vi.fn();

    render(
      <Calendar
        defaultDate="2026-12-01"
        defaultView="week"
        defaultItems={seedItems}
        onDeleteItem={onDeleteItem}
        onUpdateItem={onUpdateItem}
        onToggleTaskComplete={onToggleTaskComplete}
      />
    );

    // Toggle task in WeekView all-day strip & via DetailModal
    fireEvent.click(screen.getByLabelText('Marcar tarefa Revisar redes'));
    expect(onToggleTaskComplete).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Revisar redes'));
    fireEvent.click(screen.getByText('Reabrir'));
    expect(onToggleTaskComplete).toHaveBeenCalledTimes(2);

    // Cancel single occurrence of Aula Recorrente BT (2 task toggles + 1 exclude = 3 update calls)
    const firstOccurrence = screen.getAllByText('Aula Recorrente BT')[0];
    fireEvent.click(firstOccurrence);
    fireEvent.click(screen.getByText('Excluir'));
    fireEvent.click(screen.getByText('Só esta ocorrência'));
    expect(onUpdateItem).toHaveBeenCalledTimes(3);

    // Delete entire series via remaining Thursday occurrence
    fireEvent.click(screen.getByText('Aula Recorrente BT'));
    fireEvent.click(screen.getByText('Excluir'));
    fireEvent.click(screen.getByText('Toda a série'));
    expect(onDeleteItem).toHaveBeenCalledTimes(1);
  });

  it('registers professor and class group in CatalogModal and supports readOnly', () => {
    const onAddInstructor = vi.fn();
    const onAddClassGroup = vi.fn();

    const { rerender } = render(
      <Calendar
        defaultDate="2026-12-01"
        defaultView="week"
        defaultItems={seedItems}
        instructors={instructors}
        classGroups={classGroups}
        onAddInstructor={onAddInstructor}
        onAddClassGroup={onAddClassGroup}
      />
    );

    fireEvent.click(screen.getByText('Turmas & Prof.'));
    expect(screen.getByText('Cadastro de Turmas e Professores')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Nome do professor'), {
      target: { value: 'Prof. João Pedro' },
    });
    fireEvent.click(screen.getByText('Cadastrar professor'));
    expect(onAddInstructor).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText(/Turmas \(1\)/i));
    fireEvent.change(screen.getByLabelText('Nome da turma'), {
      target: { value: 'Turma Noite Padel' },
    });
    fireEvent.click(screen.getByText('Cadastrar turma'));
    expect(onAddClassGroup).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Fechar'));

    rerender(
      <Calendar
        defaultDate="2026-12-01"
        defaultView="week"
        defaultItems={seedItems}
        readOnly
      />
    );
    expect(screen.queryByText('Novo')).not.toBeInTheDocument();
  });
});
