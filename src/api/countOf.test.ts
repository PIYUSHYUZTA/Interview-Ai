import { describe, expect, it } from 'vitest';
import { countOf } from '../../frontend/src/components/countOf.js';

describe('countOf', () => {
  it('uses the singular only for one', () => {
    expect([0, 1, 2].map((count) => countOf(count, 'answer'))).toEqual(['0 answers', '1 answer', '2 answers']);
  });
});
