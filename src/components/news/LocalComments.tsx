import { useId, useRef, useState } from 'react';
import {
  appendComment,
  COMMENT_LIMIT,
  commentStorageKey,
  deleteComment,
  parseComments,
  saveComments,
} from '../../services/localComments';
import type { LocalComment, LocalReply } from '../../services/localComments';
import { pagination } from '../../utils/pagination';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Fields';
import { Pagination } from '../ui/Pagination';
import { SectionHeading } from '../ui/SectionHeading';

interface CommentState {
  comments: LocalComment[];
  mode: 'persistent' | 'memory' | 'corrupt';
  message: string;
}
function readInitial(articleId: string): CommentState {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(commentStorageKey(articleId));
  } catch {
    return {
      comments: [],
      mode: 'memory',
      message: 'Penyimpanan tidak tersedia. Komentar hanya bertahan selama halaman ini terbuka.',
    };
  }
  try {
    return { comments: parseComments(raw, articleId), mode: 'persistent', message: '' };
  } catch {
    return {
      comments: [],
      mode: 'corrupt',
      message:
        'Data komentar lokal rusak atau versinya tidak didukung. Hapus data rusak sebelum menulis komentar.',
    };
  }
}

function Composer({
  reply = false,
  onSubmit,
  onCancel,
  disabled = false,
}: {
  reply?: boolean;
  onSubmit: (text: string) => boolean;
  onCancel?: () => void;
  disabled?: boolean;
}) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  return (
    <form
      className="comment-composer"
      onSubmit={(event) => {
        event.preventDefault();
        if (!value.trim() || value.trim().length > COMMENT_LIMIT) {
          setError('Tulis 1–50 karakter. Komentar kosong tidak dapat dikirim.');
          return;
        }
        if (onSubmit(value)) {
          setValue('');
          setError('');
        }
      }}
    >
      <span className="local-avatar" aria-hidden="true">
        A
      </span>
      <div className="comment-composer-fields">
        <Textarea
          label={reply ? 'Balasan Anda' : 'Komentar Anda'}
          placeholder={reply ? 'Tulis balasan…' : 'Apa yang ingin Anda sampaikan?'}
          value={value}
          maxLength={COMMENT_LIMIT}
          disabled={disabled}
          autoFocus={reply}
          onChange={(event) => {
            setValue(event.target.value);
            setError('');
          }}
          hint={`${value.length}/${COMMENT_LIMIT} karakter`}
          error={error || undefined}
        />
        <div className="comment-actions">
          <Button type="submit" disabled={disabled}>
            {reply ? 'Kirim balasan' : 'Kirim'}
          </Button>
          {onCancel && (
            <Button type="button" variant="text" onClick={onCancel}>
              Batal membalas
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}

const dateFormat = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Jakarta',
});
function CommentCopy({ comment }: { comment: LocalReply }) {
  return (
    <>
      <div className="comment-byline">
        <span>Anda · Lokal</span>
        <time dateTime={comment.createdAt}>{dateFormat.format(new Date(comment.createdAt))}</time>
      </div>
      <p className="comment-text">{comment.text}</p>
    </>
  );
}

export function LocalComments({ articleId }: { articleId: string }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [state, setState] = useState(() => readInitial(articleId));
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const replyOpener = useRef<HTMLButtonElement | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const headingId = useId();
  const bounds = pagination(state.comments.length, page, pageSize);
  const shown = state.comments.slice(bounds.start ? bounds.start - 1 : 0, bounds.end);
  const replyCount = state.comments.reduce((count, item) => count + item.replies.length, 0);
  const save = (comments: LocalComment[]) => {
    if (state.mode === 'corrupt') return false;
    let storage: Storage | null = null;
    if (state.mode === 'persistent') {
      try {
        storage = window.localStorage;
      } catch {
        /* The validated update stays session-local. */
      }
    }
    let mode: 'persistent' | 'memory';
    try {
      mode = saveComments(articleId, comments, storage);
    } catch {
      setState({
        ...state,
        message:
          'Perubahan tidak disimpan: data komentar tidak valid atau melebihi batas ukuran. Hapus komentar lama untuk mengurangi ukuran.',
      });
      return false;
    }
    setState({
      comments,
      mode,
      message:
        mode === 'persistent'
          ? 'Perubahan tersimpan di perangkat ini.'
          : 'Penyimpanan gagal atau tidak tersedia. Perubahan hanya berlaku selama halaman ini terbuka.',
    });
    return true;
  };
  const submit = (text: string, parent?: string) => {
    try {
      const saved = save(appendComment(state.comments, text, parent));
      if (saved) {
        if (parent) {
          setReplyTo(null);
          replyOpener.current?.focus();
        } else setPage(1);
      }
      return saved;
    } catch (error) {
      setState({
        ...state,
        message: error instanceof Error ? error.message : 'Komentar tidak dapat ditambahkan.',
      });
      return false;
    }
  };
  const remove = (id: string, isReply = false) => {
    if (
      !window.confirm(
        isReply ? 'Hapus balasan lokal ini?' : 'Hapus komentar lokal ini beserta semua balasannya?',
      )
    )
      return;
    save(deleteComment(state.comments, id));
    if (replyTo === id) setReplyTo(null);
    sectionRef.current?.querySelector('textarea')?.focus({ preventScroll: true });
  };
  return (
    <section ref={sectionRef} className="local-comments" aria-labelledby={headingId}>
      <SectionHeading id={headingId}>Komentar</SectionHeading>
      <p className="local-comment-disclosure">
        Komentar disimpan di perangkat ini untuk keperluan demonstrasi.
      </p>
      <p className="comment-count" role="status">
        {state.comments.length} komentar · {replyCount} balasan
      </p>
      {state.message && (
        <p
          className="comment-storage-message"
          role={state.mode === 'persistent' ? 'status' : 'alert'}
        >
          {state.message}
        </p>
      )}
      {state.mode === 'corrupt' && (
        <Button
          variant="secondary"
          onClick={() => {
            if (!window.confirm('Hapus data komentar rusak untuk artikel ini dari perangkat?'))
              return;
            try {
              window.localStorage.removeItem(commentStorageKey(articleId));
              setState({
                comments: [],
                mode: 'persistent',
                message: 'Data komentar rusak dihapus.',
              });
            } catch {
              setState({
                comments: [],
                mode: 'memory',
                message:
                  'Penyimpanan tidak tersedia. Komentar baru hanya berlaku selama halaman ini terbuka.',
              });
            }
          }}
        >
          Hapus data komentar rusak
        </Button>
      )}
      <Composer onSubmit={(text) => submit(text)} disabled={state.mode === 'corrupt'} />
      {state.comments.length ? (
        <ol className="comment-thread">
          {shown.map((comment) => (
            <li key={comment.id} className="comment-root">
              <span className="local-avatar" aria-hidden="true">
                A
              </span>
              <div className="comment-content">
                <CommentCopy comment={comment} />
                <div className="comment-actions">
                  <Button
                    variant="text"
                    aria-expanded={replyTo === comment.id}
                    onClick={(event) => {
                      replyOpener.current = event.currentTarget;
                      setReplyTo(comment.id);
                    }}
                  >
                    Balas
                  </Button>
                  <Button
                    variant="text"
                    aria-label="Hapus komentar"
                    onClick={() => remove(comment.id)}
                  >
                    Hapus
                  </Button>
                </div>
                {!!comment.replies.length && (
                  <ol className="comment-replies">
                    {comment.replies.map((reply) => (
                      <li key={reply.id}>
                        <span className="local-avatar" aria-hidden="true">
                          A
                        </span>
                        <div className="comment-content">
                          <CommentCopy comment={reply} />
                          <Button
                            variant="text"
                            aria-label="Hapus balasan"
                            onClick={() => remove(reply.id, true)}
                          >
                            Hapus
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
                {replyTo === comment.id && (
                  <Composer
                    key={comment.id}
                    reply
                    onSubmit={(text) => submit(text, comment.id)}
                    onCancel={() => {
                      setReplyTo(null);
                      replyOpener.current?.focus();
                    }}
                  />
                )}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="no-comments">Belum ada komentar di perangkat ini.</p>
      )}
      {!!state.comments.length && (
        <div className="comment-pagination">
          <label>
            Item per halaman{' '}
            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
            >
              {[5, 10, 20].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <Pagination
            total={state.comments.length}
            page={bounds.page}
            pageSize={pageSize}
            onPageChange={(value) => {
              setPage(value);
              setReplyTo(null);
            }}
          />
        </div>
      )}
    </section>
  );
}
