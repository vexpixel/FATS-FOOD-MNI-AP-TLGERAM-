import { Minus, Plus } from 'lucide-react';
import { formatUZS } from '../data/menuData';
import type { MenuItem } from '../types/menu';
import { DishVisual } from './DishVisual';

interface ProductCardProps {
  item: MenuItem;
  quantityInCart: number;
  onQuickAdd: (item: MenuItem) => void;
  onDecrement: (item: MenuItem) => void;
  onSelect: (item: MenuItem) => void;
}

export function ProductCard({
  item,
  quantityInCart,
  onQuickAdd,
  onDecrement,
  onSelect,
}: ProductCardProps) {
  return (
    <article className="group flex flex-col rounded-2xl bg-white dark:bg-[#18181D] border border-zinc-200/80 dark:border-zinc-800/90 overflow-hidden transition-colors duration-200 hover:border-orange-500/40 dark:hover:border-orange-500/40">
      <button
        type="button"
        onClick={() => onSelect(item)}
        className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-t-2xl"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden">
          <DishVisual
            image={item.image}
            category={item.category}
            alt={item.name}
            className="h-full w-full"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/35 to-transparent" />
        </div>

        <div className="px-3 pt-2.5 pb-1.5">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 mb-0.5">
            <span>{item.weight}</span>
            <span aria-hidden="true">·</span>
            <span>{item.prepTime}</span>
          </div>
          <h3 className="font-display font-semibold text-[14px] leading-snug text-zinc-900 dark:text-zinc-100 line-clamp-1">
            {item.name}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400 line-clamp-2 min-h-[2rem]">
            {item.description}
          </p>
        </div>
      </button>

      <div className="mt-auto px-3 pb-3 pt-1.5 flex items-center justify-between gap-2">
        <span className="font-display font-bold text-[13px] sm:text-sm text-zinc-900 dark:text-zinc-100 tabular-nums whitespace-nowrap">
          {formatUZS(item.price)}
        </span>

        {quantityInCart === 0 ? (
          <button
            type="button"
            onClick={() => onQuickAdd(item)}
            aria-label={`${item.name} savatga qo'shish`}
            className="min-h-[40px] min-w-[40px] h-10 w-10 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white flex items-center justify-center transition-all duration-150 shadow-sm shadow-orange-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#18181D]"
          >
            <Plus className="w-5 h-5 stroke-[2.4]" />
          </button>
        ) : (
          <div className="flex items-center rounded-xl bg-orange-500/12 dark:bg-orange-500/15 border border-orange-500/30 h-10 px-1">
            <button
              type="button"
              onClick={() => onDecrement(item)}
              aria-label={`${item.name} sonini kamaytirish`}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-orange-600 dark:text-orange-400 hover:bg-orange-500/15 active:scale-90 transition-transform"
            >
              <Minus className="w-4 h-4 stroke-[2.4]" />
            </button>
            <span className="min-w-[20px] text-center text-xs font-bold text-orange-600 dark:text-orange-400 tabular-nums">
              {quantityInCart}
            </span>
            <button
              type="button"
              onClick={() => onQuickAdd(item)}
              aria-label={`${item.name} sonini oshirish`}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-orange-600 dark:text-orange-400 hover:bg-orange-500/15 active:scale-90 transition-transform"
            >
              <Plus className="w-4 h-4 stroke-[2.4]" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
