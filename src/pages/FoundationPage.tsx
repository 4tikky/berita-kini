import { useState } from 'react';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Fields';
import { Pagination } from '../components/ui/Pagination';
import { SectionHeading } from '../components/ui/SectionHeading';
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/ui/States';

export function FoundationPage() {
  const [page, setPage] = useState(1);
  const [comment, setComment] = useState('');
  const [notice, setNotice] = useState('');
  return (
    <Container className="foundation-page space-y-10">
      <section className="space-y-4">
        <p className="eyebrow">Pratinjau pengembangan</p>
        <h1>Fondasi Berita Kini</h1>
        <p className="muted">
          Phase B: sistem desain, rute, dan layanan API. Ini bukan halaman berita final.
        </p>
      </section>
      <section className="foundation-panel space-y-6" aria-labelledby="controls-heading">
        <SectionHeading id="controls-heading">Komponen dasar</SectionHeading>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setNotice('Tombol dapat digunakan. Tidak ada data yang dikirim.')}>
            Tombol utama
          </Button>
          <Button variant="secondary">Tombol sekunder</Button>
          <Button disabled>Nonaktif</Button>
        </div>
        <p role="status">{notice}</p>
        <div className="grid gap-6 md:grid-cols-2">
          <Input
            label="Cari berita (contoh komponen)"
            type="search"
            placeholder="Cari di sini..."
            hint="Pencarian belum terhubung ke daftar berita."
          />
          <Input
            label="Email (contoh komponen)"
            type="email"
            placeholder="nama@contoh.com"
            hint="Tidak mengirim langganan."
          />
          <Textarea
            label="Komentar (contoh komponen)"
            value={comment}
            maxLength={50}
            onChange={(event) => setComment(event.target.value)}
            hint={`${comment.length}/50 · Tidak disimpan atau dikirim.`}
          />
          <Input
            label="Contoh kesalahan"
            defaultValue="alamat-tidak-valid"
            error="Masukkan alamat email yang valid."
          />
        </div>
        <Pagination total={19} page={page} onPageChange={setPage} />
        <p className="muted">
          Pagination di atas memakai 19 item demonstrasi komponen, bukan jumlah berita API.
        </p>
      </section>
      <section className="space-y-6" aria-labelledby="states-heading">
        <SectionHeading id="states-heading">Contoh status antarmuka</SectionHeading>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="foundation-panel">
            <LoadingSkeleton label="Contoh tampilan memuat" />
          </div>
          <EmptyState>Contoh tampilan kosong.</EmptyState>
          <ErrorState message="Contoh tampilan gagal memuat." />
        </div>
      </section>
      <aside className="asset-placeholder">
        Aset menunggu: logo Berita Kini dan banner Malang Mbois City Tour.
      </aside>
    </Container>
  );
}
