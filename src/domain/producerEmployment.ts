import { employmentContract, type ContractYears } from './employmentContracts';
import { buildingConstruction, buildingLevel } from './buildings';
import type { EmployeeMarketRecord } from './employeeMarket';
import type { StudioUiModel } from './uiTypes';

export const studioProducers = (people: EmployeeMarketRecord[]) => people.filter(person => person.roleKind === 'producer' && person.studioId === 'player');
export const producerCapacityAtLevel = (level: number) => [0, 2, 5, 10][level] ?? 10;
export const producerCapacity = (ui: StudioUiModel) => producerCapacityAtLevel(buildingConstruction(ui, 'preprod') ? 1 : buildingLevel(ui, 'preprod'));

/** Employment consumes a place even when the producer is idle or working in a later film stage. */
export function producerHireIssue(ui: StudioUiModel, people: EmployeeMarketRecord[]): string | null {
  const capacity = producerCapacity(ui);
  if (!capacity) return 'Build pre-production before hiring producers.';
  const count = studioProducers(people).length;
  if (count < capacity) return null;
  return `Producer capacity reached (${count}/${capacity}). ${buildingLevel(ui, 'preprod') < 3 ? 'Upgrade pre-production to hire more.' : 'All producer places are occupied.'}`;
}

export function hireStudioProducer(ui: StudioUiModel, people: EmployeeMarketRecord[], id: string, years: ContractYears = 1): EmployeeMarketRecord[] {
  const person = people.find(candidate => candidate.id === id);
  if (!person || person.roleKind !== 'producer' || person.studioId !== null) throw new Error('This producer is no longer available on the labor market.');
  const issue = producerHireIssue(ui, people);
  if (issue) throw new Error(issue);
  return people.map(candidate => candidate.id === id ? {...candidate, ...employmentContract(candidate.level, ui.topBar.currentDate, years), studioId: 'player', departmentId: 'preprod'} : candidate);
}
