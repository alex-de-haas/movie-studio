import { expect, it } from 'vitest';
import { saveFailureStatus } from './saveContract';
it('allows retry for schema/version mismatches while protecting concurrent saves', () => {
  expect(saveFailureStatus({status:409,code:'SAVE_SCHEMA_MISMATCH'})).toBe('error');
  expect(saveFailureStatus({status:409,code:'SAVE_CONTRACT_MISMATCH'})).toBe('error');
  expect(saveFailureStatus({status:409})).toBe('conflict');
  expect(saveFailureStatus({status:503})).toBe('error');
});
