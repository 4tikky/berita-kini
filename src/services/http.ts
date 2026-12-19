export type ApiErrorKind = 'http' | 'timeout' | 'network' | 'schema' | 'aborted' | 'unsupported';

export class ApiError extends Error {
  constructor(
    public readonly kind: ApiErrorKind,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function requestJson(
  url: string,
  { signal, timeoutMs = 15_000 }: { signal?: AbortSignal; timeoutMs?: number } = {},
): Promise<unknown> {
  if (signal?.aborted) throw new ApiError('aborted', 'Permintaan dibatalkan.');
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
      credentials: 'omit',
    });
    if (!response.ok) {
      throw new ApiError(
        'http',
        `Layanan berita mengembalikan HTTP ${response.status}.`,
        response.status,
      );
    }
    try {
      return await response.json();
    } catch (error) {
      if (controller.signal.aborted) throw error;
      throw new ApiError('schema', 'Respons layanan berita bukan JSON yang valid.');
    }
  } catch (error) {
    if (signal?.aborted) throw new ApiError('aborted', 'Permintaan dibatalkan.');
    if (timedOut) throw new ApiError('timeout', 'Layanan berita terlalu lama merespons.');
    if (error instanceof ApiError) throw error;
    throw new ApiError('network', 'Layanan berita tidak dapat dihubungi.');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}
