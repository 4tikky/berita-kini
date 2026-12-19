import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, requestJson } from './http';
import { fetchNewsFeed, newsFeedOptions } from './news';

vi.mock('./http', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./http')>()),
  requestJson: vi.fn(),
}));
afterEach(() => vi.resetAllMocks());

describe('verified feed capabilities and fallback', () => {
  it('falls back to the case-sensitive backup route on transient failure', async () => {
    vi.mocked(requestJson)
      .mockRejectedValueOnce(new ApiError('timeout', 'Timeout'))
      .mockResolvedValueOnce({ success: true, data: { posts: [] } });
    expect(await fetchNewsFeed('gaya-hidup')).toMatchObject({
      provider: 'backup',
      usedFallback: true,
    });
    expect(vi.mocked(requestJson).mock.calls[1]?.[0]).toBe(
      'https://api-berita-indonesia-iota.vercel.app/cnn/gayaHidup',
    );
  });
  it('does not hide HTTP 400 configuration errors with fallback requests', async () => {
    vi.mocked(requestJson).mockRejectedValueOnce(new ApiError('http', 'Bad category', 400));
    await expect(fetchNewsFeed('nasional')).rejects.toMatchObject({ status: 400 });
    expect(requestJson).toHaveBeenCalledTimes(1);
  });
  it('does not replace a valid empty feed or retry an aborted request', async () => {
    vi.mocked(requestJson).mockResolvedValueOnce({ data: [] });
    expect(await fetchNewsFeed('terbaru')).toMatchObject({ usedFallback: false, articles: [] });
    vi.mocked(requestJson).mockRejectedValueOnce(new ApiError('aborted', 'Cancelled'));
    await expect(fetchNewsFeed('terbaru')).rejects.toMatchObject({ kind: 'aborted' });
    expect(requestJson).toHaveBeenCalledTimes(2);
  });
  it('rejects unverified CNBC topic mappings', async () => {
    await expect(fetchNewsFeed('nasional', 'cnbc')).rejects.toMatchObject({ kind: 'unsupported' });
    expect(requestJson).not.toHaveBeenCalled();
  });
  it('separates feed caches by publisher and category and disables automatic retries', () => {
    expect(newsFeedOptions('nasional').queryKey).not.toEqual(
      newsFeedOptions('internasional').queryKey,
    );
    expect(newsFeedOptions('terbaru', 'cnn').queryKey).not.toEqual(
      newsFeedOptions('terbaru', 'cnbc').queryKey,
    );
    expect(newsFeedOptions('terbaru').retry).toBe(false);
  });
});
