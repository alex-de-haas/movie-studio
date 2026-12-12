import { normalizePersonnelExperience } from './personnelExperience';
import { managerContractEnd } from './managerContracts';
import type { CardRarity } from './cardRarity';
import employeeMarketJson from "./data/employee-market.json";
import type { DepartmentId, EmployeeTraitRef, ManagerProfile, PersonGender, StaffRef } from "./uiTypes";

export type EmployeeRoleKind =
  | "screenwriter"
  | "producer"
  | "director"
  | "actor"
  | "operator"
  | "composer"
  | "editor"
  | "manager"
  | "sound";

export interface EmployeeMarketRecord {
  rarity?: CardRarity;
  id: string;
  name: string;
  role: string;
  roleKind: EmployeeRoleKind;
  gender: PersonGender;
  birthDate: string;
  level: number;
  dailyCost: number;
  salaryScaleVersion?: 1;
  studioId: string | null;
  departmentId: DepartmentId | null;
  experience?: number;
  experienceToNextLevel?: number;
  traits?: EmployeeTraitRef[];
  contractYears?: 1 | 2 | 3 | 4 | 5;
  contractEndsOn?: string;
}

const employeeMarketResource = (employeeMarketJson as EmployeeMarketRecord[]).map(normalizePersonnelExperience);

export const cloneEmployeeMarketResource = () =>
  employeeMarketResource.map((item) => ({ ...item, ...(item.traits ? { traits: [...item.traits] } : {}) }));

export const calculateAgeAtDate = (currentDateIso: string, birthDateIso: string) => {
  const [currentYear, currentMonth, currentDay] = currentDateIso.split("-").map(Number);
  const [birthYear, birthMonth, birthDay] = birthDateIso.split("-").map(Number);
  const hadBirthdayThisYear = currentMonth > birthMonth || (currentMonth === birthMonth && currentDay >= birthDay);
  return currentYear - birthYear - (hadBirthdayThisYear ? 0 : 1);
};

const toStaffRef = (person: EmployeeMarketRecord, currentDateIso: string): StaffRef => ({
  id: person.id,
  rarity: person.rarity,
  name: person.name,
  role: person.role,
  gender: person.gender,
  birthDate: person.birthDate,
  age: calculateAgeAtDate(currentDateIso, person.birthDate),
  level: person.level,
  dailyCost: person.dailyCost,
  ...(person.contractYears ? {contractYears: person.contractYears} : {}),
  ...(person.contractEndsOn ? {contractEndsOn: person.contractEndsOn} : {}),
  ...(typeof person.experience === "number" ? { experience: person.experience } : {}),
  ...(typeof person.experienceToNextLevel === "number" ? { experienceToNextLevel: person.experienceToNextLevel } : {}),
  ...(person.traits ? { traits: [...person.traits] } : {})
});

const toManagerProfile = (person: EmployeeMarketRecord, currentDateIso: string): ManagerProfile => ({
  id: person.id,
  rarity: person.rarity,
  name: person.name,
  role: person.role,
  gender: person.gender,
  birthDate: person.birthDate,
  age: calculateAgeAtDate(currentDateIso, person.birthDate),
  level: person.level,
  dailyCost: person.dailyCost,
  contractYears: person.contractYears ?? 3,
  ...(person.studioId === 'player' ? {contractEndsOn:person.contractEndsOn ?? managerContractEnd(currentDateIso,person.contractYears ?? 3)} : {}),
  ...(typeof person.experience === "number" ? { experience: person.experience } : {}),
  ...(typeof person.experienceToNextLevel === "number" ? { experienceToNextLevel: person.experienceToNextLevel } : {}),
  ...(person.traits ? { traits: [...person.traits] } : {})
});

/** Current employment records are authoritative; no daily market refresh is required. */
export const availableManagerCandidates = (currentDateIso: string, source: EmployeeMarketRecord[]): ManagerProfile[] =>
  source.filter(person => person.roleKind === 'manager' && person.studioId === null)
    .map(person => toManagerProfile(person, currentDateIso));

export const buildStudioPersonnelFromMarket = (
  currentDateIso: string,
  studioId: string,
  source: EmployeeMarketRecord[] = employeeMarketResource
) => {
  const departmentStaffById: Record<DepartmentId, StaffRef[]> = {
    script: [],
    preprod: [],
    prod: [],
    post: [],
    release: [],
    pavilion: []
  };
  const managers: ManagerProfile[] = [];
  const managerMarket: ManagerProfile[] = [];

  for (const person of source) {
    if (person.roleKind === "manager") {
      if (person.studioId === studioId) {
        managers.push(toManagerProfile(person, currentDateIso));
      } else if (person.studioId === null) {
        managerMarket.push(toManagerProfile(person, currentDateIso));
      }
      continue;
    }

    if (person.studioId === studioId && person.departmentId) {
      departmentStaffById[person.departmentId].push(toStaffRef(person, currentDateIso));
    }
  }

  return { departmentStaffById, managers, managerMarket };
};

export const buildCrewPoolsFromMarket = (
  currentDateIso: string,
  studioId: string,
  source: EmployeeMarketRecord[] = employeeMarketResource
) => {
  const toCrew = (kinds: EmployeeRoleKind[]) =>
    source
      .filter((person) => kinds.includes(person.roleKind))
      .filter((person) => person.studioId === null || person.studioId === studioId)
      .map((person) => ({
        id: person.id,
        rarity: person.rarity,
        name: person.name,
        gender: person.gender,
        birthDate: person.birthDate,
        age: calculateAgeAtDate(currentDateIso, person.birthDate),
        level: person.level,
        role: person.role,
        dailyCost: person.dailyCost,
  ...(person.contractYears ? {contractYears: person.contractYears} : {}),
  ...(person.contractEndsOn ? {contractEndsOn: person.contractEndsOn} : {}),
        ...(person.traits ? { traits: [...person.traits] } : {})
      }));

  return {
    producers: toCrew(["producer"]),
    directors: toCrew(["director"]),
    dops: toCrew(["operator"]),
    cast: toCrew(["actor"]),
    composers: toCrew(["composer"]),
    editors: toCrew(["editor"])
  };
};
