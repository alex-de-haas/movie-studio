# Building card artwork

The runtime library gives every current building type its own illustration. A building's type owns the artwork; multiple instances of that type (for example Sound stage 1 and Sound stage 2) intentionally share it. The outdoor shooting-location card is not a building and retains its separate existing city illustration.

## Visual direction

Vertical 2:3 full-bleed, realistically painted early-1930s studio interiors, ink-blue and petrol shadows, warm practical lighting and tactile period materials. Each type has a recognizable central subject and a calmer lower area for the HTML caption. No baked-in text, frames or UI. Card framing, rarity/selection treatment and labels remain rendered by the application.

## Asset map

| Building type | Recognizable subject | Asset | Prompt |
| --- | --- | --- | --- |
| Writing department | Typewriter and manuscript desk | [Artwork](assets/building-writing.png) | [Prompt](assets/building-writing.prompt.txt) |
| Pre-production | Audition platform, chairs and costumes | [Artwork](assets/building-preproduction.png) | [Prompt](assets/building-preproduction.prompt.txt) |
| Production | Shooting-plan table and scheduling board | [Artwork](assets/building-production.png) | [Prompt](assets/building-production.prompt.txt) |
| Post-production | Moviola, splicer and film reels | [Artwork](assets/building-postproduction.png) | [Prompt](assets/building-postproduction.prompt.txt) |
| Distribution and publicity | Poster proofs and film distribution materials | [Artwork](assets/building-distribution.png) | [Prompt](assets/building-distribution.prompt.txt) |
| Sound stage | Motion-picture camera and architectural set | [Artwork](assets/building-stage.png) | [Prompt](assets/building-stage.prompt.txt) |
| Prop workshop | Practical props and fabrication bench | [Artwork](assets/building-workshop.png) | [Prompt](assets/building-workshop.prompt.txt) |
| Research laboratory | Optical experimentation equipment | [Artwork](assets/building-lab.png) | [Prompt](assets/building-lab.prompt.txt) |
| Recording studio | Period microphone and sound booth | [Artwork](assets/building-recording.png) | [Prompt](assets/building-recording.prompt.txt) |
| Music hall | Grand piano and orchestral seating | [Artwork](assets/building-music.png) | [Prompt](assets/building-music.prompt.txt) |
| Staff retreat | Conservatory, armchairs and greenery | [Artwork](assets/building-wellbeing.png) | [Prompt](assets/building-wellbeing.prompt.txt) |

## Integration and provenance

Four earlier approved illustrations (writing, stage, props and research) are retained. Seven additional images are generated with the built-in image-generation tool, one separate prompt/call per type. Prompts are saved beside the original PNG assets. No CLI/API-key fallback, external stock imagery or altered existing originals is used.

`src/app/runtime/buildingArtwork.ts` is the type-to-artwork map used by the global building shelf and construction-plan browser. Existing stage views and location cards retain the same sound-stage artwork. Artwork does not enable construction, change ownership, advance research or affect any building's mechanics. The catalog remains a preview.

## Runtime references

- [Building shelf with distinct department artwork](studio-hud-distinct-art-runtime.png)
- [Construction-plan catalog](building-catalog-distinct-art-runtime.png)

The browser check verifies 11 distinct building artwork sources, successful image loading, card navigation and unchanged campaign data while browsing plans. All seven new originals were visually inspected, along with the rendered shelf, catalog and game-client capture.
