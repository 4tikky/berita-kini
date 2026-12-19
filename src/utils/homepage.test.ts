import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { homepageFixtures } from '../dev/homepage-fixtures';
import { carouselIndex, filterArticles, recommendationPage, validEmail } from './homepage';
import { HeadlineCarousel } from '../components/news/HeadlineCarousel';
import { PromotionCarousel } from '../components/news/PromotionCarousel';
import { NewsCard } from '../components/news/NewsCard';

describe('homepage search and accurate eight-item pages', () => {
  it('matches titles case-insensitively and ignores surrounding whitespace', () => {
    expect(filterArticles(homepageFixtures, '  TEKNOLOGI  ')).toHaveLength(1);
    expect(filterArticles(homepageFixtures, '   ')).toHaveLength(19);
    expect(filterArticles(homepageFixtures, 'no-such-title')).toHaveLength(0);
  });
  it('returns accurate bounds without mutating the source collection', () => {
    const original = homepageFixtures.map(({ id }) => id);
    expect(recommendationPage(homepageFixtures, '', 3)).toMatchObject({
      start: 17,
      end: 19,
      total: 19,
      page: 3,
    });
    expect(recommendationPage(homepageFixtures, '', 1).articles).toHaveLength(8);
    expect(recommendationPage(homepageFixtures, 'TEKNOLOGI', 3)).toMatchObject({
      page: 1,
      start: 1,
      end: 1,
      total: 1,
    });
    expect(homepageFixtures.map(({ id }) => id)).toEqual(original);
  });
});

describe('carousel boundaries and empty data', () => {
  it('clamps indices for empty, single, shortened and multi-slide collections', () => {
    expect(carouselIndex(4, 0)).toBe(0);
    expect(carouselIndex(4, 1)).toBe(0);
    expect(carouselIndex(-1, 5)).toBe(0);
    expect(carouselIndex(5, 5)).toBe(4);
  });
  const headline = (count: number) =>
    renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(HeadlineCarousel, { articles: homepageFixtures.slice(0, count) }),
      ),
    );
  it('renders an empty state and no phantom slide controls', () => {
    expect(headline(0)).toContain('Belum ada headline');
    expect(headline(0)).not.toContain('Headline berikutnya');
    expect(headline(1)).not.toContain('Headline berikutnya');
  });
  it('caps the supplied headline collection at five real slides', () => {
    expect(headline(19)).toContain('1 dari 5');
    expect(headline(2)).toContain('1 dari 2');
  });
  it('renders indicators only for supplied multi-slide promotions', () => {
    const slide = { id: 'test', imageUrl: 'data:image/svg+xml,<svg/>', alt: 'Test artwork' };
    expect(
      renderToStaticMarkup(createElement(MemoryRouter, null, createElement(PromotionCarousel))),
    ).toContain('Banner editorial independen Berita Kini.');
    expect(
      renderToStaticMarkup(createElement(PromotionCarousel, { slides: [slide] })),
    ).not.toContain('Pilih promosi');
    const multiple = renderToStaticMarkup(
      createElement(PromotionCarousel, { slides: [slide, { ...slide, id: 'other' }] }),
    );
    expect(multiple).toContain('Promosi 1');
    expect(multiple).toContain('Promosi 2');
    expect(multiple).not.toContain('Promosi 3');
  });
});

describe('honest content and demo validation', () => {
  it('links cards to durable IDs and handles missing image/date/category', () => {
    const article = homepageFixtures[17]!;
    const card = renderToStaticMarkup(
      createElement(MemoryRouter, null, createElement(NewsCard, { article })),
    );
    expect(card).toContain(`/news/${article.id}`);
    expect(card).toContain('Gambar tidak tersedia');
    expect(card).toContain('CNN Indonesia');
    expect(card).not.toContain('<time');
  });
  it.each(['', 'not-an-email', 'name@domain', 'a b@example.com'])(
    'rejects invalid email %s',
    (value) => {
      expect(validEmail(value)).toBe(false);
    },
  );
  it('accepts a valid trimmed email without performing a subscription', () => {
    expect(validEmail(' person@example.com ')).toBe(true);
  });
});
