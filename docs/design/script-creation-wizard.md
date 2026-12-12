# Screenplay creation wizard

Use the existing paper, ink, petrol and brass studio palette. The full-width wizard sits below the global HUD without nested rounded card frames. The compact title and step strip stay visible directly below the measured global HUD. The full-window-width footer is flush with the viewport bottom. Between them, the workspace and writer hand scroll independently; page scrolling is suspended only while this wizard is mounted. Step navigation resets inner scroll positions and focuses the new heading. The header closes back to the department and restores normal page scrolling. No second full-screen overlay or hidden studio navigation is introduced.

1. **The story & its writer:** title and suggestion, genre, tag-derived rating, a 2:3 author slot and a right-hand deck of available writers. Click or drag to select, clear to return the card, View card for the shared inspector. A selected writer is the author who will begin work, not merely an input to autogeneration.
2. **Compose the story:** existing story-core and modifier controls, optional cards across three acts, and Auto-select tags based on the chosen writer. The right side keeps the title, genre, rating and author visible.
3. **Review the forecast:** duration, one-time commission cost, writer-adjusted estimates, cast/scene requirements and prototype narrative diagnostics. Base story diagnostics are explicitly distinguished from the author-adjusted forecasts. Start writing commits once through the canonical store operation.

Steps preserve local input on back/forward navigation; cancellation does not create or charge a screenplay. Availability is rechecked on card selection, generation and submission. All existing manual tag controls remain. Persistent draft support for this form and forecast simplification are future work; the saved experimental /workshop remains separately available.

References: [details and writer](script-wizard-basics-runtime.png), [story composition](script-wizard-story-runtime.png), [forecast](script-wizard-forecast-runtime.png).

Pinned layout references: [details and writer](script-wizard-pinned-basics.png), [composition at a short desktop height](script-wizard-pinned-story.png).
