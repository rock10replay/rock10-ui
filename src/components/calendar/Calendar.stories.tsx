import type { Meta, StoryObj } from '@storybook/react';
import { Calendar } from './Calendar';
import type {
  CalendarClassGroup,
  CalendarInstructor,
  CalendarItem,
  CalendarParticipant,
  CalendarResource,
} from './calendarTypes';

const mockInstructors: CalendarInstructor[] = [
  { id: 'inst-1', name: 'Prof. Carlos Silva', specialty: 'Beach Tennis', color: 'primary' },
  { id: 'inst-2', name: 'Profa. Mariana Costa', specialty: 'Padel & Futevôlei', color: 'purple' },
  { id: 'inst-3', name: 'Prof. Rafael Souza', specialty: 'Condicionamento', color: 'secondary' },
];

const mockClassGroups: CalendarClassGroup[] = [
  {
    id: 'grp-1',
    name: 'Beach Tennis Intermediário',
    modality: 'Beach Tennis',
    instructorId: 'inst-1',
    location: 'Quadra 01',
    maxCapacity: 6,
    color: 'primary',
  },
  {
    id: 'grp-2',
    name: 'Padel Avançado',
    modality: 'Padel',
    instructorId: 'inst-2',
    location: 'Quadra Coberta 02',
    maxCapacity: 4,
    color: 'purple',
  },
  {
    id: 'grp-3',
    name: 'Escolinha Sub-15',
    modality: 'Futevôlei',
    instructorId: 'inst-3',
    location: 'Quadra Areia 03',
    maxCapacity: 10,
    color: 'secondary',
  },
];

const mockParticipants: CalendarParticipant[] = [
  { id: 'p-1', name: 'Ana Beatriz', role: 'Aluna', status: 'confirmed' },
  { id: 'p-2', name: 'Lucas Mendes', role: 'Aluno', status: 'confirmed' },
  { id: 'p-3', name: 'Fernanda Lima', role: 'Aluna', status: 'confirmed' },
  { id: 'p-4', name: 'Gabriel Rocha', role: 'Aluno', status: 'pending' },
  { id: 'p-5', name: 'Juliana Alves', role: 'Convidada', status: 'confirmed' },
];

const mockLocations: CalendarResource[] = [
  { id: 'loc-1', name: 'Quadra 01', category: 'Areia' },
  { id: 'loc-2', name: 'Quadra Coberta 02', category: 'Padel' },
  { id: 'loc-3', name: 'Quadra Areia 03', category: 'Areia' },
  { id: 'loc-4', name: 'Sala de Reuniões', category: 'Admin' },
];

const mockItems: CalendarItem[] = [
  {
    id: 'item-1',
    title: 'Beach Tennis Intermediário (Ter/Qui)',
    kind: 'class',
    date: '2026-12-01',
    startTime: '07:00',
    endTime: '08:30',
    color: 'primary',
    status: 'scheduled',
    instructorId: 'inst-1',
    instructorName: 'Prof. Carlos Silva',
    classGroupId: 'grp-1',
    classGroupName: 'Beach Tennis Intermediário',
    location: 'Quadra 01',
    maxCapacity: 6,
    participants: [mockParticipants[0], mockParticipants[1], mockParticipants[2]],
    recurrence: {
      frequency: 'weekly',
      interval: 1,
      daysOfWeek: [2, 4],
      endDate: '2026-12-31',
    },
    description: 'Treino técnico de voleio e saque com foco em duplas.',
  },
  {
    id: 'item-2',
    title: 'Padel Avançado',
    kind: 'class',
    date: '2026-12-01',
    startTime: '18:00',
    endTime: '19:30',
    color: 'purple',
    status: 'scheduled',
    instructorId: 'inst-2',
    instructorName: 'Profa. Mariana Costa',
    classGroupId: 'grp-2',
    classGroupName: 'Padel Avançado',
    location: 'Quadra Coberta 02',
    maxCapacity: 4,
    participants: [mockParticipants[1], mockParticipants[3]],
    recurrence: {
      frequency: 'weekly',
      interval: 1,
      daysOfWeek: [1, 3, 5],
    },
  },
  {
    id: 'item-3',
    title: 'Torneio Interno de Fim de Ano',
    kind: 'event',
    date: '2026-12-05',
    startTime: '09:00',
    endTime: '17:00',
    color: 'blue',
    status: 'scheduled',
    location: 'Quadra 01',
    participants: mockParticipants,
    description: 'Etapa classificatória e premiação dos campeões da temporada.',
  },
  {
    id: 'item-4',
    title: 'Conferir iluminação e redes da Quadra 01',
    kind: 'task',
    date: '2026-12-01',
    allDay: true,
    color: 'amber',
    status: 'pending',
    completed: false,
    location: 'Quadra 01',
    description: 'Checklist semanal de manutenção preventiva.',
  },
  {
    id: 'item-5',
    title: 'Horário Livre - Locação Mensalista',
    kind: 'schedule',
    date: '2026-12-02',
    startTime: '20:00',
    endTime: '21:30',
    color: 'emerald',
    status: 'scheduled',
    location: 'Quadra Areia 03',
    participants: [mockParticipants[4]],
  },
  {
    id: 'item-6',
    title: 'Reunião Pedagógica dos Professores',
    kind: 'event',
    date: '2026-12-01',
    startTime: '07:30',
    endTime: '08:30',
    color: 'rose',
    status: 'scheduled',
    location: 'Sala de Reuniões',
    instructorId: 'inst-3',
    instructorName: 'Prof. Rafael Souza',
  },
];

const meta: Meta<typeof Calendar> = {
  title: 'Components/Calendar',
  component: Calendar,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof Calendar>;

export const Default: Story = {
  args: {
    defaultDate: '2026-12-01',
    defaultView: 'week',
    defaultItems: mockItems,
    instructors: mockInstructors,
    classGroups: mockClassGroups,
    participants: mockParticipants,
    locations: mockLocations,
  },
};

export const MonthView: Story = {
  args: {
    ...Default.args,
    defaultView: 'month',
  },
};

export const DayView: Story = {
  args: {
    ...Default.args,
    defaultView: 'day',
  },
};

export const YearView: Story = {
  args: {
    ...Default.args,
    defaultView: 'year',
  },
};

export const ReadOnly: Story = {
  args: {
    ...Default.args,
    defaultView: 'week',
    readOnly: true,
  },
};

export const EmptyCalendar: Story = {
  args: {
    defaultDate: '2026-12-01',
    defaultView: 'month',
    defaultItems: [],
    instructors: mockInstructors,
    classGroups: mockClassGroups,
    participants: mockParticipants,
    locations: mockLocations,
  },
};
