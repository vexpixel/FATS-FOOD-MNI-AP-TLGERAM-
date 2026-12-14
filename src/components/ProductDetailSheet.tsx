import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { formatUZS } from '../data/menuData';
import type { MenuItem, MenuItemAddon } from '../types/menu';
import { DishVisual } from './DishVisual';

interface ProductDetailSheetProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (item: MenuItem, quantity: number, addon?: MenuItemAddon | null, note?: string) => void;
}

export function ProductDetailSheet({ item, onClose, onAddToCart }: ProductDetailSheetProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedAddon, setSelectedAddon] = useState<MenuItemAddon | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (item) {
      setQuantity(1);
      setSelectedAddon(null);
      setNote('');
    }
  }, [item]);

  if (!item) return null;

  const unitPrice = item.price + (selectedAddon?.price ?? 0);
  const totalPrice = unitPrice * quantity;

  const handleSubmit = () => {
    onAddToCart(item, quantity, selectedAddon, note.trim() || undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[480px] max-h-[90dvh] flex flex-col rounded-t-3xl bg-white dark:bg-[#16161A] border-t border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        </div>

        <div className="overflow-y-auto px-4 pb-6 space-y-4">
          <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden">
            <DishVisual
              image={item.image}
              category={item.category}
              alt={item.name}
              className="h-full w-full"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="absolute top-3 right-3 h-10 w-10 rounded-full bg-black/55 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/75 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-1">
              <span>{item.weight}</span>
              <span aria-hidden="true">·</span>
              <span>Tayyorlanish vaqti: {item.prepTime}</span>
            </div>
            <h2
              id="product-sheet-title"
              className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50"
            >
              {item.name}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {item.fullDescription}
            </p>
          </div>

          {item.addons && item.addons.length > 0 && (
            <div className="space-y-2 pt-1">
              <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Qo‘shimcha ta’m (ixtiyoriy)
              </h3>
              <div className="space-y-2">
                {item.addons.map((addon) => {
                  const isSelected = selectedAddon?.id === addon.id;
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => setSelectedAddon(isSelected ? null : addon)}
                      className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between text-left transition-colors ${
                        isSelected
                          ? 'border-orange-500 bg-orange-500/10 text-zinc-900 dark:text-zinc-50'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 text-sm font-medium">
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                            isSelected
                              ? 'bg-orange-500 border-orange-500 text-white'
                              : 'border-zinc-300 dark:border-zinc-700'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        {addon.label}
                      </span>
                      <span className="text-xs font-semibold text-orange-600 dark:text-orange-400 tabular-nums whitespace-nowrap">
                        +{formatUZS(addon.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="dish-note"
              className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5"
            >
              Oshpazga izoh
            </label>
            <input
              id="dish-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Masalan: piyozsiz yoki achchiq sous alohida"
              className="w-full h-11 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        <div className="shrink-0 p-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#16161A] flex items-center gap-3">
          <div className="flex items-center h-12 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-1.5">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Kamaytirish"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-display font-bold text-sm tabular-nums text-zinc-900 dark:text-zinc-100">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Oshirish"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 h-12 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white font-display font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-all"
          >
            <span>Savatga qo‘shish</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatUZS(totalPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
