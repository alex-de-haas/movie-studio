import { HostyOverlay } from "@hosty-sdk/app/react";
import { CardRarityEffects } from './components/cards/CardRarityEffects';
import { PersonnelInspectorProvider } from './components/employee/PersonnelInspector';
import { initializeLaunchMode } from "./runtime/hosty";
import React from "react";
import ReactDOM from "react-dom/client";
import { PersistenceShell } from "./app/runtime/PersistenceShell";
import { usePersistence } from "./persistence/runtime";
import { App } from "./app/App";
import { TooltipProvider } from "./components/ui/tooltip";
import "./index.css";
import "./components/cards/card-presentation.css";
import "./app/runtime/studio-design.css";

function CampaignApp() {
  const generation = usePersistence(state => state.generation);
  return <PersonnelInspectorProvider key={generation}><App /><CardRarityEffects /></PersonnelInspectorProvider>;
}

initializeLaunchMode();

const game = <PersistenceShell><CampaignApp /></PersistenceShell>;
const managed = document.querySelector('meta[name="hosty-managed"]') !== null;

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <TooltipProvider>
      {managed ? <HostyOverlay navigation={{ renderer: "custom" }} panelLayout="none">{game}</HostyOverlay> : game}
    </TooltipProvider>
  </React.StrictMode>
);
