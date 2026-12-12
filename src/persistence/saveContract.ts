// Increment when the client and server disagree about saved fields or their meaning.
export const SAVE_CONTRACT = 5;

export function assertSaveContract(actual: unknown) {
  if (actual !== SAVE_CONTRACT) {
    throw new Error('The interface and save server are different versions. Restart Movie Studio in Hosty, then reload this page before continuing.');
  }
}

/** Compatibility failures can be retried after a server update; revision conflicts cannot. */
export function saveFailureStatus(error: { status?: number; code?: string }): 'error' | 'conflict' {
  return error.status === 409 && !['SAVE_SCHEMA_MISMATCH', 'SAVE_CONTRACT_MISMATCH'].includes(error.code ?? '') ? 'conflict' : 'error';
}
