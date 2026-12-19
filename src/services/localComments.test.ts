import { describe, expect, it, vi } from 'vitest';
import { homepageFixtures } from '../dev/homepage-fixtures';
import {
  appendComment,
  commentStorageKey,
  deleteComment,
  parseComments,
  serializeComments,
} from './localComments';

const id = homepageFixtures[0]!.id;
const entry = {
  id: 'comment-1',
  text: 'Local comment',
  createdAt: '2026-12-20T00:00:00.000Z',
  replies: [],
};
const envelope = (comments: unknown, articleId = id, version = 1) =>
  JSON.stringify({ version, articleId, comments });
describe('versioned local comment data', () => {
  it('starts empty and round-trips validated data only for its article', () => {
    expect(parseComments(null, id)).toEqual([]);
    expect(parseComments(serializeComments(id, [entry]), id)).toEqual([entry]);
    expect(commentStorageKey(id)).not.toBe(commentStorageKey(homepageFixtures[1]!.id));
    expect(() => parseComments(envelope([entry]), homepageFixtures[1]!.id)).toThrow();
  });
  it.each([
    '{broken',
    'null',
    '{}',
    '[]',
    envelope([], id, 2),
    envelope('wrong'),
    envelope([{ ...entry, text: ' ' }]),
    envelope([{ ...entry, text: 'x'.repeat(51) }]),
    envelope([{ ...entry, createdAt: 'invalid' }]),
    envelope([{ ...entry, replies: [{ ...entry, id: 'nested' }] }]),
    envelope([entry, entry]),
  ])('rejects malformed or unsafe schema %s', (raw) => {
    expect(() => parseComments(raw, id)).toThrow();
  });
  it('rejects excessive stored data and invalid article identities', () => {
    expect(() => parseComments(' '.repeat(500001), id)).toThrow();
    expect(() => parseComments(null, 'invalid')).toThrow();
  });
  it('trims input, records actual submission time and never mutates existing comments', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T01:23:45Z'));
    try {
      const comments = appendComment([entry], '  New local comment  ');
      expect(comments[0]).toMatchObject({
        text: 'New local comment',
        createdAt: '2026-12-20T01:23:45.000Z',
        replies: [],
      });
      expect(comments[0]?.id).not.toBe(entry.id);
      expect(entry.replies).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });
  it('rejects empty, oversized and orphan replies and permits one reply level', () => {
    for (const text of ['', '   ', 'x'.repeat(51)]) expect(() => appendComment([], text)).toThrow();
    expect(() => appendComment([], 'reply', 'absent')).toThrow();
    const comments = appendComment([entry], 'Reply', entry.id);
    expect(comments[0]?.replies[0]?.text).toBe('Reply');
    expect(entry.replies).toHaveLength(0);
    expect(parseComments(serializeComments(id, comments), id)).toEqual(comments);
  });
  it('deletes a single reply or a parent with its replies and preserves other threads', () => {
    const comments = appendComment([entry], 'Reply', entry.id);
    const replyId = comments[0]!.replies[0]!.id;
    expect(deleteComment(comments, replyId)[0]?.replies).toHaveLength(0);
    expect(deleteComment(comments, entry.id)).toHaveLength(0);
    expect(comments[0]?.replies).toHaveLength(1);
  });
  it('keeps HTML-looking text as text without changing its content', () => {
    const comments = appendComment([], '<img src=x onerror=alert(1)>');
    expect(parseComments(serializeComments(id, comments), id)[0]?.text).toBe(
      '<img src=x onerror=alert(1)>',
    );
  });
});
