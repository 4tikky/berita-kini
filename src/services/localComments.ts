import { decodeArticleId } from '../utils/article';

export const COMMENT_LIMIT = 50;
export const MAX_THREADS = 500;
export const MAX_REPLIES = 100;
export const MAX_COMMENT_STORAGE_LENGTH = 500_000;
export interface LocalReply {
  id: string;
  text: string;
  createdAt: string;
}
export interface LocalComment extends LocalReply {
  replies: LocalReply[];
}
export const commentStorageKey = (articleId: string) => `berita-kini:comments:v1:${articleId}`;

const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const validEntry = (value: unknown): value is LocalReply =>
  record(value) &&
  typeof value.id === 'string' &&
  /^[\w-]{1,80}$/.test(value.id) &&
  typeof value.text === 'string' &&
  value.text === value.text.trim() &&
  value.text.length > 0 &&
  value.text.length <= COMMENT_LIMIT &&
  typeof value.createdAt === 'string' &&
  Number.isFinite(Date.parse(value.createdAt));

export function parseComments(raw: string | null, articleId: string): LocalComment[] {
  if (!decodeArticleId(articleId)) throw new Error('Invalid article identity');
  if (raw === null) return [];
  if (raw.length > MAX_COMMENT_STORAGE_LENGTH) throw new Error('Stored comments too large');
  const parsed: unknown = JSON.parse(raw);
  if (
    !record(parsed) ||
    parsed.version !== 1 ||
    parsed.articleId !== articleId ||
    !Array.isArray(parsed.comments) ||
    parsed.comments.length > MAX_THREADS
  )
    throw new Error('Invalid comments schema');
  const ids = new Set<string>();
  for (const entry of parsed.comments) {
    if (
      !validEntry(entry) ||
      !record(entry) ||
      !Array.isArray(entry.replies) ||
      entry.replies.length > MAX_REPLIES
    )
      throw new Error('Invalid comment');
    for (const item of [entry, ...entry.replies]) {
      if (
        !validEntry(item) ||
        ids.has(item.id) ||
        (item !== entry && record(item) && 'replies' in item)
      )
        throw new Error('Invalid reply or duplicate identity');
      ids.add(item.id);
    }
  }
  return parsed.comments as LocalComment[];
}

export function serializeComments(articleId: string, comments: readonly LocalComment[]) {
  const raw = JSON.stringify({ version: 1, articleId, comments });
  parseComments(raw, articleId);
  return raw;
}

/** Validation always runs, including memory-only sessions. Only storage writes may degrade. */
export function saveComments(
  articleId: string,
  comments: readonly LocalComment[],
  storage: Pick<Storage, 'setItem'> | null,
) {
  const raw = serializeComments(articleId, comments);
  if (!storage) return 'memory' as const;
  try {
    storage.setItem(commentStorageKey(articleId), raw);
    return 'persistent' as const;
  } catch {
    return 'memory' as const;
  }
}

export function appendComment(
  comments: readonly LocalComment[],
  value: string,
  parentId?: string,
): LocalComment[] {
  const text = value.trim();
  if (!text || text.length > COMMENT_LIMIT)
    throw new Error('Tulis 1–50 karakter setelah spasi tepi dihapus.');
  const entry: LocalReply = { id: crypto.randomUUID(), text, createdAt: new Date().toISOString() };
  if (parentId) {
    const parent = comments.find((item) => item.id === parentId);
    if (!parent) throw new Error('Komentar induk tidak tersedia.');
    if (parent.replies.length >= MAX_REPLIES)
      throw new Error('Batas 100 balasan per komentar tercapai.');
    return comments.map((item) =>
      item.id === parentId ? { ...item, replies: [...item.replies, entry] } : item,
    );
  }
  if (comments.length >= MAX_THREADS)
    throw new Error(
      'Batas 500 komentar lokal tercapai. Hapus komentar lama untuk menambahkan yang baru.',
    );
  return [{ ...entry, replies: [] }, ...comments];
}

export function deleteComment(comments: readonly LocalComment[], id: string) {
  return comments
    .filter((item) => item.id !== id)
    .map((item) => ({ ...item, replies: item.replies.filter((reply) => reply.id !== id) }));
}
