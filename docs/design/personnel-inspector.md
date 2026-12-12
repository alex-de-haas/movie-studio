# Shared personnel inspector

Use the established paper (#f5f6ee), ink (#243d52), petrol (#355b58), slate (#8caaa3) and brass (#c9ad6c) palette. A 290 px full-art card anchors the left side of an 880 px desktop dialog. Georgia headings accompany compact Avenir profile text on the right. Traits and project associations remain readable beside the portrait; actions follow the factual details.

The shared provider sits inside the campaign boundary. Callers pass a stable employee ID, with an optional editor callback in the employee bank. The dialog resolves the current canonical employee record, ownership, department and project associations. Existing store operations remain authoritative for dismissal, including clearing assignments and stopping departments. Biography generation and unsupported actor/director dismissal are outside this UI revision.

Every assignment/hire card keeps its original primary operation. A sibling View card button opens details without selecting, assigning, hiring or propagating the click to a surrounding project card. Roster/bank cards and the manager portrait open directly. The writing deck also opens directly outside slot-selection mode; a completed drag does not open the inspector. No interactive buttons are nested inside assignment buttons.

Escape closes the inspector and restores focus to its opener, including when opened over an existing picker. A campaign switch unmounts the provider so a selection from one campaign cannot operate on another campaign's personnel. Inspector data is transient and is never added to saved state.

Reference: [shared employee details](personnel-inspector-runtime.png).

The bank now uses direct pencil/trash actions instead of an ellipsis menu. Trait names omit the stored tier label; detailed effect text remains available. See [bank actions](../ui-design.md#employee-bank-card-actions-2026-09-10).
