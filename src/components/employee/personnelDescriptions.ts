import type { EmployeeRoleKind } from '@/domain/employeeMarket';
export const personnelDescriptions: Record<EmployeeRoleKind, string> = {
  actor: 'Brings the characters of a screenplay to life.',
  director: 'Shapes performances and the creative direction of a film.',
  screenwriter: 'Develops stories into finished screenplays.',
  producer: 'Coordinates the people and resources behind a picture.',
  operator: 'Creates the visual language of each scene.',
  composer: 'Writes the musical voice of a film.',
  editor: 'Builds the rhythm of a story in the cutting room.',
  manager: 'Leads a department and its day-to-day work.',
  sound: 'Brings dialogue and the sound of the world to the screen.'
};

