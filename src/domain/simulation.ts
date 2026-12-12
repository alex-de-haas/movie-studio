import type { FilmProject, StudioState, WeeklyDecisions } from "./types";

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

function progressProject(project: FilmProject, decisions: WeeklyDecisions) {
  const baseSpend = project.stage === "Production" ? 2_800_000 : project.stage === "Marketing" ? 1_400_000 : 850_000;
  const developmentBoost = decisions.developmentSpend / 6_000_000;
  const marketingBoost = decisions.marketingSpend / 5_000_000;

  const newSpent = project.spent + baseSpend;
  const boxOfficeGain = project.stage === "Development" ? 1.6 + developmentBoost : 0.5;
  const artisticGain = project.stage === "Development" ? 1.9 + developmentBoost * 0.6 : 0.7;
  const hypeGain = project.stage === "Marketing" ? 3.2 + marketingBoost : 0.8;

  const next: FilmProject = {
    ...project,
    spent: newSpent,
    boxOfficePotential: clamp(project.boxOfficePotential + boxOfficeGain - project.risk * 0.015, 1, 100),
    artisticValue: clamp(project.artisticValue + artisticGain - project.risk * 0.012, 1, 100),
    hype: clamp(project.hype + hypeGain - 0.4, 1, 100),
    weeksInStage: project.weeksInStage + 1
  };

  if (next.stage === "Development" && next.weeksInStage >= 8) {
    next.stage = "Production";
    next.weeksInStage = 0;
  } else if (next.stage === "Production" && next.spent / next.budget >= 0.78) {
    next.stage = "Marketing";
    next.weeksInStage = 0;
  } else if (next.stage === "Marketing" && next.weeksInStage >= 7) {
    next.stage = "Released";
    next.weeksInStage = 0;
  }

  return next;
}

function settleReleases(projects: FilmProject[], reputation: number) {
  let boxOffice = 0;
  let reputationDelta = 0;
  const notes: string[] = [];

  const updated: FilmProject[] = projects.map((project): FilmProject => {
    if (project.stage !== "Released") {
      return project;
    }

    const criticsScore = project.artisticValue * 0.55 + reputation * 0.2 - project.risk * 0.2;
    const wordOfMouthBonus = clamp((criticsScore - 50) * 0.18, -12, 12);
    const performance =
      project.boxOfficePotential * 0.62 + project.hype * 0.5 + reputation * 0.2 + wordOfMouthBonus - project.risk * 0.35;
    const gross = Math.max(0, Math.round(performance * 480_000));
    boxOffice += gross;

    const hit = gross > project.budget * 1.3;
    reputationDelta += hit ? 6 : -3;
    notes.push(`${project.title} released: gross ${formatMoney(gross)} (${hit ? "hit" : "miss"})`);

    return {
      ...project,
      stage: "Development",
      spent: 0,
      boxOfficePotential: clamp(project.boxOfficePotential * 0.82, 25, 90),
      artisticValue: clamp(project.artisticValue * 0.85, 25, 92),
      hype: clamp(project.hype * 0.35, 8, 40),
      risk: clamp(project.risk + (hit ? -4 : 6), 8, 70),
      weeksInStage: 0
    };
  });

  return { updated, boxOffice, reputationDelta, notes };
}

export function advanceWeek(state: StudioState, decisions: WeeklyDecisions): StudioState {
  const projectsProgressed = state.projects.map((project) => progressProject(project, decisions));
  const releaseSettlement = settleReleases(projectsProgressed, state.reputation);

  const payroll = 1_500_000;
  const operatingCosts =
    payroll + decisions.developmentSpend + decisions.marketingSpend + decisions.debtPayment + state.projects.length * 310_000;

  const debtInterest = Math.round(state.debt * 0.004);
  const nextDebt = Math.max(0, state.debt + debtInterest - decisions.debtPayment);
  const cashDelta = releaseSettlement.boxOffice - operatingCosts;
  const nextCash = state.cash + cashDelta;
  const nextReputation = clamp(state.reputation + releaseSettlement.reputationDelta, 0, 100);

  const week = state.week + 1;
  const notes = [
    `Operating costs: ${formatMoney(operatingCosts)}`,
    `Interest: ${formatMoney(debtInterest)}`,
    ...releaseSettlement.notes,
    `Net cash change: ${formatMoney(cashDelta)}`
  ];

  return {
    ...state,
    week,
    cash: nextCash,
    debt: nextDebt,
    reputation: nextReputation,
    projects: releaseSettlement.updated,
    lastReport: {
      week,
      cashDelta,
      notes
    },
    eventLog: [`Week ${week}: ${notes[notes.length - 1]}`, ...state.eventLog].slice(0, 14)
  };
}

export const defaultDecisions: WeeklyDecisions = {
  developmentSpend: 1_200_000,
  marketingSpend: 900_000,
  debtPayment: 350_000
};

export const money = formatMoney;
