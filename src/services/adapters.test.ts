import { describe, expect, it } from 'vitest';
import { adaptBackup, adaptPrimary } from './adapters';

// Minimal fixtures use the two observed response schemas; never served as live news.
const sourceUrl = 'https://www.cnnindonesia.com/nasional/20261219/test';
const primaryItem = {
  title: 'Adapter fixture',
  link: sourceUrl,
  contentSnippet: 'Summary fixture',
  isoDate: '2026-12-19T12:45:08.000Z',
  image: { small: 'https://example.org/small.webp', large: 'https://example.org/large.webp' },
};
const backupItem = {
  title: 'Adapter fixture',
  link: sourceUrl,
  description: 'Summary fixture',
  pubDate: '2026-12-19T12:45:08.000Z',
  thumbnail: 'https://example.org/small.webp',
};

describe('independent provider adapters', () => {
  it('normalizes both schemas with the same durable identity', () => {
    const primary = adaptPrimary({ data: [primaryItem] }, 'cnn', 'nasional')[0];
    const backup = adaptBackup(
      { success: true, data: { posts: [backupItem] } },
      'cnn',
      'nasional',
    )[0];
    expect(primary?.id).toBe(backup?.id);
    expect(primary).toMatchObject({
      imageUrl: 'https://example.org/large.webp',
      contentAvailability: 'summary-only',
      provider: 'primary',
    });
    expect(backup).toMatchObject({ description: 'Summary fixture', provider: 'backup' });
  });
  it('preserves optional fields as null and does not invent a topic for mixed feeds', () => {
    expect(
      adaptPrimary({ data: [{ title: 'Fixture', link: sourceUrl }] }, 'cnn', 'terbaru')[0],
    ).toMatchObject({ description: null, imageUrl: null, publishedAt: null, category: null });
  });
  it('uses a small image when the large URL is unusable', () => {
    const item = {
      ...primaryItem,
      image: { small: primaryItem.image.small, large: 'javascript:void(0)' },
    };
    expect(adaptPrimary({ data: [item] }, 'cnn', 'terbaru')[0]?.imageUrl).toBe(
      primaryItem.image.small,
    );
  });
  it('deduplicates tracking variants and skips invalid entries', () => {
    const articles = adaptPrimary(
      {
        data: [
          primaryItem,
          { ...primaryItem, link: `${sourceUrl}?utm_campaign=test` },
          null,
          { title: '', link: sourceUrl },
        ],
      },
      'cnn',
      'nasional',
    );
    expect(articles).toHaveLength(1);
  });
  it('rejects schema drift, error envelopes and entirely invalid records', () => {
    expect(() => adaptPrimary({ data: {} }, 'cnn', 'terbaru')).toThrow();
    expect(() => adaptBackup({ success: false, data: null }, 'cnn', 'terbaru')).toThrow();
    expect(() => adaptPrimary({ data: [{ title: 'No source' }] }, 'cnn', 'terbaru')).toThrow();
  });
  it('accepts a genuinely empty feed', () => {
    expect(adaptPrimary({ data: [] }, 'cnn', 'terbaru')).toEqual([]);
    expect(adaptBackup({ success: true, data: { posts: [] } }, 'cnn', 'terbaru')).toEqual([]);
  });
});
