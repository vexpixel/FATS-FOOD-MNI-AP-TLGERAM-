import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { CartItem, MenuItem } from '../types/menu';
import { ProductCard } from './ProductCard';

interface SearchViewProps {
  menuItems: MenuItem[];
  cartItems: CartItem[];
  onQuickAdd: (item: MenuItem) => void;
  onDecrement: (item: MenuItem) => void;
  onSelectItem: (item: MenuItem) => void;
}

const POPULAR_QUERIES = ['Burger', 'Pepperoni', 'Lavash', 'Pishloq', 'Limonad'];

export function SearchView({
  menuItems,
  cartItems,
  onQuickAdd,
  onDecrement,
  onSelectItem,
}: SearchViewProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return menuItems.filter((item) => item.popular);
    return menuItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.fullDescription.toLowerCase().includes(q),
    );
  }, [menuItems, query]);

  const getItemQuantity = (itemId: string) =>
    cartItems.reduce((sum, ci) => (ci.item.id === itemId ? sum + ci.quantity : sum), 0);

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Taom nomini yozing (masalan: Pepperoni)..."
          aria-label="Taom qidirish"
          className="w-full h-11 pl-10 pr-10 rounded-xl bg-white dark:bg-[#18181D] border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Qidiruvni tozalash"
            className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {POPULAR_QUERIES.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setQuery(tag)}
            className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
              query.toLowerCase() === tag.toLowerCase()
                ? 'bg-orange-500 text-white border-orange-500'
                : 'bg-white dark:bg-[#18181D] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-orange-500/40'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      <div>
        <h2 className="font-display text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-3">
          {query.trim() ? `Natijalar (${filtered.length})` : 'Ommabop taomlar'}
        </h2>

        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#18181D] border border-zinc-200 dark:border-zinc-800 p-8 text-center">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              “{query}” bo‘yicha taom topilmadi
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Boshqa so‘z bilan izlab ko‘ring yoki barcha menyuni oching.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((item) => (
              <ProductCard
                key={item.id}
                item={item}
                quantityInCart={getItemQuantity(item.id)}
                onQuickAdd={onQuickAdd}
                onDecrement={onDecrement}
                onSelect={onSelectItem}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
