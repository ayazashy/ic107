import { describe, expect, it } from 'vitest';
import { getCanonicalQuestionKey, getEquivalentQuestionIds } from './questionEquivalence';

describe('Question equivalence index across curriculum & past-exam banks', () => {
  it('links identical verbatim twins bidirectionally between curriculum and bank questions', () => {
    const fromCurr = getEquivalentQuestionIds('ch1-q08');
    expect(fromCurr).toContain('bank-1446t1-01');

    const fromBank = getEquivalentQuestionIds('bank-1446t1-01');
    expect(fromBank).toContain('ch1-q08');
    expect(getCanonicalQuestionKey('ch1-q08')).toBe(getCanonicalQuestionKey('bank-1446t1-01'));
  });

  it('does not link distinct questions that merely share the same topic/chapter link', () => {
    // bank-1446t1-07 tests moral harm while bank-1446t1-30 tests physical harm
    const fromMoral = getEquivalentQuestionIds('bank-1446t1-07');
    expect(fromMoral).not.toContain('bank-1446t1-30');
  });
});
