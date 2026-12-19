import { useCarousel } from '../../hooks/useCarousel';
import { ArticleImage } from './ArticleImage';
import { Link } from 'react-router';

export interface PromotionSlide {
  id: string;
  imageUrl: string;
  alt: string;
}

export function PromotionCarousel({ slides = [] }: { slides?: readonly PromotionSlide[] }) {
  const { index, select, onKeyDown } = useCarousel(slides.length);
  const slide = slides[index];
  return (
    <section
      className="promotion-section"
      aria-label="Promosi"
      aria-roledescription={slides.length > 1 ? 'karusel' : undefined}
      tabIndex={slides.length > 1 ? 0 : undefined}
      onKeyDown={slides.length > 1 ? onKeyDown : undefined}
    >
      {slide ? (
        <ArticleImage src={slide.imageUrl} alt={slide.alt} className="promotion-artwork" />
      ) : (
        <div className="editorial-promotion">
          <div>
            <p className="promotion-kicker">Pilihan bacaan hari ini</p>
            <h2>
              Jelajahi kabar
              <br />
              dari berbagai sisi.
            </h2>
            <p>
              Temukan ringkasan berita terbaru dari CNN Indonesia dan CNBC Indonesia dalam satu
              tempat.
            </p>
            <Link className="editorial-promotion-link" to="/category/terbaru">
              Baca berita terbaru <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
            <p className="editorial-promotion-note">Banner editorial independen Berita Kini.</p>
          </div>
          <div className="editorial-promotion-art" aria-hidden="true">
            <div className="editorial-paper">
              <span>Berita Kini</span>
              <i />
              <i />
              <i />
              <i />
            </div>
            <span className="editorial-paper-badge">Baca. Pahami. Jelajahi.</span>
          </div>
        </div>
      )}
      {slides.length > 1 && (
        <div className="promotion-indicators" aria-label="Pilih promosi">
          {slides.map((item, itemIndex) => (
            <button
              type="button"
              key={item.id}
              aria-label={`Promosi ${itemIndex + 1}`}
              aria-current={index === itemIndex ? 'true' : undefined}
              onClick={() => select(itemIndex)}
            >
              <span />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
