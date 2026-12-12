import { baselineDailySalary } from './personnelSalary';
import { managerContractEnd } from './managerContracts';

export type ContractYears = 1 | 2 | 3 | 4 | 5;
export function validateContractYears(years: number): asserts years is ContractYears {
  if (!Number.isInteger(years) || years < 1 || years > 5) throw new Error('Choose a contract from one to five years.');
}
/** Each additional year adds five percentage points; round the final daily quote to whole dollars. */
export function contractDailySalary(level: number, years: number): number {
  validateContractYears(years);
  return Math.round(baselineDailySalary(level) * (1 + .05 * (years - 1)));
}
export function employmentContract(level: number, currentDate: string, years: ContractYears = 1) {
  return { contractYears: years, contractEndsOn: managerContractEnd(currentDate, years), dailyCost: contractDailySalary(level, years) };
}
export function contractRenewalDue(person: {contractEndsOn?: string}, currentDate: string): boolean {
  return Boolean(person.contractEndsOn && person.contractEndsOn <= currentDate);
}
