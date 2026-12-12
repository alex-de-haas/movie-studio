import { expect, test } from 'vitest';
import { completionExperienceFrame } from './completionExperience';
import type { StageCompletionStaffDelta } from '../../domain/uiTypes';

const delta: StageCompletionStaffDelta = {staffId:'writer',name:'Writer',role:'Screenwriter',gender:'female',levelBefore:8.5,levelAfter:8.5,experienceBefore:20,experienceAfter:60,experienceToNextLevel:100};
test('replays a partial award without changing level or its input', () => {
  expect(completionExperienceFrame(delta,0)).toMatchObject({level:8.5,experience:20});
  const midway = completionExperienceFrame(delta,700);
  expect(midway.experience).toBeGreaterThan(20);
  expect(midway.experience).toBeLessThan(60);
  expect(completionExperienceFrame(delta,Infinity)).toEqual({level:8.5,experience:60,done:true});
  expect(delta.experienceBefore).toBe(20);
});
test('fills the ring before a level increase and then shows residual experience', () => {
  const award = {...delta,levelAfter:8.6,experienceBefore:80,experienceAfter:20};
  expect(completionExperienceFrame(award,1000)).toMatchObject({level:8.5,experience:100});
  expect(completionExperienceFrame(award,1200)).toMatchObject({level:8.6,experience:0});
  expect(completionExperienceFrame(award,2000)).toEqual({level:8.6,experience:20,done:true});
});
test('handles multiple level crossings and the maximum-level reset', () => {
  const award = {...delta,levelBefore:9.8,levelAfter:10,experienceBefore:90,experienceAfter:0};
  expect(completionExperienceFrame(award,1900)).toMatchObject({level:9.9,experience:100});
  expect(completionExperienceFrame(award,Infinity)).toEqual({level:10,experience:0,done:true});
});

test('replays new reports using the threshold at each intermediate level', () => {
  const award = {...delta, experienceCurve:'linear' as const,levelBefore:0,levelAfter:.2,experienceBefore:0,experienceAfter:10,experienceToNextLevel:30};
  expect(completionExperienceFrame(award,1000)).toMatchObject({level:0,experience:10});
  expect(completionExperienceFrame(award,1900)).toMatchObject({level:.1,experience:20});
  expect(completionExperienceFrame(award,Infinity)).toMatchObject({level:.2,experience:10,done:true});
});
