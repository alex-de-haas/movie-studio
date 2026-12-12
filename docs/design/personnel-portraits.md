# Personnel portrait set and runtime card views

The preparation deck and employee bank use a curated selection from 41 fictional illustrated portraits. The user requested full-art personnel cards and permitted a small repeating set of male and female demonstration faces. These images are visual samples, not authored identities or new employee definitions.

| Asset | Visual description | Exact prompt |
| --- | --- | --- |
| [Grace Holloway](assets/grace-holloway.png) | Existing dark-haired writer at a lamplit desk | [Prompt](assets/grace-holloway.prompt.txt) |
| [Male 01](assets/personnel-male-01.png) | Dark-haired film professional beside a period camera | [Prompt](assets/personnel-male-01.prompt.txt) |
| [Male 02](assets/personnel-male-02.png) | Confident Black film professional in a dark suit | [Prompt](assets/personnel-male-02.prompt.txt) |
| [Male 03](assets/personnel-male-03.png) | Silver-haired professional with spectacles and a notebook | [Prompt](assets/personnel-male-03.prompt.txt) |
| [Female 02](assets/personnel-female-02.png) | East Asian film professional in a teal jacket | [Prompt](assets/personnel-female-02.prompt.txt) |
| [Female 03](assets/personnel-female-03.png) | Auburn-haired professional with script pages | [Prompt](assets/personnel-female-03.prompt.txt) |

Five new 1024 × 1536 PNGs were generated using Codex imagegen on 2026-09-10. They use realistic painted surfaces, early-cinema surroundings, warm practical lights and cool studio shadows. Text, frames and gameplay values are rendered separately. Original files and generation prompts are preserved here; the app imports these bundled assets and needs no runtime AI service.

`PersonnelArtCard` gives the bank, preparation slots, side deck and enlarged/hiring dialogs the same full-art card anatomy. The 39 seed employees have fixed artwork assignments, chosen for approximate initial age, gender and occupational context. They now use 39 unique portraits, one per employee. The three older portraits remain unassigned references. Birthdays, renames and profession changes do not swap an assigned face; Grace retains her existing illustration. New editor records use a stable gender-compatible fallback until individual artwork authoring exists. All cards currently have a neutral slate frame because employee records do not yet define rarity. Level is not used as a rarity substitute.

The bank starts with all current employee records and optional name/profession filters. Open any card or its action menu to use the existing editor. Card descriptions explain the actual profession; they do not add fictional traits or bonuses. The preparation side deck supports direct drag-and-drop, explicit slot-then-card selection, name search and an enlarged card picker. Invalid assignments leave the draft unchanged. Portraits may be repeated and do not imply that different employees share an identity.

Runtime references: [preparation table](preparation-card-deck-expanded.png), [employee gallery](employee-gallery-expanded.png). These captures show the connected app with a disposable verification campaign; the earlier studies and screenshots remain available for comparison.

Future individual artwork, era selection and AI-assisted authoring remain covered by [editor artwork design](../editor-ai-artwork.md). This update does not implement those editor services.

## Expanded cast (2026-09-10)

The user clarified that additional artwork should depict different people, not age transformations of existing employees. The following 13 new independent illustrations join the six originals. They were generated with built-in Codex imagegen and remain original 2:3 PNGs; each exact prompt is stored alongside its asset. Approximate depicted ages guided casting, but no automatic age-group swapping is used. Occupational prompts are also recorded as a future editor guideline.

| Asset | Context | Usage | Exact prompt |
| --- | --- | --- | --- |
| [young-male](assets/personnel-young-male.png) | Young film professional | Current cast | [Prompt](assets/personnel-young-male.prompt.txt) |
| [young-female](assets/personnel-young-female.png) | Young film professional | Current cast | [Prompt](assets/personnel-young-female.prompt.txt) |
| [older-female](assets/personnel-older-female.png) | Mature professional at a studio desk | Unassigned reference | [Prompt](assets/personnel-older-female.prompt.txt) |
| [senior-male](assets/personnel-senior-male.png) | Elderly professional with script pages | Unassigned reference | [Prompt](assets/personnel-senior-male.prompt.txt) |
| [senior-female](assets/personnel-senior-female.png) | Elderly professional at a studio desk | Unassigned reference | [Prompt](assets/personnel-senior-female.prompt.txt) |
| [writer-male](assets/personnel-writer-male.png) | Writer with typewriter and manuscripts | Current cast | [Prompt](assets/personnel-writer-male.prompt.txt) |
| [actor-male](assets/personnel-actor-male.png) | Actor in a dressing room | Current cast | [Prompt](assets/personnel-actor-male.prompt.txt) |
| [director-male](assets/personnel-director-male.png) | Director on a rehearsal set | Current cast | [Prompt](assets/personnel-director-male.prompt.txt) |
| [composer-male](assets/personnel-composer-male.png) | Composer at a piano in a recording room | Current cast | [Prompt](assets/personnel-composer-male.prompt.txt) |
| [camera-female](assets/personnel-camera-female.png) | Cinematographer with motion-picture camera | Current cast | [Prompt](assets/personnel-camera-female.prompt.txt) |
| [director-female](assets/personnel-director-female.png) | Director with blocking plan on a rehearsal stage | Current cast | [Prompt](assets/personnel-director-female.prompt.txt) |
| [manager-female](assets/personnel-manager-female.png) | Manager with ledger in production office | Current cast | [Prompt](assets/personnel-manager-female.prompt.txt) |
| [composer-female](assets/personnel-composer-female.png) | Composer with piano and acoustic curtains | Current cast | [Prompt](assets/personnel-composer-female.prompt.txt) |

## Current catalog assignments

These fixed demo assignments are independent of current calendar age and keep the same face in the employee bank, preparation slots and side deck. Each current catalog employee now has a distinct portrait.

| Employee | Record ID | Portrait key |
| --- | --- | --- |
| Grace Holloway | `w_01` | `grace` |
| Leon Mercer | `w_02` | `writerMale` |
| Marta Ilyin | `w_03` | `martaIlyin` |
| Clara Reed | `w_market_01` | `claraReed` |
| Peter Vane | `w_market_02` | `peterVane` |
| Ada Morley | `w_market_03` | `adaMorley` |
| Evelyn Hart | `m_script_1` | `managerFemale` |
| Caleb Price | `m_preprod_1` | `maleTwo` |
| Ruth Calder | `m_prod_1` | `femaleThree` |
| Julian Frost | `m_post_1` | `julianFrost` |
| Dora Nash | `m_release_1` | `doraNash` |
| Warren Pike | `m_pavilion_1` | `maleThree` |
| Selma Brooks | `m_market_1` | `selmaBrooks` |
| Nolan Reid | `m_market_2` | `nolanReid` |
| Irene Vale | `m_market_3` | `ireneVale` |
| Lena Voss | `cp_01` | `composerFemale` |
| Nina Cole | `ed_01` | `ninaCole` |
| Ralph Avery | `cp_02` | `composerMale` |
| Mira Lane | `cp_03` | `miraLane` |
| Owen Black | `ed_02` | `owenBlack` |
| Nora Hale | `pr_01` | `noraHale` |
| Victor Sloan | `pr_02` | `victorSloan` |
| Clara Voss | `pr_03` | `claraVoss` |
| Leon Graves | `pr_04` | `leonGraves` |
| Esther Wynn | `pr_05` | `estherWynn` |
| Hugh Mercer | `pr_06` | `hughMercer` |
| Iris Blake | `dr_01` | `directorFemale` |
| Adam Croft | `dr_02` | `directorMale` |
| Selma Rhodes | `dr_03` | `selmaRhodes` |
| Colin Price | `dr_04` | `colinPrice` |
| Mara Quinn | `dp_01` | `cameraFemale` |
| Theo Kent | `dp_02` | `maleOne` |
| Nina Carver | `dp_03` | `ninaCarver` |
| Bruno Hart | `dp_04` | `brunoHart` |
| Felix Rowan | `dp_05` | `youngMale` |
| Helen Ward | `a_01` | `femaleTwo` |
| Garry Nox | `a_02` | `actorMale` |
| Mila Ford | `a_03` | `youngFemale` |
| Ewan Fletch | `a_04` | `ewanFletch` |

## Individual portraits (2026-09-12)

Two shared Grace assignments now have distinct fictional identities, generated with built-in Codex imagegen as 1024 × 1536 PNGs. Grace retains her original image. These dedicated illustrations are excluded from the fallback pool so existing editor-created employees keep their stable faces.

| Employee | Context | Asset | Exact prompt |
| --- | --- | --- | --- |
| Clara Reed | Red-haired screenwriter at a typewriter and manuscript desk | [Portrait](assets/personnel-clara-reed.png) | [Prompt](assets/personnel-clara-reed.prompt.txt) |
| Clara Voss | Producer with production schedule, budget ledger and contracts | [Portrait](assets/personnel-clara-voss.png) | [Prompt](assets/personnel-clara-voss.prompt.txt) |

Assignments apply consistently to Collection, staff cards, hiring and details, including existing campaigns. The remaining shared assignments were replaced in the complete-catalog update below.

## Complete unique catalog (2026-09-12)

The user superseded the repeating demo cast: every one of the 38 bundled employees must have an individual portrait. An assignment audit found 18 used images, so 20 new images were needed (the three unassigned age-study references did not contribute to catalog coverage). One existing assignment per image is retained, favoring occupational context. All new images were generated using built-in Codex imagegen as 1024 × 1536 PNGs, with distinct fictional faces, initial age and role-specific workplace props. Existing editor-created fallback identities retain their original pool and ordering.

The shared portrait resolver applies the new assignments to existing and new campaigns, Collection, hiring, staff cards, details and awards. No gameplay records or save migration are changed. The uniqueness test prevents duplicate assignments across the bundled catalog. Original images and exact prompts are retained below and in the [batch manifest](assets/individual-portrait-batch.json).

| Employee | Occupation | Portrait | Exact prompt |
| --- | --- | --- | --- |
| Marta Ilyin | screenwriter | [Image](assets/personnel-marta-ilyin.png) | [Prompt](assets/personnel-marta-ilyin.prompt.txt) |
| Ada Morley | screenwriter | [Image](assets/personnel-ada-morley.png) | [Prompt](assets/personnel-ada-morley.prompt.txt) |
| Julian Frost | department manager | [Image](assets/personnel-julian-frost.png) | [Prompt](assets/personnel-julian-frost.prompt.txt) |
| Dora Nash | department manager | [Image](assets/personnel-dora-nash.png) | [Prompt](assets/personnel-dora-nash.prompt.txt) |
| Selma Brooks | department manager | [Image](assets/personnel-selma-brooks.png) | [Prompt](assets/personnel-selma-brooks.prompt.txt) |
| Nolan Reid | department manager | [Image](assets/personnel-nolan-reid.png) | [Prompt](assets/personnel-nolan-reid.prompt.txt) |
| Irene Vale | department manager | [Image](assets/personnel-irene-vale.png) | [Prompt](assets/personnel-irene-vale.prompt.txt) |
| Nina Cole | film editor | [Image](assets/personnel-nina-cole.png) | [Prompt](assets/personnel-nina-cole.prompt.txt) |
| Mira Lane | composer | [Image](assets/personnel-mira-lane.png) | [Prompt](assets/personnel-mira-lane.prompt.txt) |
| Owen Black | film editor | [Image](assets/personnel-owen-black.png) | [Prompt](assets/personnel-owen-black.prompt.txt) |
| Nora Hale | film producer | [Image](assets/personnel-nora-hale.png) | [Prompt](assets/personnel-nora-hale.prompt.txt) |
| Victor Sloan | film producer | [Image](assets/personnel-victor-sloan.png) | [Prompt](assets/personnel-victor-sloan.prompt.txt) |
| Leon Graves | film producer | [Image](assets/personnel-leon-graves.png) | [Prompt](assets/personnel-leon-graves.prompt.txt) |
| Esther Wynn | film producer | [Image](assets/personnel-esther-wynn.png) | [Prompt](assets/personnel-esther-wynn.prompt.txt) |
| Hugh Mercer | film producer | [Image](assets/personnel-hugh-mercer.png) | [Prompt](assets/personnel-hugh-mercer.prompt.txt) |
| Selma Rhodes | film director | [Image](assets/personnel-selma-rhodes.png) | [Prompt](assets/personnel-selma-rhodes.prompt.txt) |
| Colin Price | film director | [Image](assets/personnel-colin-price.png) | [Prompt](assets/personnel-colin-price.prompt.txt) |
| Nina Carver | cinematographer | [Image](assets/personnel-nina-carver.png) | [Prompt](assets/personnel-nina-carver.prompt.txt) |
| Bruno Hart | cinematographer | [Image](assets/personnel-bruno-hart.png) | [Prompt](assets/personnel-bruno-hart.prompt.txt) |
| Ewan Fletch | actor | [Image](assets/personnel-ewan-fletch.png) | [Prompt](assets/personnel-ewan-fletch.prompt.txt) |

## Peter Vane and Felix Rowan (2026-09-13)

Peter now has a dedicated [screenwriter portrait](assets/personnel-peter-vane.png), generated with built-in Codex imagegen using the original young-male illustration as a style reference. His manuscript, fountain pen, typewriter and writing-office backdrop replace the camera equipment. The [exact prompt](assets/personnel-peter-vane.prompt.txt) is retained. His existing ID, stats and employment are unchanged.

The original [camera portrait](assets/personnel-young-male.png) is reused without alteration for Felix Rowan (`dp_05`), a new cinematographer. All 39 bundled personnel retain unique image assignments across Collection, hiring, staff cards and inspectors. Existing editor-created fallback mappings are unchanged.
