import { experienceThreshold } from '@/domain/personnelExperience';
import type { ReactNode } from 'react';
import { useStudioStore } from '@/store/useStudioStore';
import { cardRarityPresentation } from '@/domain/cardRarity';
import { demoPersonnelPortrait } from './personnelPortraits';
import type { EmployeeMarketRecord } from '@/domain/employeeMarket';
import { getEmployeeTraitDefinition, getEmployeeTraitTooltip } from '@/domain/employeeTraits';
import './personnel-art-card.css';

type CardPerson = Pick<EmployeeMarketRecord, 'id' | 'name' | 'gender' | 'level' | 'dailyCost' | 'traits' | 'rarity' | 'experience' | 'experienceToNextLevel'> & { age: number };

export function PersonnelArtCard({ person, role, compact = false, showExperience = false, activity, statusIcon }: { person: CardPerson; role: string; compact?: boolean; showExperience?: boolean; activity?: string; statusIcon?: ReactNode }) {
  const rarity = useStudioStore(state => state.employeeMarket.find(record => record.id === person.id)?.rarity) ?? person.rarity ?? 'common';
  return <span data-rarity={rarity} style={{ borderColor: cardRarityPresentation[rarity].color }} title={`${cardRarityPresentation[rarity].label} card`} className={`personnel-art-card${compact ? ' personnel-art-card--compact' : ''}`}>
    <img src={demoPersonnelPortrait(person)} alt="" draggable={false} loading="lazy" />
    {statusIcon && <span className="personnel-status-icon">{statusIcon}</span>}
    {showExperience && <PersonnelExperienceRing person={person}/>}
    <span className="personnel-caption">
      <span className="personnel-identity">
        <strong className="personnel-name">{person.name}</strong>
        <span className="personnel-age" aria-label={`${person.age} years old`} title={`${person.age} years old`}>{person.age}</span>
      </span>
      <span className="personnel-profession">{role}<span className="personnel-gender">{person.gender}</span></span>
      {activity && <span className="personnel-activity" title={activity}>{activity}</span>}
      <span className="personnel-stats"><span>Level <b>{person.level.toFixed(1)}</b></span><span><b>${Math.round(person.dailyCost).toLocaleString('en-US')}</b> / day</span></span>
      {!compact && <span className="personnel-traits">{person.traits?.map(trait => <span key={trait.id} title={getEmployeeTraitTooltip(trait)}>{getEmployeeTraitDefinition(trait.id)?.label ?? trait.id}</span>)}</span>}
    </span>
  </span>;
}

export function PersonnelExperienceRing({ person }: { person: Pick<CardPerson, 'name' | 'level' | 'experience' | 'experienceToNextLevel'> }) {
  const experience = Math.max(0, person.experience ?? 0);
  const nextLevel = Math.max(1, person.experienceToNextLevel ?? experienceThreshold(person.level));
  const progress = Math.min(1, experience / nextLevel);
  return <span className="personnel-xp-ring" title={`Experience: ${experience} / ${nextLevel} toward the next level`} role="progressbar" aria-label={`Experience toward the next level for ${person.name}`} aria-valuemin={0} aria-valuemax={nextLevel} aria-valuenow={Math.min(experience,nextLevel)}>
      <svg viewBox="0 0 32 32" aria-hidden="true"><circle className="personnel-xp-track" cx="16" cy="16" r="12"/><circle className="personnel-xp-fill" cx="16" cy="16" r="12" pathLength="100" strokeDasharray={`${progress * 100} 100`} transform="rotate(-90 16 16)"/><path className="personnel-xp-mark" d="m12 18 4-5 4 5"/></svg>
    </span>;
}
