# Shared design-study navigation

Date: 2026-09-09. Status: implemented for all seven standalone HTML studies.

The user requested consistent navigation between every prepared demo while preserving each study's artwork, layout and interactions. Every page now uses the same [navigation component](study-navigation.js), with the same labels, order, height and current-page indication.

## Presentation

The shared top strip identifies MovieStudio and the local design-study context. A second row links Production bureau, Personnel cards, Story cards, Writing room, Studio board, Facility cards and Studio grounds. Ink `#243d52`, paper `#f9faf6`, muted text `#536975`, divider `#bdcbc7` and teal `#387d85` match the existing bureau/card direction. Avenir-family text and a small Georgia monogram keep the navigation quieter than the illustrations. Left alignment and a 95px total height stay consistent at desktop widths of 1200, 1440 and 1920px. Mobile remains out of scope.

The current page uses a tinted tab, heavier text, a teal underline and `aria-current="page"`. Links support normal browser navigation and keyboard focus. All seven destinations remain visible rather than hidden in a menu. Original within-study controls remain local: personnel collection/assignment/inspection, artwork comparisons, building filters, simulation actions and bureau inspection.

The component uses an open Shadow DOM to isolate it from the different studies' global header, navigation and typography rules. Pages load the same adjacent classic script, without a bundler or dependency install. Include this script when copying a demo. The existing module-based studies still require an HTTP server.

The Full artwork / Printed frame selection travels through menu-link query parameters, including when visiting an intermediate study without that switch. Changing treatment updates menu destinations immediately. This does not add persistent demo sessions: page navigation/reload still follows each study's existing reset behavior. Original illustrations, prompts, legacy screenshots and drawing implementations remain intact.

## Verification and retained comparisons

The original six-page delivery checked all 36 source/destination routes, current-page labels, consistent order/height, keyboard navigation, desktop overflow, treatment propagation, personnel reverse, story placement/removal and bureau selection. Existing browser checks passed for the screenplay workshop, facility cards and studio grounds. Inspected screenshots of all six pages. `npm test` passed 51 tests; `npm run build` passed with the existing Browserslist, Tailwind ambiguity and bundle-size warnings.

New review images: [personnel](shared-navigation-personnel.png), [facilities](shared-navigation-facilities.png), [map](shared-navigation-map.png). Earlier screenshots remain historical references to their original navigation.

The studio-board extension adds a seventh destination through the same component. Its separate verification covers the new board and the expanded shared menu.
