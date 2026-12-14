import { Receipt, RotateCcw } from 'lucide-react';
import { formatUZS } from '../data/menuData';
import type { OrderRecord, OrderStatus } from '../types/menu';
import { LiveOrderTracker } from './LiveOrderTracker';

interface OrdersViewProps {
  orders: OrderRecord[];
  onReorder: (order: OrderRecord) => void;
  onBrowseMenu: () => void;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  accepted: '⏳ Qabul qilindi',
  preparing: '👨‍🍳 Tayyorlanmoqda',
  delivering: '🛵 Yetkazib berilmoqda',
};

export function OrdersView({ orders, onReorder, onBrowseMenu }: OrdersViewProps) {
  if (orders.length === 0) {
    return (
      <div className="px-4 py-14 flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/80 text-zinc-500 dark:text-zinc-400 flex items-center justify-center mb-4">
          <Receipt className="w-8 h-8" />
        </div>
        <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-100">
          Hali buyurtmalar mavjud emas
        </h2>
        <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400 max-w-[260px]">
          Menyudan taom tanlab buyurtma bering — bu yerda jonli holat va raqamli cheklaringiz saqlanadi.
        </p>
        <button
          type="button"
          onClick={onBrowseMenu}
          className="mt-5 h-11 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors"
        >
          Menyuga o‘tish
        </button>
      </div>
    );
  }

  const [latestOrder, ...pastOrders] = orders;

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-100">
          Oxirgi buyurtma va chek
        </h2>
        <button
          type="button"
          onClick={() => onReorder(latestOrder)}
          className="h-9 px-3 rounded-xl bg-orange-500/12 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400 font-semibold text-xs flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Qayta buyurtma</span>
        </button>
      </div>

      <LiveOrderTracker order={latestOrder} />

      {pastOrders.length > 0 && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Avvalgi buyurtmalar
            </h3>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              {pastOrders.length} ta
            </span>
          </div>

          {pastOrders.map((order) => {
            const dateLabel = new Date(order.createdAt).toLocaleTimeString('uz-UZ', {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <article
                key={order.id}
                className="rounded-2xl bg-white dark:bg-[#18181D] border border-zinc-200/80 dark:border-zinc-800 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display font-bold text-sm text-zinc-900 dark:text-zinc-100 tabular-nums">
                      Buyurtma #{order.id}
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {dateLabel} · {order.estimatedMinutes}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                    {STATUS_LABELS[order.status] ?? STATUS_LABELS.accepted}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-zinc-600 dark:text-zinc-300 border-t border-zinc-200/70 dark:border-zinc-800 pt-2.5">
                  {order.items.map((ci) => (
                    <div key={ci.key} className="flex justify-between gap-2">
                      <span className="truncate">
                        <strong className="tabular-nums">{ci.quantity}x</strong> {ci.item.name}
                      </span>
                      <span className="tabular-nums text-zinc-500 dark:text-zinc-400 shrink-0">
                        {formatUZS(
                          (ci.item.price + (ci.selectedAddon?.price ?? 0)) * ci.quantity,
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-zinc-200/70 dark:border-zinc-800">
                  <div>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
                      Jami summa
                    </span>
                    <span className="font-display font-bold text-sm text-zinc-900 dark:text-zinc-50 tabular-nums">
                      {formatUZS(order.total)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onReorder(order)}
                    className="h-10 px-3.5 rounded-xl bg-orange-500/12 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400 font-semibold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Qayta buyurtma</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
