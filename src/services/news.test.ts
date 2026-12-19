import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, requestJson } from './http';
import { fetchNewsFeed, newsFeedOptions } from './news';
import { CATEGORIES, PRIMARY_CNN_PATHS, BACKUP_CNN_PATHS } from '../constants/categories';
import { QueryClient, QueryObserver } from '@tanstack/react-query';

vi.mock('./http', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./http')>()),
  requestJson: vi.fn(),
}));
afterEach(() => vi.resetAllMocks());

describe('verified feed capabilities and fallback', () => {
  it.each(CATEGORIES)('preserves both verified CNN paths for $slug', async ({ slug }) => {
    vi.mocked(requestJson).mockResolvedValueOnce({ data: [] });
    await fetchNewsFeed(slug);
    expect(vi.mocked(requestJson).mock.calls[0]?.[0]).toBe(
      'https://berita-indo-api-next.vercel.app' + PRIMARY_CNN_PATHS[slug],
    );
    vi.mocked(requestJson)
      .mockRejectedValueOnce(new ApiError('http', 'Unavailable', 503))
      .mockResolvedValueOnce({ success: true, data: { posts: [] } });
    await fetchNewsFeed(slug);
    expect(vi.mocked(requestJson).mock.calls[2]?.[0]).toBe(
      'https://api-berita-indonesia-iota.vercel.app' + BACKUP_CNN_PATHS[slug],
    );
  });
  it('keeps successful cache after a failed background fetch and recovers with one explicit retry', async () => {
    const client = new QueryClient();
    const options = newsFeedOptions('terbaru', 'cnbc');
    vi.mocked(requestJson).mockResolvedValueOnce({ data: [] });
    const data = await client.fetchQuery(options);
    const observer = new QueryObserver(client, options);
    const unsubscribe = observer.subscribe(() => {});
    vi.mocked(requestJson).mockRejectedValueOnce(new ApiError('http', 'Rate limited', 429));
    await observer.refetch();
    expect(observer.getCurrentResult()).toMatchObject({ data, isError: true, isFetching: false });
    expect(requestJson).toHaveBeenCalledTimes(2);
    vi.mocked(requestJson).mockResolvedValueOnce({ data: [] });
    await observer.refetch();
    expect(observer.getCurrentResult()).toMatchObject({ isSuccess: true, isError: false });
    expect(requestJson).toHaveBeenCalledTimes(3);
    unsubscribe();
    client.clear();
  });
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
