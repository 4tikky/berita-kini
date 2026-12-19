import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { carouselIndex } from '../utils/homepage';

export function useCarousel(count: number) {
  const [selected, setSelected] = useState(0);
  const index = carouselIndex(selected, count);
  const select = (value: number) => setSelected(carouselIndex(value, count));
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      select(index + (event.key === 'ArrowLeft' ? -1 : 1));
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      select(event.key === 'Home' ? 0 : count - 1);
    }
  };
  return { index, select, onKeyDown };
}
