export const CATEGORIES = [
  { slug: 'terbaru', label: 'Terbaru' },
  { slug: 'nasional', label: 'Nasional' },
  { slug: 'internasional', label: 'Internasional' },
  { slug: 'ekonomi', label: 'Ekonomi' },
  { slug: 'olahraga', label: 'Olahraga' },
  { slug: 'teknologi', label: 'Teknologi' },
  { slug: 'hiburan', label: 'Hiburan' },
  { slug: 'gaya-hidup', label: 'Gaya Hidup' },
] as const;

export type NewsCategory = (typeof CATEGORIES)[number]['slug'];
export type TopicCategory = Exclude<NewsCategory, 'terbaru'>;
export const RECOMMENDATIONS_PER_PAGE = 8;

export function isNewsCategory(value: string | undefined): value is NewsCategory {
  return CATEGORIES.some(({ slug }) => slug === value);
}

export const PRIMARY_CNN_PATHS: Record<NewsCategory, string> = {
  terbaru: '/api/cnn-news',
  nasional: '/api/cnn-news/nasional',
  internasional: '/api/cnn-news/internasional',
  ekonomi: '/api/cnn-news/ekonomi',
  olahraga: '/api/cnn-news/olahraga',
  teknologi: '/api/cnn-news/teknologi',
  hiburan: '/api/cnn-news/hiburan',
  'gaya-hidup': '/api/cnn-news/gaya-hidup',
};

export const BACKUP_CNN_PATHS: Record<NewsCategory, string> = {
  terbaru: '/cnn/terbaru',
  nasional: '/cnn/nasional',
  internasional: '/cnn/internasional',
  ekonomi: '/cnn/ekonomi',
  olahraga: '/cnn/olahraga',
  teknologi: '/cnn/teknologi',
  hiburan: '/cnn/hiburan',
  'gaya-hidup': '/cnn/gayaHidup',
};
