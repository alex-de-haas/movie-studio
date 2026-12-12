# Collectible card hover particles

This is an optional HTML study, not a change to runtime personnel cards. It explores the user's proposed exception to the approved frame-only presentation: at rest the existing card remains unchanged; hover or keyboard focus adds short-lived particles around its edge.

Open `collectible-card-study.html?art=full&particles=on`. Use **Hover particles** to compare against the existing treatment; `particles=off` keeps the experiment disabled on reload. Full artwork, Printed frame, assignment, grade selection and the inspection reverse remain available.

Common uses a small amount of silver-gray dust, Rare uses blue motes, Epic violet sparks and Legendary gold flecks. Particle counts increase from 14 to 22, 30 and 38. These visual counts do not change any gameplay property or imply collection odds. The same isolated canvas draws all effects, leaving card text and artwork open; it is pointer-transparent, bounded to the viewport and capped at device pixel ratio 2. Tiny local sparkle softness does not introduce a whole-card halo.

Animation starts only for an active card, fades out on leave, stops when hidden or unfocused, and respects the system's reduced-motion preference. Resizing and view/grade rerenders refresh the target. A separate toggle is disabled with an explanation while reduced motion is requested. The study exposes read-only telemetry and time advancement for repeatable browser checks.

The prototype sources are [particle drawing and interaction](card-hover-particles.js), [controls and overlay styling](card-hover-particles.css), and the original [personnel study](collectible-card-study.html). Original art and runtime card styling remain unchanged. This is a proposal for review, not approval to port the effect to the game.

Reference: [legendary hover](card-hover-particles-legendary.png).
