import { describe, expect, it } from 'vitest';
import { homepageFixtures } from '../dev/homepage-fixtures';
import { articleAlternatives } from './related';

describe('related/editorial detail selection', () => {
  it('excludes the current article, deduplicates canonical identities and prefers category then publisher', () => {
    const current = { ...homepageFixtures[0]!, category: 'nasional' as const };
    const sameTopic = { ...homepageFixtures[1]!, category: 'nasional' as const };
    const samePublisher = { ...homepageFixtures[2]!, category: 'teknologi' as const };
    const other = { ...homepageFixtures[3]!, publisher: 'cnbc' as const, category: null };
    const duplicateCurrent = { ...current, sourceUrl: current.sourceUrl + '&utm_source=test' };
    const result = articleAlternatives(current, [
      [current, duplicateCurrent, other, samePublisher],
      [sameTopic, { ...sameTopic, category: null }],
    ]);
    expect(result.related.map((a) => a.id)).toEqual([sameTopic.id, samePublisher.id, other.id]);
    expect(result.editorial).toHaveLength(3);
    expect(result.editorial.every((a) => a.id !== current.id)).toBe(true);
  });
  it('handles empty/small collections and does not infer a topic from a latest record', () => {
    const current = { ...homepageFixtures[0]!, category: null };
    expect(articleAlternatives(current, [[current]]).related).toEqual([]);
    expect(articleAlternatives(current, [[homepageFixtures[1]!]]).related).toHaveLength(1);
  });
});
