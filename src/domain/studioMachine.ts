import { createMachine } from "xstate";

export type StudioPhase = "planning" | "operations" | "report";

export const studioMachine = createMachine({
  id: "studio-cycle",
  initial: "planning",
  states: {
    planning: {
      on: {
        START_WEEK: "operations"
      }
    },
    operations: {
      on: {
        COMPLETE_WEEK: "report"
      }
    },
    report: {
      on: {
        NEXT_WEEK: "planning"
      }
    }
  }
});
