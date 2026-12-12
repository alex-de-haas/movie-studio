import type { StudioState } from "./types";

export const initialStudioState: StudioState = {
  week: 1,
  cash: 25_000_000,
  debt: 8_000_000,
  reputation: 50,
  projects: [
    {
      id: "p1",
      title: "Solar Heist",
      genre: "Sci-Fi",
      stage: "Production",
      budget: 65_000_000,
      spent: 23_000_000,
      boxOfficePotential: 65,
      artisticValue: 58,
      hype: 41,
      risk: 30,
      weeksInStage: 8
    },
    {
      id: "p2",
      title: "Velvet Alley",
      genre: "Drama",
      stage: "Development",
      budget: 18_000_000,
      spent: 2_000_000,
      boxOfficePotential: 52,
      artisticValue: 63,
      hype: 19,
      risk: 18,
      weeksInStage: 3
    },
    {
      id: "p3",
      title: "Turbo Mascot",
      genre: "Comedy",
      stage: "Marketing",
      budget: 24_000_000,
      spent: 17_000_000,
      boxOfficePotential: 56,
      artisticValue: 44,
      hype: 58,
      risk: 43,
      weeksInStage: 4
    }
  ],
  lastReport: {
    week: 0,
    cashDelta: 0,
    notes: ["Studio founded"]
  },
  eventLog: ["Week 1: Studio opened with 3 active projects"]
};
