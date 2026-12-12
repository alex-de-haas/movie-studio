import { Building2, Feather, Film, Trees, Users } from 'lucide-react';
import { cardRarityPresentation } from '@/domain/cardRarity';
import { getCastRolesForTag, getScriptTagInfo, getScriptTagSceneLocationRequirement, getTagWriteComplexity, type ScriptTagInfo } from '@/domain/scriptTags';
import detectiveArt from '../../../docs/design/assets/story-detective.png';
import cityArt from '../../../docs/design/assets/workshop-rainy-city.png';
import conflictArt from '../../../docs/design/assets/story-blackmail.png';
import finaleArt from '../../../docs/design/assets/story-ambiguous_verdict.png';
import disgracedArt from '../../../docs/design/assets/story-disgraced.png';
import friendArt from '../../../docs/design/assets/workshop-loyal-friend.png';
import betrayalArt from '../../../docs/design/assets/workshop-double-cross.png';
import './story-card.css';

const artwork: Record<string, string> = { detective: detectiveArt, rainy_city: cityArt, blackmail: conflictArt, ambiguous_verdict: finaleArt, disgraced_modifier: disgracedArt, loyal_friend: friendArt, double_cross: betrayalArt };
const kinds = {
  PROTAGONIST: { label: 'Protagonist', symbol: '◉', color: '#365b7d', art: detectiveArt },
  ANTAGONIST: { label: 'Antagonist', symbol: '◈', color: '#88634e', art: betrayalArt },
  SETTING: { label: 'Setting', symbol: '▧', color: '#517c70', art: cityArt },
  CONFLICT: { label: 'Conflict', symbol: '⌁', color: '#a64e56', art: conflictArt },
  FINALE: { label: 'Finale', symbol: '▱', color: '#387d85', art: finaleArt },
  THEME: { label: 'Theme', symbol: '✦', color: '#857143', art: friendArt },
  MODIFIER: { label: 'Modifier', symbol: '◇', color: '#736080', art: disgracedArt },
};
export const storyCardKind = (info: ScriptTagInfo) => info.modifierOps?.length ? 'MODIFIER' : info.tagType;
export const storyCardKindLabel = (info: ScriptTagInfo) => kinds[storyCardKind(info)].label;
export const storyLocationLabels = { none: 'No scene attached', pavilion: 'Sound stage', outdoor: 'On location', both: 'Stage or location' };

export function StoryCard({ id, onClick, label, illustratedFallback: _illustratedFallback, iconMetrics = false }: { id: string; onClick?: () => void; label?: string; illustratedFallback?: boolean; iconMetrics?: boolean }) {
  const info = getScriptTagInfo(id);
  const kind = kinds[storyCardKind(info)];
  const rarity = info.rarity ?? 'common';
  const complexity = getTagWriteComplexity(info);
  const location = getScriptTagSceneLocationRequirement(id);
  const content = <>
    <img className="story-card-art" src={artwork[id] || kind.art} alt="" draggable={false} loading="lazy" />
    <span className="story-card-heading"><span className="story-card-symbol" aria-hidden="true">{kind.symbol}</span><span>{label || kind.label}</span><small>Story</small></span>
    <span className="story-card-caption">
      <strong className="story-card-name">{info.label}</strong>
      {!iconMetrics && <span className="story-card-summary">{info.description}</span>}
      {iconMetrics ? <span className="story-card-icon-metrics">
        <span title={`Writing complexity: ${complexity}`}><Feather size={14} aria-hidden="true"/><span className="sr-only">Writing complexity: </span>{complexity}</span>
        <span title={`Required actors: ${Object.values(getCastRolesForTag(info)).reduce((sum, count) => sum + (count ?? 0), 0)}`}><Users size={14} aria-hidden="true"/><span className="sr-only">Required actors: </span>{Object.values(getCastRolesForTag(info)).reduce((sum, count) => sum + (count ?? 0), 0)}</span>
        <span title={storyLocationLabels[location]}><span className="sr-only">{storyLocationLabels[location]}</span>{location === 'none' ? <Film size={14} aria-hidden="true"/> : <>{(location === 'pavilion' || location === 'both') && <Building2 size={14} aria-hidden="true"/>}{(location === 'outdoor' || location === 'both') && <Trees size={14} aria-hidden="true"/>}</>}</span>
        {info.minAgeRating && <span title="Minimum age rating"><span className="sr-only">Minimum age rating: </span>{info.minAgeRating}</span>}
      </span> : <>
      <span className="story-card-metrics"><span>Complexity <span className="story-card-pips" aria-hidden="true">{[1, 2, 3].map(n => <i key={n} className={n <= complexity ? 'is-filled' : ''} />)}</span></span><b>{complexity}</b></span>
      <span className="story-card-footer"><span>{storyLocationLabels[location]}</span>{info.minAgeRating && <b>{info.minAgeRating}</b>}</span>
      </>}
    </span>
  </>;
  const props = { className: 'cs-story-card story-art-card', 'data-story-id': id, 'data-story-kind': storyCardKind(info), 'data-rarity': rarity, title: `${cardRarityPresentation[rarity].label} card`, style: { borderColor: cardRarityPresentation[rarity].color } };
  return onClick ? <button {...props} type="button" aria-label={`Story card: ${info.label}`} onClick={onClick}>{content}</button> : <article {...props}>{content}</article>;
}
