import { useEffect, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Minus,
  Phone,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, formatUZS } from '../data/menuData';
import type {
  CartItem,
  OrderRecord,
  PaymentMethod,
  TelegramConfig,
} from '../types/menu';
import { sendOrderToTelegram } from '../utils/telegram';
import { DishVisual } from './DishVisual';
import { LiveOrderTracker } from './LiveOrderTracker';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  orders: OrderRecord[];
  telegramConfig: TelegramConfig;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onOrderConfirmed: (order: OrderRecord) => void;
  onViewOrders: () => void;
}

const QUICK_ADDRESSES = [
  "Toshkent, Chilonzor 7-kvartal, 14-uy",
  "Toshkent, Amir Temur shoh ko'chasi, 108",
];

function formatPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  let body = digits;
  if (body.startsWith('998')) {
    body = body.slice(3);
  }
  body = body.slice(0, 9);
  if (!body) return '+998 ';
  const p1 = body.slice(0, 2);
  const p2 = body.slice(2, 5);
  const p3 = body.slice(5, 7);
  const p4 = body.slice(7, 9);
  return ['+998', p1, p2, p3, p4].filter(Boolean).join(' ');
}

export function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  orders,
  telegramConfig,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderConfirmed,
  onViewOrders,
}: CartDrawerProps) {
  const [phone, setPhone] = useState('+998 ');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [fallbackOrder, setFallbackOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (isOpen && cartItems.length > 0 && confirmedOrderId) {
      setConfirmedOrderId(null);
      setFallbackOrder(null);
    }
  }, [isOpen, cartItems.length, confirmedOrderId]);

  if (!isOpen) return null;

  const liveConfirmedOrder = confirmedOrderId
    ? orders.find((o) => o.id === confirmedOrderId) ?? fallbackOrder
    : null;

  const subtotal = cartItems.reduce(
    (sum, ci) => sum + (ci.item.price + (ci.selectedAddon?.price ?? 0)) * ci.quantity,
    0,
  );
  const qualifiesFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = cartItems.length === 0 || qualifiesFreeDelivery ? 0 : DELIVERY_FEE;
  const total = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const hasRealTelegram = Boolean(
    telegramConfig.botToken.trim() && telegramConfig.chatId.trim(),
  );

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 12) {
      setErrorMsg("Iltimos, to'liq telefon raqamingizni kiriting (+998 XX XXX XX XX).");
      return;
    }
    if (address.trim().length < 5) {
      setErrorMsg("Iltimos, yetkazib berish manzilini aniqroq kiriting.");
      return;
    }
    setErrorMsg(null);
    setIsSubmitting(true);

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const baseOrder: OrderRecord = {
      id: `BP-${randomCode}`,
      createdAt: new Date().toISOString(),
      items: cartItems,
      subtotal,
      deliveryFee,
      total,
      phone: phone.trim(),
      address: address.trim(),
      paymentMethod,
      estimatedMinutes: '25–35 daqiqa',
      status: 'accepted',
    };

    const tgResult = await sendOrderToTelegram(baseOrder, telegramConfig);
    const finalOrder: OrderRecord = {
      ...baseOrder,
      telegramMode: tgResult.mode,
      telegramError: tgResult.error,
    };

    setIsSubmitting(false);
    onOrderConfirmed(finalOrder);
    onClearCart();
    setFallbackOrder(finalOrder);
    setConfirmedOrderId(finalOrder.id);
  };

  const handleCloseAfterConfirm = () => {
    setConfirmedOrderId(null);
    setFallbackOrder(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Savatcha"
      onClick={handleCloseAfterConfirm}
    >
      <div
        className="w-full max-w-[480px] max-h-[92dvh] flex flex-col rounded-t-3xl bg-white dark:bg-[#141418] border-t border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        </div>

        <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
          <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            {liveConfirmedOrder ? 'Buyurtma tasdiqlandi' : 'Savatcha'}
          </h2>
          <div className="flex items-center gap-2">
            {!liveConfirmedOrder && cartItems.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="h-9 px-2.5 rounded-lg text-xs font-medium text-zinc-500 hover:text-rose-500 dark:text-zinc-400 dark:hover:text-rose-400 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Tozalash</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCloseAfterConfirm}
              aria-label="Yopish"
              className="h-10 w-10 rounded-full bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {liveConfirmedOrder ? (
          <div className="overflow-y-auto p-4 space-y-4">
            <div className="flex items-center gap-3 pt-1">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                  Buyurtmangiz qabul qilindi
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  {liveConfirmedOrder.telegramMode === 'telegram'
                    ? 'Chek Telegram botingizga real vaqtda yuborildi.'
                    : 'Demo rejimda rasmiylashtirildi.'}
                </p>
              </div>
            </div>

            <LiveOrderTracker order={liveConfirmedOrder} />

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrderId(null);
                  setFallbackOrder(null);
                  onClose();
                  onViewOrders();
                }}
                className="h-12 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 font-semibold text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
              >
                Buyurtmalarim
              </button>
              <button
                type="button"
                onClick={handleCloseAfterConfirm}
                className="h-12 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors"
              >
                Menyuga qaytish
              </button>
            </div>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="py-14 px-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 text-zinc-400 flex items-center justify-center mb-4">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-100">
              Savatchangiz hozircha bo‘sh
            </h3>
            <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400 max-w-[260px]">
              Issiq burger, pitsa yoki lavashlardan tanlab savatga qo‘shing.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 h-11 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors"
            >
              Menyuni ko‘rish
            </button>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="flex flex-col flex-1 min-h-0">
            <div className="overflow-y-auto px-4 py-3 space-y-4">
              {!qualifiesFreeDelivery ? (
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
                  Bepul yetkazib berish uchun yana{' '}
                  <strong className="tabular-nums">{formatUZS(remainingForFree)}</strong> lik
                  taom qo‘shing.
                </div>
              ) : (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
                  Tabriklaymiz! Buyurtmangiz uchun yetkazib berish bepul.
                </div>
              )}

              <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
                {cartItems.map((ci) => {
                  const unitPrice = ci.item.price + (ci.selectedAddon?.price ?? 0);
                  return (
                    <div key={ci.key} className="py-3 first:pt-1 flex items-center gap-3">
                      <div className="w-16 h-14 rounded-xl overflow-hidden shrink-0">
                        <DishVisual
                          image={ci.item.image}
                          category={ci.item.category}
                          alt={ci.item.name}
                          className="w-full h-full"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-display font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate">
                          {ci.item.name}
                        </h4>
                        {ci.selectedAddon && (
                          <p className="text-[11px] text-orange-600 dark:text-orange-400 truncate">
                            +{ci.selectedAddon.label}
                          </p>
                        )}
                        {ci.note && (
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                            Izoh: {ci.note}
                          </p>
                        )}
                        <p className="mt-0.5 text-xs font-bold text-zinc-700 dark:text-zinc-300 tabular-nums">
                          {formatUZS(unitPrice * ci.quantity)}
                        </p>
                      </div>

                      <div className="flex items-center rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 h-10 px-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            ci.quantity === 1
                              ? onRemoveItem(ci.key)
                              : onUpdateQuantity(ci.key, -1)
                          }
                          aria-label="Kamaytirish"
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="min-w-[22px] text-center text-xs font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
                          {ci.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(ci.key, 1)}
                          aria-label="Oshirish"
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 pt-1">
                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Telefon raqamingiz</span>
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(formatPhoneInput(e.target.value));
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="+998 90 123 45 67"
                    className="w-full h-11 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 tabular-nums focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Yetkazib berish manzili</span>
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="Tuman, ko'cha, uy va xonadon raqami"
                    className="w-full h-11 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {QUICK_ADDRESSES.map((addr) => (
                      <button
                        key={addr}
                        type="button"
                        onClick={() => {
                          setAddress(addr);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        className="text-[11px] px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/90 text-zinc-600 dark:text-zinc-300 hover:bg-orange-500/15 hover:text-orange-600 dark:hover:text-orange-400 transition-colors text-left"
                      >
                        {addr}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                    To‘lov usuli
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cash')}
                      className={`h-11 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                        paymentMethod === 'cash'
                          ? 'border-orange-500 bg-orange-500/12 text-orange-600 dark:text-orange-400'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      <Banknote className="w-4 h-4" />
                      <span>Naqd pul</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`h-11 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                        paymentMethod === 'card'
                          ? 'border-orange-500 bg-orange-500/12 text-orange-600 dark:text-orange-400'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Click / Payme</span>
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {errorMsg}
                  </p>
                )}

                <div className="rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 p-3.5 space-y-1.5 text-xs">
                  <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                    <span>Taomlar summasi</span>
                    <span className="tabular-nums font-medium">{formatUZS(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                    <span>Yetkazib berish</span>
                    <span className="tabular-nums font-medium">
                      {deliveryFee === 0 ? 'Bepul' : formatUZS(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800 text-sm font-bold text-zinc-900 dark:text-zinc-50">
                    <span>Jami to‘lov</span>
                    <span className="text-orange-600 dark:text-orange-400 tabular-nums">
                      {formatUZS(total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0 p-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] space-y-1.5">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.99] disabled:opacity-70 text-white font-display font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-all"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Yuborilmoqda...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Buyurtma berish (Telegram orqali)</span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-center text-zinc-500 dark:text-zinc-400">
                {hasRealTelegram
                  ? 'Chek ulangan Telegram botga to‘g‘ridan-to‘g‘ri yuboriladi'
                  : 'Demo rejim (haqiqiy bot uchun yuqoridagi ⚙️ sozlamani oching)'}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
