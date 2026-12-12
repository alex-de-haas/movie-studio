export type ProjectGenre = "Action" | "Drama" | "Comedy" | "Sci-Fi";

export type ProjectStage = "Development" | "Production" | "Marketing" | "Released";

export interface FilmProject {
  id: string;
  title: string;
  genre: ProjectGenre;
  stage: ProjectStage;
  budget: number;
  spent: number;
  boxOfficePotential: number;
  artisticValue: number;
  hype: number;
  risk: number;
  weeksInStage: number;
}

export interface WeeklyReport {
  week: number;
  cashDelta: number;
  notes: string[];
}

export interface StudioState {
  week: number;
  cash: number;
  debt: number;
  reputation: number;
  projects: FilmProject[];
  lastReport: WeeklyReport;
  eventLog: string[];
}

export interface WeeklyDecisions {
  developmentSpend: number;
  marketingSpend: number;
  debtPayment: number;
}
