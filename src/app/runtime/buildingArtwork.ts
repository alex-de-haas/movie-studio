import writing from '../../../docs/design/assets/building-writing.png';
import preproduction from '../../../docs/design/assets/building-preproduction.png';
import production from '../../../docs/design/assets/building-production.png';
import postproduction from '../../../docs/design/assets/building-postproduction.png';
import distribution from '../../../docs/design/assets/building-distribution.png';
import stage from '../../../docs/design/assets/building-stage.png';
import props from '../../../docs/design/assets/building-workshop.png';
import research from '../../../docs/design/assets/building-lab.png';
import recording from '../../../docs/design/assets/building-recording.png';
import music from '../../../docs/design/assets/building-music.png';
import wellbeing from '../../../docs/design/assets/building-wellbeing.png';

// Artwork belongs to the building type; multiple instances share their type's illustration.
export const buildingArtwork = {
  script: writing,
  preprod: preproduction,
  prod: production,
  post: postproduction,
  release: distribution,
  pavilion: stage,
  props,
  research,
  recording,
  music,
  wellbeing
} as const;
