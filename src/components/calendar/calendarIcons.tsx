import { CalendarDays, CheckSquare, Clock, GraduationCap } from 'lucide-react';
import type { CalendarItemKind } from './calendarTypes';

export interface CalendarKindIconProps {
  kind: CalendarItemKind;
  className?: string;
}

export function CalendarKindIcon({ kind, className = 'w-3.5 h-3.5' }: CalendarKindIconProps) {
  switch (kind) {
    case 'task':
      return <CheckSquare className={className} />;
    case 'class':
      return <GraduationCap className={className} />;
    case 'schedule':
      return <Clock className={className} />;
    case 'event':
    default:
      return <CalendarDays className={className} />;
  }
}
