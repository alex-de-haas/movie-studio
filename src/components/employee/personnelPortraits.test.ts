import { describe, expect, it } from 'vitest';
import { demoPersonnelPortrait, employeeDemoArtwork } from './personnelPortraits';
import { cloneEmployeeMarketResource } from '../../domain/employeeMarket';

describe('fixed personnel demonstration portraits', () => {
  it('gives every current catalog employee a unique portrait', () => {
    const people = cloneEmployeeMarketResource();
    expect(Object.keys(employeeDemoArtwork).sort()).toEqual(people.map(person => person.id).sort());
    const portraits = people.map(demoPersonnelPortrait);
    expect(new Set(portraits).size).toBe(people.length);
  });
  it('retains each identity when a birthday, rename or profession change alters its card data', () => {
    for (const person of cloneEmployeeMarketResource()) {
      const face = demoPersonnelPortrait(person);
      const changed = { ...person, birthDate: '1850-01-01', name: 'Renamed person', age: 70, role: 'New profession' };
      expect(demoPersonnelPortrait(changed)).toBe(face);
    }
  });
  it('uses the same stable fallback for a newly created employee after reload', () => {
    const person = { id: 'editor-created-person', gender: 'female' as const };
    expect(demoPersonnelPortrait(JSON.parse(JSON.stringify(person)))).toBe(demoPersonnelPortrait(person));
    expect(demoPersonnelPortrait({ ...person, gender: 'male' })).not.toBe(demoPersonnelPortrait(person));
  });
  it('keeps the existing Grace identity and assigns occupational art to the primary role examples', () => {
    expect(demoPersonnelPortrait({ id: 'w_01', gender: 'female' })).toContain('grace-holloway');
    expect(demoPersonnelPortrait({ id: 'w_02', gender: 'male' })).toContain('writer-male');
    expect(demoPersonnelPortrait({ id: 'w_market_02', gender: 'male' })).toContain('personnel-peter-vane');
    expect(demoPersonnelPortrait({ id: 'dp_05', gender: 'male' })).toContain('personnel-young-male');
    expect(demoPersonnelPortrait({ id: 'dp_01', gender: 'female' })).toContain('camera-female');
    expect(demoPersonnelPortrait({ id: 'a_02', gender: 'male' })).toContain('actor-male');
  });
});
