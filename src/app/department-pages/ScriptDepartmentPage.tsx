import { automaticWriters } from '@/domain/automaticWriting';
import { StorySelectionCard } from '@/components/story/StorySelectionCard';
import { StoryCard } from '@/components/story/StoryCard';
import { ScriptCreationWizard } from './ScriptCreationWizard';
import { useStudioStore } from '@/store/useStudioStore';
import type { DepartmentAction, DepartmentViewModel, ManagerProfile, ScriptAct, ScriptAgeRating, ScriptDraft, StaffRef } from "@/domain/uiTypes";
import {
  hasRequiredStoryCore,
  getRecommendedScriptTags,
  getScriptTagCatalog,
  getScriptGenrePreferenceVector,
  getScriptTagInfo,
  getScriptTagTypeLabel,
  type ScriptMvpNarrativeProfile,
  type ScriptQualityV2Estimate,
  type ScriptTagType
} from "@/domain/scriptTags";
import { narrativeGroupsGlossary } from "@/domain/narrativeGlossary";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CircleHelp, Feather, Popcorn } from "lucide-react";
import { useMemo, useState } from "react";
import { ScriptDepartmentBoard } from "./ScriptDepartmentBoard";

const optionalTagPartsByAct: Record<ScriptAct, ScriptTagType[]> = {
  act1: ["THEME", "CONFLICT"],
  act2: ["THEME", "CONFLICT"],
  act3: ["THEME", "CONFLICT"]
};
const scriptActLabels: Record<ScriptAct, string> = {
  act1: "I акт",
  act2: "II акт",
  act3: "III акт"
};

const NarrativeMetricInfo = ({
  title,
  description,
  gameplayImpact,
  value
}: {
  title: string;
  description: string;
  gameplayImpact: string;
  value: number;
}) => (
  <div className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-background/35 px-2 py-1.5 text-xs">
    <div className="inline-flex min-w-0 items-center gap-1.5">
      <span className="truncate">{title}</span>
      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button" className="inline-flex items-center text-muted-foreground hover:text-foreground" aria-label={`Что означает ${title}`}>
            <CircleHelp className="size-3.5" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-sm text-xs leading-relaxed">
          <div className="font-medium">{title}</div>
          <div className="mt-1">{description}</div>
          <div className="mt-1 text-muted-foreground">Влияние: {gameplayImpact}</div>
        </TooltipContent>
      </Tooltip>
    </div>
    <span className="font-semibold tabular-nums">{value}</span>
  </div>
);

const scriptMetricRows: Array<{ key: keyof ScriptQualityV2Estimate["metricVector"]; label: string }> = [
  { key: "drama", label: "Drama" },
  { key: "suspense", label: "Suspense" },
  { key: "humor", label: "Humor" },
  { key: "pace", label: "Pace" },
  { key: "emotion", label: "Emotion" },
  { key: "surprise", label: "Surprise" }
];

const formatSigned = (value: number) => `${value >= 0 ? "+" : ""}${value.toFixed(3)}`;

interface ScriptDepartmentPageProps {
  selectedDepartment: DepartmentViewModel;
  managerProfile: ManagerProfile | null;
  departmentOperational: boolean;
  readyScripts: ScriptDraft[];
  inProgressScripts: ScriptDraft[];
  scriptWriters: StaffRef[];
  sortedStaff: StaffRef[];
  scriptCreatePageOpen: boolean;
  formatLevel: (value: number) => string;
  qualityToLevel: (value: number) => number;
  title: string;
  genre: string;
  scriptAgeRating: ScriptAgeRating;
  protagonist: string;
  antagonist: string;
  coreConflict: string;
  protagonistModifier: string;
  antagonistModifier: string;
  setting: string;
  finale: string;
  optionalTagsByAct: Record<ScriptAct, string[]>;
  autoGenerateWriterId: string;
  writeForecast: { boxOfficePotential: number; artisticValue: number; days: number };
  writeForecastV2: ScriptQualityV2Estimate;
  writeProductionRequirements: { castTotal: number; scenesTotal: number };
  writeError: string;
  narrativePreview: ScriptMvpNarrativeProfile;
  narrativeWarnings: string[];
  setScriptDetailsScriptId: (scriptId: string | null) => void;
  setScriptWriterDialogScriptId: (scriptId: string | null) => void;
  setTitle: (value: string) => void;
  setGenre: (value: string) => void;
  setProtagonist: (value: string) => void;
  setAntagonist: (value: string) => void;
  setCoreConflict: (value: string) => void;
  setProtagonistModifier: (value: string) => void;
  setAntagonistModifier: (value: string) => void;
  setSetting: (value: string) => void;
  setFinale: (value: string) => void;
  setAutoGenerateWriterId: (value: string) => void;
  setOptionalTagsByAct: (
    value: Record<ScriptAct, string[]> | ((current: Record<ScriptAct, string[]>) => Record<ScriptAct, string[]>)
  ) => void;
  onCreateScript: () => void;
  onCancelCreateScript: () => void;
  onGenerateScriptTitle: () => void;
  onGenerateScriptDraft: () => void;
  openLaunch: (scriptId: string) => void;
  sellScript: (scriptId: string) => void;
  onFireManager: (departmentId: DepartmentViewModel["departmentId"]) => void;
  onOpenHireManager: () => void;
  onOpenHireWriter: () => void;
  onFireWriter: (writerId: string) => void;
  onDepartmentAction: (action: DepartmentAction) => void;
  scriptTagCatalogVersion: number;
}

export function ScriptDepartmentPage({
  selectedDepartment,
  managerProfile,
  departmentOperational,
  readyScripts,
  inProgressScripts,
  scriptWriters,
  sortedStaff,
  scriptCreatePageOpen,
  formatLevel,
  qualityToLevel,
  title,
  genre,
  scriptAgeRating,
  protagonist,
  antagonist,
  coreConflict,
  protagonistModifier,
  antagonistModifier,
  setting,
  finale,
  optionalTagsByAct,
  autoGenerateWriterId,
  writeForecast,
  writeForecastV2,
  writeProductionRequirements,
  writeError,
  narrativePreview,
  narrativeWarnings,
  setScriptDetailsScriptId,
  setScriptWriterDialogScriptId,
  setTitle,
  setGenre,
  setProtagonist,
  setAntagonist,
  setCoreConflict,
  setProtagonistModifier,
  setAntagonistModifier,
  setSetting,
  setFinale,
  setAutoGenerateWriterId,
  setOptionalTagsByAct,
  onCreateScript,
  onCancelCreateScript,
  onGenerateScriptTitle,
  onGenerateScriptDraft,
  openLaunch,
  sellScript,
  onFireManager,
  onOpenHireManager,
  onOpenHireWriter,
  onFireWriter,
  onDepartmentAction,
  scriptTagCatalogVersion,
}: ScriptDepartmentPageProps) {
  type TagPickerTarget =
    | { type: "required"; part: "PROTAGONIST" | "ANTAGONIST" | "CONFLICT" | "SETTING" | "FINALE" }
    | { type: "modifier"; role: "protagonist" | "antagonist" }
    | { type: "optional"; act: ScriptAct; index: number | null };
  const [tagPickerTarget, setTagPickerTarget] = useState<TagPickerTarget | null>(null);
  const [optionalPickerPart, setOptionalPickerPart] = useState<ScriptTagType>("THEME");
  const [tagSearch, setTagSearch] = useState("");
  const tagPickerOpen = tagPickerTarget !== null;
  const selectedTagPart: ScriptTagType | null =
    tagPickerTarget?.type === "required" ? tagPickerTarget.part : optionalPickerPart;
  const tagPickerOptions = useMemo(
    () =>
      selectedTagPart
        ? getRecommendedScriptTags({
            genre,
            tagType: selectedTagPart
          })
        : [],
    [genre, selectedTagPart]
  );
  const modifierPickerOptions = useMemo(() => {
    if (!tagPickerTarget || tagPickerTarget.type !== "modifier") {
      return [];
    }
    const roleTagType: ScriptTagType = tagPickerTarget.role === "protagonist" ? "PROTAGONIST" : "ANTAGONIST";
    const roleTagId = tagPickerTarget.role === "protagonist" ? protagonist : antagonist;
    return getScriptTagCatalog()
      .filter((tag) => (tag.modifierOps?.length ?? 0) > 0)
      .filter((tag) =>
        (tag.modifierOps ?? []).some(
          (op) => op.target === `tagType:${roleTagType}` || (roleTagId.trim().length > 0 && op.target === `tag:${roleTagId}`)
        )
      )
      .map(({ id, label, tagType, description }) => ({ id, label, tagType, description }));
  }, [tagPickerTarget, protagonist, antagonist, scriptTagCatalogVersion]);
  const scriptTagCatalog = useMemo(() => getScriptTagCatalog(), [scriptTagCatalogVersion]);
  const genrePreferenceVector = useMemo(() => getScriptGenrePreferenceVector(genre), [genre]);
  const continuous = useStudioStore(state => automaticWriters(state.ui));
  const studioBalance = useStudioStore(state => state.ui.topBar.balance);
  const openRequiredTagPicker = (part: "PROTAGONIST" | "ANTAGONIST" | "CONFLICT" | "SETTING" | "FINALE") => {
    setTagSearch("");
    setTagPickerTarget({ type: "required", part });
  };
  const openModifierTagPicker = (role: "protagonist" | "antagonist") => {
    setTagSearch("");
    setTagPickerTarget({ type: "modifier", role });
  };

  const openOptionalTagPicker = (act: ScriptAct, index: number | null) => {
    if (typeof index === "number" && optionalTagsByAct[act]?.[index]) {
      const tagInfo = getScriptTagInfo(optionalTagsByAct[act][index]);
      if (optionalTagPartsByAct[act].includes(tagInfo.tagType)) {
        setOptionalPickerPart(tagInfo.tagType);
      }
    }
    if (!optionalTagPartsByAct[act].includes(optionalPickerPart)) {
      setOptionalPickerPart(optionalTagPartsByAct[act][0]);
    }
    setTagSearch("");
    setTagPickerTarget({ type: "optional", act, index });
  };

  const applyTagSelection = (tagId: string) => {
    if (!tagPickerTarget) {
      return;
    }

    if (tagPickerTarget.type === "required") {
      if (tagPickerTarget.part === "PROTAGONIST") setProtagonist(tagId);
      if (tagPickerTarget.part === "ANTAGONIST") {
        setAntagonist(tagId);
        if (!tagId.trim()) {
          setAntagonistModifier("");
        }
      }
      if (tagPickerTarget.part === "CONFLICT") setCoreConflict(tagId);
      if (tagPickerTarget.part === "SETTING") setSetting(tagId);
      if (tagPickerTarget.part === "FINALE") setFinale(tagId);
      setTagPickerTarget(null);
      return;
    }
    if (tagPickerTarget.type === "modifier") {
      if (tagPickerTarget.role === "protagonist") {
        setProtagonistModifier(tagId);
      } else {
        setAntagonistModifier(tagId);
      }
      setTagPickerTarget(null);
      return;
    }

    setOptionalTagsByAct((current) => {
      const nextByAct = { ...current };
      const actTags = [...(nextByAct[tagPickerTarget.act] ?? [])];
      if (typeof tagPickerTarget.index === "number") {
        const next = [...actTags];
        next[tagPickerTarget.index] = tagId;
        nextByAct[tagPickerTarget.act] = Array.from(new Set(next));
        return nextByAct;
      }
      nextByAct[tagPickerTarget.act] = Array.from(new Set([...actTags, tagId]));
      return nextByAct;
    });
    setTagPickerTarget(null);
  };

  const removeOptionalTag = () => {
    if (!tagPickerTarget || tagPickerTarget.type !== "optional" || typeof tagPickerTarget.index !== "number") {
      return;
    }
    setOptionalTagsByAct((current) => ({
      ...current,
      [tagPickerTarget.act]: current[tagPickerTarget.act].filter((_, index) => index !== tagPickerTarget.index)
    }));
    setTagPickerTarget(null);
  };

  return (
    <>
      {scriptCreatePageOpen ? (
        <>
        <ScriptCreationWizard
          manager={managerProfile} writing={inProgressScripts}
          onDismissManager={() => onFireManager(selectedDepartment.departmentId)} onHireManager={onOpenHireManager}
          title={title} genre={genre} rating={scriptAgeRating} writers={scriptWriters}
          busyWriterIds={new Set([...inProgressScripts.map(script => script.scriptWriterId), ...continuous.map(a => a.writerId)].filter((id): id is string => Boolean(id)))}
          writerId={autoGenerateWriterId} setTitle={setTitle} setGenre={setGenre} setWriter={setAutoGenerateWriterId}
          onGenerateTitle={onGenerateScriptTitle} onGenerateTags={onGenerateScriptDraft} onHireWriter={onOpenHireWriter} onFireWriter={onFireWriter}
          onCancel={onCancelCreateScript} onCreate={onCreateScript} operational={departmentOperational}
          error={writeError} forecast={writeForecast} balance={studioBalance}
          storyComplete={hasRequiredStoryCore({ protagonist, antagonist, coreConflict, setting, finale })}
          tags={<div className="scw-composition">
            <section aria-label="Story core" className="scw-core-row">
              {([
                { part: 'PROTAGONIST', value: protagonist, label: 'Protagonist', symbol: '◉', hint: 'Choose your main character.' },
                { part: 'ANTAGONIST', value: antagonist, label: 'Antagonist', symbol: '◈', hint: 'Optional when a core conflict is selected.' },
                { part: 'SETTING', value: setting, label: 'Setting', symbol: '▧', hint: 'Choose where the story takes place.' },
                { part: 'CONFLICT', value: coreConflict, label: 'Core conflict', symbol: '⌁', hint: 'Required when there is no antagonist.' },
                { part: 'FINALE', value: finale, label: 'Finale', symbol: '▱', hint: 'Choose how the story ends.' }
              ] as const).map(item => (
                <div className="scw-core-slot" key={item.part}>
                  <h3>{item.label}</h3>
                  {item.value ? <StoryCard id={item.value} label={item.label} onClick={() => openRequiredTagPicker(item.part)} /> : (
                    <button type="button" className="scw-empty-story" onClick={() => openRequiredTagPicker(item.part)} aria-label={`Choose ${item.label.toLowerCase()}`} title={item.hint}>
                      <span className="scw-slot-symbol" aria-hidden="true">{item.symbol}</span>
                      <span className="scw-slot-plus" aria-hidden="true">+</span>
                      <strong>{item.label}</strong><small>{item.hint}</small>
                    </button>
                  )}
                  {(item.part === 'PROTAGONIST' || item.part === 'ANTAGONIST') && (() => {
                    const role = item.part === 'PROTAGONIST' ? 'protagonist' : 'antagonist';
                    const modifier = role === 'protagonist' ? protagonistModifier : antagonistModifier;
                    return <div className="scw-role-modifier">
                      {modifier ? <StoryCard id={modifier} onClick={() => openModifierTagPicker(role)} /> : (
                        <button type="button" disabled={!item.value.trim()} onClick={() => openModifierTagPicker(role)} title={`Choose a ${role} first, then add an optional modifier.`}>+ Modifier</button>
                      )}
                    </div>;
                  })()}
                </div>
              ))}
            </section>
            <section className="scw-act-row" aria-label="Additional story cards">
              {(Object.keys(scriptActLabels) as ScriptAct[]).map((act, actIndex) => (
                <div key={act} className="scw-act">
                  <h3>Act {['I', 'II', 'III'][actIndex]} <small>{optionalTagsByAct[act].length} cards</small></h3>
                  <div className="scw-act-hand">
                    {optionalTagsByAct[act].map((tagId, index) => (
                      <StoryCard key={`${act}-${tagId}-${index}`} id={tagId} onClick={() => openOptionalTagPicker(act, index)} />
                    ))}
                    <button type="button" className="scw-empty-story scw-add-story" onClick={() => openOptionalTagPicker(act, null)} aria-label={`Add story card to act ${actIndex + 1}`}>
                      <span className="scw-slot-plus" aria-hidden="true">+</span><strong>Add a card</strong>
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </div>}
          forecastDetails={<>
            <div className="rounded-md border border-border/70 bg-background/40 p-3 text-sm space-y-1">
              <div className="font-medium">Story diagnostics · prototype</div>
              <div>
                Base potential / artistic value (before writer contribution):{" "}
                <span className="inline-flex items-center gap-1">
                  <Popcorn className="size-3.5" />
                  {writeForecastV2.boxOfficePotential}
                </span>
                {" · "}
                <span className="inline-flex items-center gap-1">
                  <Feather className="size-3.5" />
                  {writeForecastV2.artisticValue}
                </span>
              </div>
              <div className="grid gap-1 md:grid-cols-2 text-xs text-muted-foreground">
                {scriptMetricRows.map((row) => {
                  const currentValue = writeForecastV2.metricVector[row.key];
                  const preferredValue = genrePreferenceVector[row.key];
                  const deviation = currentValue - preferredValue;
                  return (
                    <div key={row.key}>
                      {row.label}: {currentValue} (жанр: {preferredValue}, Δ {formatSigned(deviation)})
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              Требуется для съемок: актеры {writeProductionRequirements.castTotal} · сцены {writeProductionRequirements.scenesTotal}
            </div>
            <div className="rounded-md border border-border/70 bg-background/40 p-3 text-sm space-y-1">
              <div className="font-medium">MVP-профиль истории: {narrativePreview.qualityScore}</div>
              <div className="grid gap-2 pt-1 md:grid-cols-3">
                {narrativeGroupsGlossary.map((group) => {
                  const metricsWithValue =
                    group.key === "conflict"
                      ? [
                          { ...group.metrics[0], value: narrativePreview.conflict.external },
                          { ...group.metrics[1], value: narrativePreview.conflict.internal }
                        ]
                      : group.key === "dialogue"
                        ? [
                            { ...group.metrics[0], value: narrativePreview.dialogue.characterReveal },
                            { ...group.metrics[1], value: narrativePreview.dialogue.plotDrive },
                            { ...group.metrics[2], value: narrativePreview.dialogue.subtext }
                          ]
                        : [
                            { ...group.metrics[0], value: narrativePreview.visual.action },
                            { ...group.metrics[1], value: narrativePreview.visual.cinematic }
                          ];
                  return (
                    <div key={group.key} className="rounded-md border border-border/60 bg-background/35 p-2">
                      <div className="font-medium">{group.label}</div>
                      <div className="text-xs text-muted-foreground">{group.summary}</div>
                      <div className="mt-2 space-y-1">
                        {metricsWithValue.map((metric) => (
                          <NarrativeMetricInfo
                            key={`${group.key}-${metric.key}`}
                            title={metric.label}
                            description={metric.description}
                            gameplayImpact={metric.gameplayImpact}
                            value={metric.value}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              {narrativeWarnings.length > 0 && (
                <div className="text-amber-300">
                  {narrativeWarnings.map((warning) => (
                    <div key={warning}>• {warning}</div>
                  ))}
                </div>
              )}
            </div>
          </>}
        />

        <Dialog open={tagPickerOpen} onOpenChange={(open) => !open && setTagPickerTarget(null)}>
          <DialogContent className="scw-card-picker" onEscapeKeyDown={event => {
            // Radix listens before the card's bubbling handler; let the first Escape turn the card back.
            if (event.target instanceof Element && event.target.closest('.story-selection-card')?.getAttribute('data-flipped') === 'true') event.preventDefault();
          }}>
            <DialogHeader>
              <DialogTitle>
                {tagPickerTarget?.type === "required"
                  ? `Выбор тега: ${getScriptTagTypeLabel(tagPickerTarget.part)}`
                  : tagPickerTarget?.type === "modifier"
                    ? `Выбор модификатора: ${tagPickerTarget.role === "protagonist" ? "Протагонист" : "Антагонист"}`
                    : "Выбор дополнительного тега"}
              </DialogTitle>
              <DialogDescription>Теги подобраны с учетом жанра и типа тега.</DialogDescription>
            </DialogHeader>

            {tagPickerTarget?.type === "optional" && (
              <div className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-background/35 p-1">
                {optionalTagPartsByAct[tagPickerTarget.act].map((part) => (
                  <Button
                    key={part}
                    type="button"
                    size="sm"
                    variant={optionalPickerPart === part ? "secondary" : "ghost"}
                    onClick={() => setOptionalPickerPart(part)}
                  >
                    {getScriptTagTypeLabel(part)}
                  </Button>
                ))}
              </div>
            )}
            {tagPickerTarget?.type === "optional" && (
              <div className="text-xs text-muted-foreground">
                Добавление тега в: {scriptActLabels[tagPickerTarget.act]}
              </div>
            )}

            <input className="scw-card-search" aria-label="Find a story card" placeholder="Find a story card…" value={tagSearch} onChange={event => setTagSearch(event.target.value)} />
            <div className="scw-card-gallery">
              {(tagPickerTarget?.type === "modifier" ? modifierPickerOptions : tagPickerOptions)
                .filter(option => `${option.label} ${option.description}`.toLocaleLowerCase().includes(tagSearch.trim().toLocaleLowerCase()))
                .map(option => (
                  <StorySelectionCard key={option.id} id={option.id} onSelect={() => applyTagSelection(option.id)} />
                ))}
              {!(tagPickerTarget?.type === "modifier" ? modifierPickerOptions : tagPickerOptions)
                .some(option => `${option.label} ${option.description}`.toLocaleLowerCase().includes(tagSearch.trim().toLocaleLowerCase())) && (
                  <p className="scw-card-empty">No matching story cards.</p>
                )}
            </div>

            {tagPickerTarget?.type === "optional" && typeof tagPickerTarget.index === "number" && (
              <div className="flex justify-end">
                <Button type="button" variant="destructive" onClick={removeOptionalTag}>
                  Удалить тег
                </Button>
              </div>
            )}
            {tagPickerTarget?.type === "required" && tagPickerTarget.part === "ANTAGONIST" && (
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setAntagonist("");
                    setAntagonistModifier("");
                    setTagPickerTarget(null);
                  }}
                >
                  Без антагониста
                </Button>
              </div>
            )}
            {tagPickerTarget?.type === "required" && tagPickerTarget.part === "CONFLICT" && (
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setCoreConflict("");
                    setTagPickerTarget(null);
                  }}
                >
                  Без ключевого конфликта
                </Button>
              </div>
            )}
            {tagPickerTarget?.type === "modifier" && (
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (tagPickerTarget.role === "protagonist") {
                      setProtagonistModifier("");
                    } else {
                      setAntagonistModifier("");
                    }
                    setTagPickerTarget(null);
                  }}
                >
                  Без модификатора
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
        </>
      ) : (
        <ScriptDepartmentBoard
          writing={inProgressScripts} ready={readyScripts} writers={sortedStaff}
          operational={departmentOperational} actions={selectedDepartment.actions} onAction={onDepartmentAction}
          manager={managerProfile}
          onDismissManager={() => onFireManager(selectedDepartment.departmentId)} onHireManager={onOpenHireManager}
          onHire={onOpenHireWriter} onFire={onFireWriter}
          onDetails={setScriptDetailsScriptId} onWriterDialog={setScriptWriterDialogScriptId}
          onLaunch={openLaunch} onSell={sellScript} catalog={scriptTagCatalog}
          qualityLabel={value => formatLevel(qualityToLevel(value))}
        />
      )}


    </>
  );
}
