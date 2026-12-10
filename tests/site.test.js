import { describe, expect, it } from 'vitest';
import { siteTitle } from '../src/site.js';

describe('siteTitle', () => {
  it('names the study guide', () => {
    expect(siteTitle()).toBe('CPTR-495 Study Guide');
  });
});
