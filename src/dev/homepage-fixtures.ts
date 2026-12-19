import type { NewsArticle } from '../types/news';
import { articleId } from '../utils/article';

/** PHASE_C_FIXTURE: original, non-news test copy and vector artwork. Never production data. */
const titles = [
  'Menjelajahi Ruang Publik dan Cerita Kota Lewat Perspektif Baru',
  'Mengenal Lanskap Pegunungan dalam Catatan Perjalanan Visual',
  'Membaca Arsitektur Kota dari Sudut Pandang yang Berbeda',
  'Ruang Belajar Terbuka dan Kebiasaan Berbagi Pengetahuan',
  'Menyusuri Jejak Kreativitas dalam Kehidupan Sehari-hari',
  'Eksplorasi Warna dan Bentuk dalam Pameran Desain',
  'Mengenal Hubungan Teknologi dan Aktivitas Masyarakat',
  'Menemukan Ruang Hijau di Antara Kesibukan Perkotaan',
  'Catatan Visual tentang Perjalanan dan Ruang Bersama',
  'Membaca Buku dan Menikmati Waktu di Perpustakaan',
  'Mencoba Perspektif Baru untuk Memahami Desain',
  'Cerita tentang Musik dan Proses Berkarya Bersama',
  'Mengenal Pola dan Tekstur pada Bangunan Lama',
  'Olahraga Ringan dan Ruang untuk Bergerak di Kota',
  'Menjelajah Ide dari Percakapan yang Sederhana',
  'Merancang Ruang yang Nyaman untuk Berbagi Cerita',
  'Contoh Gambar Rusak untuk Pengujian Antarmuka',
  'Contoh Metadata Terbatas untuk Pengujian Kartu',
  'Contoh Artikel dengan Judul yang Sangat Panjang untuk Memastikan Pemotongan Teks Tidak Menggeser Metadata dan Tetap Dapat Dibaca melalui Tautan Artikel',
];
const palettes = [
  ['#365e67', '#dbe7de', '#d19b66'],
  ['#789bad', '#e7ede7', '#467568'],
  ['#976d51', '#efe2d3', '#d4b371'],
  ['#638b96', '#d8e9ec', '#b0c7a5'],
  ['#6d7182', '#ece7dd', '#bd8c67'],
  ['#627c65', '#e3dfd2', '#aa9b78'],
  ['#8e6a61', '#f1ddd1', '#c6a16b'],
  ['#467d6e', '#dbe8d8', '#9dbe85'],
];

function originalTestArtwork(index: number) {
  const [ink, sky, accent] = palettes[index % palettes.length]!;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${accent}"/></linearGradient></defs><rect width="960" height="640" fill="url(#sky)"/><circle cx="760" cy="140" r="72" fill="${sky}" opacity=".8"/><path d="M0 430L210 220 420 465 620 275 960 490V640H0Z" fill="${ink}" opacity=".55"/><path d="M0 520Q230 360 500 520T960 470V640H0Z" fill="${ink}"/><rect x="160" y="300" width="220" height="240" rx="4" fill="${sky}"/><rect x="180" y="324" width="180" height="100" fill="${ink}" opacity=".7"/><rect x="210" y="448" width="120" height="92" fill="${accent}"/><path d="M470 640L680 380 780 640" fill="${accent}" opacity=".8"/><text x="32" y="602" font-family="sans-serif" font-size="20" fill="${sky}">ILUSTRASI UJI · ${String(index + 1).padStart(2, '0')}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const homepageFixtures: NewsArticle[] = titles.map((title, index) => {
  const sourceUrl = `https://www.cnnindonesia.com/?ui-fixture=${index + 1}`;
  return {
    id: articleId('cnn', sourceUrl),
    title,
    description:
      'Konten uji untuk meninjau tata letak, tipografi, dan interaksi Berita Kini. Cerita serta ilustrasi ini merupakan materi pengujian antarmuka, bukan laporan peristiwa nyata.',
    sourceUrl,
    publisher: 'cnn',
    provider: 'primary',
    category: index === 17 ? null : 'nasional',
    imageUrl:
      index === 16
        ? '/intentionally-missing-fixture-image.webp'
        : index === 17
          ? null
          : originalTestArtwork(index),
    publishedAt: index === 17 ? null : '2026-01-22T07:00:00.000Z',
    contentAvailability: 'summary-only',
  };
});
