import { FormEvent, useState } from 'react';
import { GraduationCap, Plus, UserCheck } from 'lucide-react';
import { Button } from '../Button';
import { Input } from '../Input';
import { Modal } from '../Modal';
import { Select } from '../Select';
import { Tabs } from '../Tabs';
import { cn } from '../../utils/cn';
import { CALENDAR_COLOR_OPTIONS, CALENDAR_COLOR_STYLES } from './calendarTheme';
import type {
  CalendarClassGroup,
  CalendarColor,
  CalendarInstructor,
} from './calendarTypes';

export interface CalendarCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  instructors: CalendarInstructor[];
  classGroups: CalendarClassGroup[];
  onAddInstructor: (input: Omit<CalendarInstructor, 'id'>) => void;
  onAddClassGroup: (input: Omit<CalendarClassGroup, 'id'>) => void;
}

export function CalendarCatalogModal({
  isOpen,
  onClose,
  instructors,
  classGroups,
  onAddInstructor,
  onAddClassGroup,
}: CalendarCatalogModalProps) {
  const [activeTab, setActiveTab] = useState<'instructors' | 'groups'>('instructors');

  // Form Professor
  const [instName, setInstName] = useState('');
  const [instSpecialty, setInstSpecialty] = useState('');
  const [instColor, setInstColor] = useState<CalendarColor>('blue');

  // Form Turma
  const [groupName, setGroupName] = useState('');
  const [groupModality, setGroupModality] = useState('');
  const [groupInstructorId, setGroupInstructorId] = useState('');
  const [groupLocation, setGroupLocation] = useState('');
  const [groupCapacity, setGroupCapacity] = useState('8');
  const [groupColor, setGroupColor] = useState<CalendarColor>('primary');

  const handleCreateInstructor = (e: FormEvent) => {
    e.preventDefault();
    if (!instName.trim()) return;
    onAddInstructor({
      name: instName.trim(),
      specialty: instSpecialty.trim() || undefined,
      color: instColor,
    });
    setInstName('');
    setInstSpecialty('');
  };

  const handleCreateGroup = (e: FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    onAddClassGroup({
      name: groupName.trim(),
      modality: groupModality.trim() || undefined,
      instructorId: groupInstructorId || undefined,
      location: groupLocation.trim() || undefined,
      maxCapacity: groupCapacity ? Math.max(1, Number(groupCapacity)) : undefined,
      color: groupColor,
    });
    setGroupName('');
    setGroupModality('');
    setGroupLocation('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Cadastro de Turmas e Professores"
      footer={
        <Button type="button" variant="secondary" onClick={onClose}>
          Fechar
        </Button>
      }
    >
      <div className="space-y-4">
        <Tabs
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as 'instructors' | 'groups')}
          tabs={[
            {
              id: 'instructors',
              label: `Professores (${instructors.length})`,
              icon: <UserCheck className="w-4 h-4" />,
            },
            {
              id: 'groups',
              label: `Turmas (${classGroups.length})`,
              icon: <GraduationCap className="w-4 h-4" />,
            },
          ]}
        />

        {activeTab === 'instructors' ? (
          <div className="space-y-4">
            <form
              onSubmit={handleCreateInstructor}
              className="p-3.5 rounded-xl bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Nome do professor"
                  placeholder="Ex.: Prof. Carlos Silva"
                  value={instName}
                  onChange={(e) => setInstName(e.target.value)}
                  required
                />
                <Input
                  label="Especialidade / Modalidade"
                  placeholder="Ex.: Beach Tennis"
                  value={instSpecialty}
                  onChange={(e) => setInstSpecialty(e.target.value)}
                />
                <Select
                  label="Cor padrão"
                  value={instColor}
                  onChange={(e) => setInstColor(e.target.value as CalendarColor)}
                  options={CALENDAR_COLOR_OPTIONS.map((c) => ({ value: c.value, label: c.label }))}
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />}>
                  Cadastrar professor
                </Button>
              </div>
            </form>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {instructors.length === 0 ? (
                <p className="text-xs text-center py-6 text-gray-400">
                  Nenhum professor cadastrado ainda.
                </p>
              ) : (
                instructors.map((inst) => {
                  const style = CALENDAR_COLOR_STYLES[inst.color || 'blue'];
                  return (
                    <div
                      key={inst.id}
                      className="flex items-center justify-between px-3 py-2 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-surface"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={cn('w-3 h-3 rounded-full', style.dot)} />
                        <div>
                          <p className="text-xs font-bold text-gray-900 dark:text-dark-text">
                            {inst.name}
                          </p>
                          {inst.specialty && (
                            <p className="text-[11px] text-gray-500 dark:text-dark-text-muted">
                              {inst.specialty}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <form
              onSubmit={handleCreateGroup}
              className="p-3.5 rounded-xl bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Nome da turma"
                  placeholder="Ex.: Turma A - Iniciantes"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  required
                />
                <Input
                  label="Modalidade"
                  placeholder="Ex.: Padel / Beach Tennis"
                  value={groupModality}
                  onChange={(e) => setGroupModality(e.target.value)}
                />
                <Select
                  label="Professor titular"
                  value={groupInstructorId}
                  onChange={(e) => setGroupInstructorId(e.target.value)}
                  options={[
                    { value: '', label: 'Selecionar professor...' },
                    ...instructors.map((i) => ({ value: i.id, label: i.name })),
                  ]}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    label="Local padrão"
                    placeholder="Quadra 1"
                    value={groupLocation}
                    onChange={(e) => setGroupLocation(e.target.value)}
                  />
                  <Input
                    label="Vagas"
                    type="number"
                    min={1}
                    value={groupCapacity}
                    onChange={(e) => setGroupCapacity(e.target.value)}
                  />
                </div>
                <Select
                  label="Cor da turma"
                  value={groupColor}
                  onChange={(e) => setGroupColor(e.target.value as CalendarColor)}
                  options={CALENDAR_COLOR_OPTIONS.map((c) => ({ value: c.value, label: c.label }))}
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />}>
                  Cadastrar turma
                </Button>
              </div>
            </form>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {classGroups.length === 0 ? (
                <p className="text-xs text-center py-6 text-gray-400">
                  Nenhuma turma cadastrada ainda.
                </p>
              ) : (
                classGroups.map((grp) => {
                  const style = CALENDAR_COLOR_STYLES[grp.color || 'primary'];
                  const inst = instructors.find((i) => i.id === grp.instructorId);
                  return (
                    <div
                      key={grp.id}
                      className="flex items-center justify-between px-3 py-2 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-surface"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={cn('w-3 h-3 rounded-full', style.dot)} />
                        <div>
                          <p className="text-xs font-bold text-gray-900 dark:text-dark-text">
                            {grp.name}
                          </p>
                          <p className="text-[11px] text-gray-500 dark:text-dark-text-muted">
                            {[grp.modality, inst?.name, grp.location, grp.maxCapacity ? `${grp.maxCapacity} vagas` : '']
                              .filter(Boolean)
                              .join(' • ')}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
