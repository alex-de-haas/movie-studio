# Hidden screenplay properties, evaluation and AI writing

Date: 2026-09-09. Status: user-proposed alternatives and recommended architecture; no implementation or formula change approved here.

## User proposals

The user wants screenplay combinations to have meaningful underlying properties beyond what appears on a card face. Discovering how cards work together should reward experience. They proposed two possible approaches:

1. Mathematically evaluate the chosen cards using hidden parameters, revealing the result after writing rather than exposing the final score during assembly.
2. Have an AI model evaluate the combination and generate a readable screenplay that the player can open, using Hosty's AI integration.

Neither an AI scoring authority nor a specific hidden-stat system has been selected. Whether experience means the player's learned understanding, a screenwriter's expertise, or a formal research/knowledge progression remains open.

## Current behavior and conflicts

- V3 already uses numerical impact vectors, genre affinity, act placement/curve, depth and narrative signals. It is not a general evaluator of causal story relationships. Some different cards share fallback numerical behavior, as measured in the [balance review](scriptwriting-balance-review.md).
- `src/app/App.tsx` computes `writeForecastV2` while composing a draft. Revealing results only after writing conflicts with the current immediate numeric forecast. No forecast has been hidden by this note.
- [V3](scriptwriting-v3-spec.md) explicitly excludes a hand-authored pairwise synergy matrix. Semantic needs/payoffs would be a new rule layer, not an existing capability. Generic compatibility rules can preserve extensibility without requiring every author to define every cross-pack pair.
- The GDD's current production scene plan adds scenes from individual templates and explicitly excludes combination-generated scenes/modifiers. AI prose must not silently change the executable scene list, cast requirements, locations, cost or production schedule. Changing those constraints requires an explicit new gameplay contract.
- The existing [AI artwork plan](editor-ai-artwork.md) is administrator-only authoring. Player screenplay generation is a separate use case. Local Hosty source inspected on 2026-09-09 still makes the Gateway an administrator/operator surface (`apps/ai-gateway/src/auth.ts`, `docs/features/ai-gateway/feature.md` in `github.com/alex-de-haas/docker-host`). It is not an established general-player app-generation API, nor was a live generation capability tested here.

## Why secrecy alone does not prevent a dominant recipe

A hidden deterministic formula can still have an optimum. Players can learn recipes through repeated outcomes even without seeing coefficients. Concealing the current formula would not remove its measured saturation problem or make numerically identical cards distinct. Do not rely on the client keeping game data secret as a balancing mechanism.

The goal should be several strong, understandable approaches with context-dependent advantages. Costs, complexity, writer strengths, audience/era context and the proposed [fatigue system](scriptwriting-balance-review.md#audience-fatigue-and-cliches) can make repetition less universally attractive. Script craft, audience reception and net profit remain separate. A high-quality screenplay is not a guaranteed financial outcome.

## Mathematical approach: hidden coefficients, legible relationships

Retain an authored definition/version for each card, with a compact semantic vocabulary alongside bounded numerical profiles. Suggested properties include what a card establishes, what it requires, which act/role it serves, emotional tone, escalation and writing/production burden. These are proposed fields, not an accepted schema.

Example: betrayal supplies a reveal but needs an established relationship; sacrifice needs stakes the audience can understand; an open ending works better when the central emotional question has received some resolution. A competent character can support investigation without automatically granting a generic bonus to every conflict.

Use bounded matching rules across traits/roles, not a bonus for every possible pair. One setup must not grant unlimited payoff credit; unresolved threads, incompatible goals and excessive complexity create tradeoffs. Modifiers operate on an explicit target instance and can change these effective properties, using the attachment and stacking rules proposed in the balance review. A renamed or cosmetically modified card must not evade duplicate/fatigue semantics.

Before writing, the player should have enough information to choose: premise, structural gaps, likely challenges, cost/time and relevant writer strengths. Exact result numbers can be withheld. After writing, reveal the outcome and a few concrete reasons tied to the chosen cards, so experimentation teaches rather than feels arbitrary. Exact pre/post-writing UI belongs in [UI design](ui-design.md#screenplay-evaluation-and-reading-proposal-2026-09-09).

Prefer stable card properties over silently rerolling their meaning between attempts. Any execution variability needs bounded influence and saved random state/outcomes. Save/reload or preview retries must not provide additional outcome rolls. A fixed seed is not a substitute for recording an accepted AI result.

Learning can start with player observation and a history of completed scripts. More experienced writers might later provide better qualitative feedback; that would be a separate mechanic, not the same thing as permanent card discovery or inherited employee XP. All formal knowledge persistence remains undecided.

## Comparing evaluation approaches

| Approach | Main strength | Design/engineering cost |
| --- | --- | --- |
| Mathematical authority | Reproducible balance, fast previews, clear causal explanations and offline operation | Requires deliberate semantic rules, differentiated content and calibration |
| AI as final judge | Can critique a written narrative beyond a small tag vocabulary | Must address model/version changes, sensitivity to wording, inconsistent judgments, latency, provider availability and repeat attempts |
| Mathematical authority plus AI writing | A stable management game with readable stories and contextual feedback | Requires a canonical story plan and consistency checks between mechanics and prose |

These are architectural tradeoffs, not a benchmark of a particular model. No model, price, latency guarantee or provider capability has been selected or verified.

## Recommended hybrid

1. The player assembles cards and modifiers across acts and chooses a writer. Validate eligibility, target instances and shared capacity rules.
2. The engine freezes the draft's definition versions, placements, writer/effect context and evaluation version; it derives a structured story plan and mechanical outcome under the agreed writing rules.
3. An optional AI job expands that plan into a synopsis, act outline and prose/scenes. The input includes actual selected cards, resolved modifiers, intended relationships, permitted cast/locations, era and genre. It must not invent a new playable card or overwrite engine values.
4. On completion, the player can read the retained text alongside the engine's result and explanations. An AI editorial critique can add interpretation but does not directly set commercial/artistic scores or money in the first version.

The plan, text and evaluation must describe the same screenplay. Validate structured requirements such as required characters, acts and scene references; semantic faithfulness still needs quality review. Generated prose should not silently repair missing setup or replace an awkward card combination with an unrelated good story. A mismatch can require regeneration or a clear unavailable result; it must not secretly change the chosen draft or score.

Start with a synopsis, three-act outline and one or two sample scenes to evaluate consistency and usefulness. Full screenplay expansion can follow in sections. This is a proposed staging choice, not a reduction of the user's longer-term readable-screenplay idea.

If AI judging is explored later, keep it advisory during evaluation experiments. Compare repeated judgments, paraphrased card descriptions, different models and cross-pack content against a fixed corpus. Define a rubric and structured outputs, and prevent arbitrary card text from acting as scoring instructions. Do not turn an uncalibrated model's raw 0–100 score into the authoritative economic result.

## Film titles and posters (2026-09-09)

The user proposed an AI-suggested title and at least one film poster derived from the actual generated screenplay. They withdrew the free-form custom story-description idea because it could depart from the chosen cards. Actors are selected later; initial screenplay/poster generation must not assume a cast already exists. This extends content generation without selecting an AI scoring authority or authorizing implementation now.

Proposed sequence:

1. Freeze the chosen story cards, modifiers, act structure and relevant context; generate the screenplay under the agreed evaluation/writing architecture.
2. Offer a title suggestion grounded in that story. The player may keep a manually supplied title or accept a suggestion. A title is naming data, not a prompt that can redefine the plot or improve its score. Suggestions may precede the full prose if based on the same frozen story plan; exact timing remains open.
3. Derive a poster brief from the accepted screenplay version: premise, setting/era, central conflict, mood and representative motifs. Do not accept an independent player-authored plot description or let a title override the story.
4. Generate one illustration by default. Variants are optional future work. Associate the accepted poster with its project and source screenplay version.
5. Retain the screenplay, chosen title and poster as the film's identity in project details and the archive. Reopening a project does not regenerate the image.

Before casting, use fictional story characters, silhouettes, locations or symbolic compositions. Do not invent credits, claim an employee plays a role or use unrelated personnel portraits as the cast. A later cast-specific poster is a separate feature requiring explicit cast references and replacement rules.

Recommendation: generate the illustration separately and typeset the title/credits in the application. Renaming then changes typography without generating another painting. The poster is presentation, not a new rarity tier or an automatic quality, popularity, marketing or revenue bonus. Image retries must not reroll screenplay quality or change executable production scenes.

A rewritten screenplay should mark its old poster as an earlier version rather than silently current. Deriving the brief from the source narrows drift but does not guarantee faithfulness: check representative motifs and obvious contradictions before adoption. Keep previous accepted artwork if replacement fails.

**Current dependencies/conflicts:** script creation requires a nonempty title, so suggestion timing needs an explicit draft/creation flow. The administrator-only card-art workflow does not cover player film posters. A gameplay generation contract needs image results and app/user attribution without operator access. The current JSON-only workspace/export has no poster asset model. Generation failure should leave the project usable with a neutral fallback; retries stay separate from in-game writing/evaluation.

UI details: [film titles and posters](ui-design.md#generated-film-titles-and-posters-2026-09-09). Persistence: [poster assets](hosty-app-data-design.md#proposed-film-poster-assets-2026-09-09). TODO: title-selection timing, language/style, spoiler policy, generation triggers/quotas, variant/replacement flow, cast-specific editions and artifact retention/export. No poster or generation feature is implemented by this note.

## Hosty integration and persistence proposal

- Define a narrow app-scoped text-generation capability for screenplay jobs, attributed to the requesting user/app. Ordinary players must not receive the administrator operator session or its broad tools. This is a new integration requirement; do not invent an existing endpoint or reuse the artwork admin exception as authorization.
- Separate in-game writing progress from external job progress. Provider failure must not repeatedly consume game time, alter a completed score or prevent continuing a campaign. Recommended fallback: retain the mechanical result and allow retrying optional prose generation.
- Persist job identity, frozen input references/hash, prompt/evaluation versions, available provider/model provenance, status and accepted artifact in Hosty app data. Keep accepted prose with the script/project and its campaign, including archival/export and reload.
- Generation/retry/alternate prose must not reroll the mechanical outcome. Regenerating an already accepted text is an explicit action that retains the old version until replacement succeeds.
- Store completed text durably; do not treat Gateway cache paths or session lifetime as campaign storage. Avoid sending unrelated workspace data. Capability availability, quotas, cancellation and usage reporting need an actual Gateway contract.
- Long text, multiple drafts and generation jobs require storage/export limits and possibly separate artifact records; do not assume the current JSON workspace envelope is an unlimited document store. No schema changes are made here.

## TODO and suggested next decision

- Choose mathematical-only, AI-authoritative or hybrid evaluation. Recommended initial choice: mathematical authority with optional AI prose.
- Decide what feedback is hidden before writing and what experience reveals; distinguish player knowledge from writer skill and card research.
- Agree on a small semantic vocabulary and rule examples; calibrate scores before concealing forecasts. Compare coherent, contradictory, repetitive and deliberately optimized drafts, not just attractive examples.
- Resolve attachment instances, duplicate rules, writer contribution and capacity gaps from the existing balance review before layering generation on them.
- Decide whether generated scenes are prose-only references to the current plan or may eventually change production mechanics.
- Define text length/language, allowed player editing, consistency review and rewrite/version semantics.
- Establish the Hosty player-generation contract and durable artifacts before building a gameplay generation button. Keep AI artwork authoring administrator-only.

No runtime, formula, access-control, AI job or visual-demo change was made in this documentation update.
