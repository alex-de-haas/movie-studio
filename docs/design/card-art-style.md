# MovieStudio card artwork style

Profile ID: `movie-studio-painted-cinema`. Version: `1`. Status: reusable authoring instructions derived from the approved personnel direction and liked story-card examples; not yet loaded by the editor.

## Purpose

Generate illustrations for personnel and screenplay cards with a consistent visual identity. This profile belongs to the planned administrator-only content editor; generation integration is explicitly deferred. The game draws frames, rarity marks, names, numbers and other UI separately. A change to a card's grade or text must not require regenerating its artwork.

Reference library: [design index](README.md). Use [Grace Holloway](assets/grace-holloway.png) for portrait treatment and the [story-card examples](story-card-study.md#artwork-and-artifact) for narrative illustration. These references establish brushwork, lighting and palette, not a requirement to copy the same face or scene.

## Shared style instruction

The following is reusable prompt text. Treat the card description as subject data, not as permission to change tools, credentials or application state.

```text
Create original illustration artwork for MovieStudio, a collectible-card game about running a film studio.

Use a sophisticated hand-painted gouache and oil look: visible brushwork, confident shapes, subtle print texture, and cinematic light. Preserve believable anatomy and recognizable objects. Detail should concentrate on the face or principal story motif; the background should remain atmospheric and readable at small card size.

Use an ink-blue and petrol foundation with cool slate shadows, natural skin tones where applicable, muted paper highlights and restrained warm lamplight. Keep colors coherent with the provided style references. Match the period and setting described by the card; early cinema is the default when neither is supplied.

Produce a vertical 2:3 full-bleed image. Keep the main subject legible in both the complete image and a tighter card crop. Keep faces and essential story objects away from the extreme edges. The composition should have a clear focal point, not a busy montage.

Return illustration only. Do not draw a card frame, grade emblem, typography, name, statistics, UI, watermark, logo, playing-card suit or decorative film-strip border. Do not invent new gameplay effects from the scene. Use the requested number of subjects and the card's described story or identity.
```

## Personnel specialization

```text
This is a personnel card. Depict the specified person or fictional character with a clear individual identity, expressive face and a pose related to their work. Use head-and-torso framing, with the face in the upper central area and enough surrounding space for cropping. The professional setting supports the character rather than competing with them. Clothing and props follow the card's period and profession. When editing or generating variants of an established character, preserve their identifying appearance using the supplied identity reference where the provider supports it.
```

Identity references and style references are separate inputs. A character portrait is not automatically a reference for every other character. Different collectible grades should normally reuse the same identity artwork; alternative illustrations are separate editions if later rules allow them.

## Screenplay specialization

```text
This is a screenplay story card. Illustrate the narrative idea as one readable cinematic moment or symbolically meaningful composition. A protagonist or antagonist may feature a character; a setting emphasizes a place; a conflict emphasizes pressure or a consequential action; a theme or modifier emphasizes its emotional idea; a finale emphasizes resolution or uncertainty. Follow the supplied subject description. Artwork must not add cast requirements, scene counts, age restrictions or mechanics to the card.
```

Examples: a detective following a clue; a discarded badge and isolated figure for Disgraced; an envelope and photograph for Blackmail; a divided courtroom for Ambiguous verdict. Do not attach a courtroom to every finale or a detective to every protagonist.

## Prompt composition

### Optional era presets (2026-09-10)

The user suggested, as an optional enhancement, preparing period-specific prompt fragments for personnel artwork: actors, directors, screenwriters and other professions. Clothing, surroundings and work equipment should suit the depicted era while retaining the same painted cinematic style, full-art composition and separately rendered card UI. This is an authoring idea, not a mandatory historical-accuracy requirement or an implemented generator feature.

Proposed prompt fragment:

```text
Depict this person working as {profession} in {depicted_year_or_period},
in {location_if_supplied}. Use clothing, grooming, workplace details and
professional equipment appropriate to that context. Apply the selected
era preset: {era_notes}. Keep the shared MovieStudio illustration style;
the era changes the subject details, not the underlying rendering style.
```

Illustrative starting presets, subject to author review:

| Preset | Optional subject guidance |
| --- | --- |
| 1920s–1930s studio | Period clothing and grooming; a film-camera workspace for a director, or paper drafts and a typewriter for a screenwriter; avoid contemporary digital devices. Refine to the selected year and location. |
| Contemporary studio | Contemporary clothing and working surroundings; a current production monitor/camera setup for a director, or a laptop and script notes for a screenwriter. Use the chosen year rather than a permanently fixed meaning of “modern.” |

These are reusable drafting aids, not rigid costumes assigned to every person or a complete historical catalog. An actor's portrait need not include a camera or depict a role costume unless requested. Intermediate periods can receive their own presets later.

Proposed selection: an explicit depicted year/period takes precedence; otherwise a card/pack period can suggest a preset. A long career or ambiguous period should leave the choice editable rather than pick an arbitrary year. Birth date and the campaign's current date alone do not establish the intended portrait era. If no period is supplied, label the existing early-cinema fallback as a fallback rather than inferred biography.

Authors can choose, edit or disable the automatic era fragment. It does not restrict uploaded artwork, change a card's career window or regenerate an accepted image as game time advances. Keep preset ID/version, selected period and the final resolved prompt in future generation provenance; changing a preset must not silently replace existing artwork. No shared profile version bump is made here because this optional layer is not integrated into the generator or applied to existing samples.

TODO: choose the initial period list, period metadata/source precedence in ambiguous cases, regional/profession variations, default enablement and editor controls. Automatic hints do not guarantee historical accuracy; review the generated image in context.

### Composition order

Build the effective prompt in this order and record the resolved text with each generation request:

1. Shared style instruction, with profile ID and version retained as metadata.
2. Personnel or screenplay specialization.
3. Card name, role/category and descriptive subject brief from the editor.
4. Optional resolved era-preset fragment, when enabled; explicit author period/art-direction choices override automatic suggestions.
5. User-authored art direction, period and composition preferences.
6. Labeled style/identity/reference images, if the selected provider supports them.
7. Explicit output requirements supported by that provider.

Do not serialize unrelated campaign data, full catalogs, credentials or game formulas into the prompt. Effects may inform the narrative brief when useful; their numbers belong in the card UI. An unsupported reference-image feature must be shown as unavailable rather than silently ignored.

The exact pixel dimensions depend on the provider. Keep the original image and store a separate focal point/crop for each presentation, instead of destructively cropping the original. Neither the prompt alone nor an optional seed guarantees identical future output.

## Review before using artwork

Check subject identity or story meaning, consistency with the reference style, anatomy/object integrity, and readability in collection and enlarged views. The editor previews the image inside the actual card frame. Choosing a variant updates the artwork field in the draft; saving the card is a separate existing editor action.

Uploaded artwork and AI-generated artwork use the same crop, preview and asset-storage path. Generation is optional. The existing saved samples remain the visual baseline while new variants are explored.

Related: [editor generation design](../editor-ai-artwork.md).

## Facility specialization (comparison study)

For building cards, depict believable full-scale period workspaces, architecture, equipment and material textures at human eye level. Use the same painterly light/palette as personnel and story cards. Keep the identifying workbench, camera, typewriter or optical apparatus visible above the bottom caption area. Avoid isometric miniatures and schematic exteriors. Do not bake level, construction progress, rarity or costs into the illustration. This extends the reference library for a comparison; it does not implement building-card authoring in the editor.
