import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { slugifySalonName } from '../src/lib/validation.ts';

describe('Website Validation & Public API Invariants', () => {
  it('slugifies business names cleanly for public booking URLs', () => {
    assert.equal(slugifySalonName('  Himalayan Wellness & Spa! '), 'himalayan-wellness-spa');
    assert.equal(slugifySalonName('---Sajha   Book---'), 'sajha-book');
  });

  it('uses /api/public/businesses endpoints in publicApi.ts', () => {
    const src = fs.readFileSync('src/lib/publicApi.ts', 'utf8');
    assert.match(src, /\/api\/public\/businesses\//);
    assert.doesNotMatch(src, /\/api\/public\/salons\//);
    assert.doesNotMatch(src, /\bleaves\s*:/);
  });

  it('excludes removed checked_in and in_progress appointment statuses from types.ts', () => {
    const src = fs.readFileSync('src/lib/types.ts', 'utf8');
    assert.doesNotMatch(src, /checked_in/);
    assert.doesNotMatch(src, /in_progress/);
  });
});
