import { useCarousel } from '../../hooks/useCarousel';
import { ArticleImage } from './ArticleImage';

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
        <div className="promotion-placeholder">
          <div>
            <p className="promotion-kicker">Ruang promosi</p>
            <h2>
              Malang Mbois
              <br />
              City Tour
            </h2>
            <p>Artwork resmi belum tersedia.</p>
          </div>
          <div className="promotion-pending">
            <i className="bi bi-image" aria-hidden="true" />
            <span>
              Placeholder sementara
              <br />
              Menunggu aset kampanye
            </span>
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
