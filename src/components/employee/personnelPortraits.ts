import peterVane from '../../../docs/design/assets/personnel-peter-vane.png';
import martaIlyin from '../../../docs/design/assets/personnel-marta-ilyin.png';
import adaMorley from '../../../docs/design/assets/personnel-ada-morley.png';
import julianFrost from '../../../docs/design/assets/personnel-julian-frost.png';
import doraNash from '../../../docs/design/assets/personnel-dora-nash.png';
import selmaBrooks from '../../../docs/design/assets/personnel-selma-brooks.png';
import nolanReid from '../../../docs/design/assets/personnel-nolan-reid.png';
import ireneVale from '../../../docs/design/assets/personnel-irene-vale.png';
import ninaCole from '../../../docs/design/assets/personnel-nina-cole.png';
import miraLane from '../../../docs/design/assets/personnel-mira-lane.png';
import owenBlack from '../../../docs/design/assets/personnel-owen-black.png';
import noraHale from '../../../docs/design/assets/personnel-nora-hale.png';
import victorSloan from '../../../docs/design/assets/personnel-victor-sloan.png';
import leonGraves from '../../../docs/design/assets/personnel-leon-graves.png';
import estherWynn from '../../../docs/design/assets/personnel-esther-wynn.png';
import hughMercer from '../../../docs/design/assets/personnel-hugh-mercer.png';
import selmaRhodes from '../../../docs/design/assets/personnel-selma-rhodes.png';
import colinPrice from '../../../docs/design/assets/personnel-colin-price.png';
import ninaCarver from '../../../docs/design/assets/personnel-nina-carver.png';
import brunoHart from '../../../docs/design/assets/personnel-bruno-hart.png';
import ewanFletch from '../../../docs/design/assets/personnel-ewan-fletch.png';
import grace from '../../../docs/design/assets/grace-holloway.png';
import claraReed from '../../../docs/design/assets/personnel-clara-reed.png';
import claraVoss from '../../../docs/design/assets/personnel-clara-voss.png';
import maleOne from '../../../docs/design/assets/personnel-male-01.png';
import maleTwo from '../../../docs/design/assets/personnel-male-02.png';
import maleThree from '../../../docs/design/assets/personnel-male-03.png';
import femaleTwo from '../../../docs/design/assets/personnel-female-02.png';
import femaleThree from '../../../docs/design/assets/personnel-female-03.png';
import youngMale from '../../../docs/design/assets/personnel-young-male.png';
import youngFemale from '../../../docs/design/assets/personnel-young-female.png';
import writerMale from '../../../docs/design/assets/personnel-writer-male.png';
import actorMale from '../../../docs/design/assets/personnel-actor-male.png';
import directorMale from '../../../docs/design/assets/personnel-director-male.png';
import composerMale from '../../../docs/design/assets/personnel-composer-male.png';
import cameraFemale from '../../../docs/design/assets/personnel-camera-female.png';
import directorFemale from '../../../docs/design/assets/personnel-director-female.png';
import managerFemale from '../../../docs/design/assets/personnel-manager-female.png';
import composerFemale from '../../../docs/design/assets/personnel-composer-female.png';
import type { PersonGender } from '@/domain/uiTypes';

// Curated for the current cast's initial appearance, age and occupation. Birthdays must not recast a person.
const artwork = {
  peterVane: { src: peterVane, gender: 'male' },
  martaIlyin: { src: martaIlyin, gender: 'female' },
  adaMorley: { src: adaMorley, gender: 'female' },
  julianFrost: { src: julianFrost, gender: 'male' },
  doraNash: { src: doraNash, gender: 'female' },
  selmaBrooks: { src: selmaBrooks, gender: 'female' },
  nolanReid: { src: nolanReid, gender: 'male' },
  ireneVale: { src: ireneVale, gender: 'female' },
  ninaCole: { src: ninaCole, gender: 'female' },
  miraLane: { src: miraLane, gender: 'female' },
  owenBlack: { src: owenBlack, gender: 'male' },
  noraHale: { src: noraHale, gender: 'female' },
  victorSloan: { src: victorSloan, gender: 'male' },
  leonGraves: { src: leonGraves, gender: 'male' },
  estherWynn: { src: estherWynn, gender: 'female' },
  hughMercer: { src: hughMercer, gender: 'male' },
  selmaRhodes: { src: selmaRhodes, gender: 'female' },
  colinPrice: { src: colinPrice, gender: 'male' },
  ninaCarver: { src: ninaCarver, gender: 'female' },
  brunoHart: { src: brunoHart, gender: 'male' },
  ewanFletch: { src: ewanFletch, gender: 'male' },
  grace: { src: grace, gender: 'female' },
  claraReed: { src: claraReed, gender: 'female' },
  claraVoss: { src: claraVoss, gender: 'female' },
  maleOne: { src: maleOne, gender: 'male' },
  maleTwo: { src: maleTwo, gender: 'male' },
  maleThree: { src: maleThree, gender: 'male' },
  femaleTwo: { src: femaleTwo, gender: 'female' },
  femaleThree: { src: femaleThree, gender: 'female' },
  youngMale: { src: youngMale, gender: 'male' },
  youngFemale: { src: youngFemale, gender: 'female' },
  writerMale: { src: writerMale, gender: 'male' },
  actorMale: { src: actorMale, gender: 'male' },
  directorMale: { src: directorMale, gender: 'male' },
  composerMale: { src: composerMale, gender: 'male' },
  cameraFemale: { src: cameraFemale, gender: 'female' },
  directorFemale: { src: directorFemale, gender: 'female' },
  managerFemale: { src: managerFemale, gender: 'female' },
  composerFemale: { src: composerFemale, gender: 'female' }
} as const;

export const employeeDemoArtwork: Readonly<Record<string, keyof typeof artwork>> = {
  w_01: 'grace', w_02: 'writerMale', w_03: 'martaIlyin',
  w_market_01: 'claraReed', w_market_02: 'peterVane', w_market_03: 'adaMorley',
  m_script_1: 'managerFemale', m_preprod_1: 'maleTwo', m_prod_1: 'femaleThree',
  m_post_1: 'julianFrost', m_release_1: 'doraNash', m_pavilion_1: 'maleThree',
  m_market_1: 'selmaBrooks', m_market_2: 'nolanReid', m_market_3: 'ireneVale',
  cp_01: 'composerFemale', ed_01: 'ninaCole', cp_02: 'composerMale',
  cp_03: 'miraLane', ed_02: 'owenBlack',
  pr_01: 'noraHale', pr_02: 'victorSloan', pr_03: 'claraVoss',
  pr_04: 'leonGraves', pr_05: 'estherWynn', pr_06: 'hughMercer',
  dr_01: 'directorFemale', dr_02: 'directorMale', dr_03: 'selmaRhodes', dr_04: 'colinPrice',
  dp_01: 'cameraFemale', dp_02: 'maleOne', dp_03: 'ninaCarver', dp_04: 'brunoHart',
  dp_05: 'youngMale',
  a_01: 'femaleTwo', a_02: 'actorMale', a_03: 'youngFemale', a_04: 'ewanFletch'
};

export function demoPersonnelPortrait(person: { id: string; gender: PersonGender }) {
  const selected = artwork[employeeDemoArtwork[person.id]];
  if (selected?.gender === person.gender) return selected.src;
  // New editor records get a stable demo face until individual artwork authoring is implemented.
  // Preserve the original fallback order as the authored catalog expands.
  const candidates = [artwork.grace, artwork.maleOne, artwork.maleTwo, artwork.maleThree,
    artwork.femaleTwo, artwork.femaleThree, artwork.youngMale, artwork.youngFemale,
    artwork.writerMale, artwork.actorMale, artwork.directorMale, artwork.composerMale,
    artwork.cameraFemale, artwork.directorFemale, artwork.managerFemale, artwork.composerFemale]
    .filter(portrait => portrait.gender === person.gender);
  const hash = Array.from(person.id).reduce((value, char) => Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return candidates[((hash ^ (hash >>> 16)) >>> 0) % candidates.length].src;
}
