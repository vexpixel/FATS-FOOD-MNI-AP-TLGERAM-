import { useEffect, useState } from 'react';
import { CATEGORY_FALLBACK_IMAGES } from '../data/menuData';
import type { FoodCategoryId } from '../types/menu';

interface DishVisualProps {
  image?: string;
  category?: FoodCategoryId;
  alt: string;
  className?: string;
}

export function DishVisual({
  image,
  category = 'burgers',
  alt,
  className = '',
}: DishVisualProps) {
  const fallbackSrc = CATEGORY_FALLBACK_IMAGES[category];
  const [src, setSrc] = useState(image || fallbackSrc);

  useEffect(() => {
    setSrc(image || fallbackSrc);
  }, [image, fallbackSrc]);

  return (
    <div className={`relative overflow-hidden bg-zinc-200 dark:bg-zinc-800 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => {
          if (src !== fallbackSrc) {
            setSrc(fallbackSrc);
          }
        }}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}
