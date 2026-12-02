import { describe, expect, it } from 'vitest';
import { categories, categoryMeta, difficulties } from './catalog';

describe('SkillForge category catalogue', () => {
  it('exposes exactly eight distinct categories and all three tiers', () => {
    expect(categories).toHaveLength(8);
    expect(new Set(categories).size).toBe(8);
    expect(difficulties).toEqual(['Easy', 'Moderate', 'Difficult']);
    expect(Object.keys(categoryMeta)).toHaveLength(8);
  });
});
