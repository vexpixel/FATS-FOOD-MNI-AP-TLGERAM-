import { useState } from 'react';
import { Check, Copy, MapPin, Phone, Send, ShieldCheck } from 'lucide-react';
import { formatUZS } from '../data/menuData';
import type { OrderRecord, OrderStatus } from '../types/menu';
import { formatOrderReceiptText } from '../utils/telegram';

interface LiveOrderTrackerProps {
  order: OrderRecord;
  compact?: boolean;
}

const STAGES: { id: OrderStatus; emoji: string; label: string; hint: string }[] = [
  {
    id: 'accepted',
    emoji: '⏳',
    label: 'Qabul qilindi',
    hint: 'Buyurtma tizimga tushdi',
  },
  {
    id: 'preparing',
    emoji: '👨‍🍳',
    label: 'Tayyorlanmoqda',
    hint: 'Oshpaz taomlarni tayyorlamoqda',
  },
  {
    id: 'delivering',
    emoji: '🛵',
    label: 'Yetkazib berilmoqda',
    hint: 'Kuryer yo‘lga chiqdi',
  },
];

export function getStageIndex(status: OrderStatus): number {
  const idx = STAGES.findIndex((s) => s.id === status);
  return idx === -1 ? 0 : idx;
}

export function LiveOrderTracker({ order, compact = false }: LiveOrderTrackerProps) {
  const [copied, setCopied] = useState(false);
  const currentIdx = getStageIndex(order.status);
  const activeStage = STAGES[currentIdx];

  const handleCopyReceipt = async () => {
    try {
      await navigator.clipboard.writeText(formatOrderReceiptText(order));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const formattedTime = new Date(order.createdAt).toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="space-y-3.5">
      {/* Live Order Tracker Card */}
      <div className="rounded-2xl bg-gradient-to-br from-orange-500/12 via-amber-500/5 to-transparent border border-orange-500/25 p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold text-orange-600 dark:text-orange-400">
              Jonli buyurtma holati
            </p>
            <h3 className="mt-0.5 font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              {activeStage.emoji} {activeStage.label}
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
              {activeStage.hint} · {order.estimatedMinutes}
            </p>
          </div>
          <span className="font-display font-extrabold text-sm text-zinc-900 dark:text-zinc-100 tabular-nums">
            #{order.id}
          </span>
        </div>

        {/* 3-Step Visual Progress */}
        <div className="grid grid-cols-3 gap-1.5 pt-1">
          {STAGES.map((stage, idx) => {
            const reached = idx <= currentIdx;
            const isCurrent = idx === currentIdx;
            return (
              <div key={stage.id} className="space-y-1.5">
                <div
                  className={`h-1.5 rounded-full transition-colors duration-300 ${
                    reached
                      ? 'bg-orange-500'
                      : 'bg-zinc-200 dark:bg-zinc-800'
                  }`}
                />
                <p
                  className={`text-[11px] leading-tight truncate ${
                    isCurrent
                      ? 'font-bold text-zinc-900 dark:text-zinc-50'
                      : reached
                        ? 'font-medium text-zinc-700 dark:text-zinc-300'
                        : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                >
                  {stage.emoji} {stage.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Digital Receipt Card */}
      <div className="rounded-2xl bg-white dark:bg-[#18181D] border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-dashed border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2">
          <div>
            <p className="font-display font-bold text-sm text-zinc-900 dark:text-zinc-50">
              Raqamli chek · #{order.id}
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
              Bugun, {formattedTime}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyReceipt}
            className="h-9 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>Nusxalandi</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Chekni nusxalash</span>
              </>
            )}
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="space-y-2">
            {order.items.map((ci) => {
              const unitPrice = ci.item.price + (ci.selectedAddon?.price ?? 0);
              return (
                <div key={ci.key} className="flex items-start justify-between gap-2 text-xs sm:text-sm">
                  <div className="text-zinc-800 dark:text-zinc-200 min-w-0">
                    <span className="font-semibold tabular-nums">{ci.quantity}x</span>{' '}
                    <span>{ci.item.name}</span>
                    {ci.selectedAddon && (
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        +{ci.selectedAddon.label}
                      </p>
                    )}
                    {ci.note && (
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Izoh: {ci.note}
                      </p>
                    )}
                  </div>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums whitespace-nowrap">
                    {formatUZS(unitPrice * ci.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          {!compact && (
            <div className="pt-2.5 border-t border-dashed border-zinc-200 dark:border-zinc-800 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                  <span>Telefon</span>
                </span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100 tabular-nums">
                  {order.phone}
                </span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span className="flex items-center gap-1.5 shrink-0">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Manzil</span>
                </span>
                <span className="font-medium text-right text-zinc-900 dark:text-zinc-100">
                  {order.address}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>Yetkazib berish</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100 tabular-nums">
                  {order.deliveryFee === 0 ? 'Bepul' : formatUZS(order.deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>To‘lov usuli</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {order.paymentMethod === 'cash' ? 'Naqd pul' : 'Click / Payme'}
                </span>
              </div>
            </div>
          )}

          <div className="pt-2.5 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Jami to‘lov
            </span>
            <span className="font-display text-base font-extrabold text-orange-600 dark:text-orange-400 tabular-nums">
              {formatUZS(order.total)}
            </span>
          </div>

          <div className="pt-1 flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            {order.telegramMode === 'telegram' ? (
              <>
                <Send className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  Buyurtma cheki Telegram botga yuborildi
                </span>
              </>
            ) : order.telegramMode === 'error' ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="text-amber-600 dark:text-amber-400">
                  Chek saqlandi (Telegram xatosi: {order.telegramError})
                </span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span>Demo rejimda tasdiqlandi · Skrinshot qilib saqlashingiz mumkin</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
