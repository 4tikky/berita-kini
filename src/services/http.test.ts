import { afterEach, describe, expect, it, vi } from 'vitest';
import { requestJson } from './http';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('bounded HTTP requests', () => {
  it('normalizes HTTP errors separately from malformed JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(new Response('', { status: 503 }))
        .mockResolvedValueOnce(new Response('not-json')),
    );
    await expect(requestJson('https://example.org')).rejects.toMatchObject({
      kind: 'http',
      status: 503,
    });
    await expect(requestJson('https://example.org')).rejects.toMatchObject({ kind: 'schema' });
  });
  it('normalizes network failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(requestJson('https://example.org')).rejects.toMatchObject({ kind: 'network' });
  });
  it('aborts a hanging request after the timeout', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockImplementation(
          (_url, { signal }: { signal: AbortSignal }) =>
            new Promise((_resolve, reject) =>
              signal.addEventListener('abort', () =>
                reject(new DOMException('Aborted', 'AbortError')),
              ),
            ),
        ),
    );
    const request = requestJson('https://example.org', { timeoutMs: 100 });
    const assertion = expect(request).rejects.toMatchObject({ kind: 'timeout' });
    await vi.advanceTimersByTimeAsync(100);
    await assertion;
  });
  it('does not start a cancelled request', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(
      requestJson('https://example.org', { signal: AbortSignal.abort() }),
    ).rejects.toMatchObject({ kind: 'aborted' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
