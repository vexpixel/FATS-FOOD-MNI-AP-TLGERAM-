import { useState } from 'react';
import {
  Check,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_FALLBACK_IMAGES, formatUZS } from '../data/menuData';
import type {
  FoodCategoryId,
  MenuItem,
  OrderRecord,
  OrderStatus,
} from '../types/menu';
import { DishVisual } from './DishVisual';

interface AdminPanelViewProps {
  isUnlocked: boolean;
  onUnlock: () => void;
  onLock: () => void;
  menuItems: MenuItem[];
  onAddProduct: (item: MenuItem) => void;
  onUpdateProduct: (item: MenuItem) => void;
  onDeleteProduct: (id: string) => void;
  onResetDefaultMenu: () => void;
  orders: OrderRecord[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
}

const DEMO_PIN = '1234';

const STATUS_OPTIONS: { id: OrderStatus; label: string }[] = [
  { id: 'accepted', label: '⏳ Qabul qilindi' },
  { id: 'preparing', label: '👨‍🍳 Tayyorlanmoqda' },
  { id: 'delivering', label: '🛵 Yetkazib berilmoqda' },
];

export function AdminPanelView({
  isUnlocked,
  onUnlock,
  onLock,
  menuItems,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onResetDefaultMenu,
  orders,
  onUpdateOrderStatus,
}: AdminPanelViewProps) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [adminTab, setAdminTab] = useState<'products' | 'orders'>('products');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [name, setName] = useState('');
  const [priceStr, setPriceStr] = useState('');
  const [category, setCategory] = useState<FoodCategoryId>('burgers');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === DEMO_PIN) {
      setPinError(null);
      setPinInput('');
      onUnlock();
    } else {
      setPinError("Noto'g'ri PIN-kod. Demo PIN: 1234");
    }
  };

  const openAddForm = () => {
    setEditingItem(null);
    setName('');
    setPriceStr('');
    setCategory('burgers');
    setDescription('');
    setImageUrl('');
    setFormError(null);
    setIsFormOpen(true);
  };

  const openEditForm = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setPriceStr(String(item.price));
    setCategory(item.category);
    setDescription(item.description);
    setImageUrl(item.image ?? '');
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(priceStr.replace(/\D/g, ''));

    if (trimmedName.length < 2) {
      setFormError('Taom nomini kiriting.');
      return;
    }
    if (!numericPrice || numericPrice < 1000) {
      setFormError("Narxni so'mda kiriting (masalan: 35000).");
      return;
    }

    const resolvedImage = imageUrl.trim() || CATEGORY_FALLBACK_IMAGES[category];
    const cleanDesc =
      description.trim() || "Yangi qo'shilgan maxsus taom, tezkor yetkazib berish bilan.";

    if (editingItem) {
      onUpdateProduct({
        ...editingItem,
        name: trimmedName,
        price: numericPrice,
        category,
        description: cleanDesc,
        fullDescription: cleanDesc,
        image: resolvedImage,
      });
    } else {
      const newItem: MenuItem = {
        id: `custom-${Date.now()}`,
        category,
        name: trimmedName,
        description: cleanDesc,
        fullDescription: cleanDesc,
        price: numericPrice,
        weight: category === 'drinks' ? '400 ml' : '320 g',
        prepTime: category === 'drinks' ? '3 daq' : '15 daq',
        image: resolvedImage,
        popular: true,
      };
      onAddProduct(newItem);
    }

    setIsFormOpen(false);
    setEditingItem(null);
  };

  if (!isUnlocked) {
    return (
      <div className="px-4 py-10 flex flex-col items-center">
        <div className="w-full rounded-3xl bg-white dark:bg-[#18181D] border border-zinc-200 dark:border-zinc-800 p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-orange-500/15 text-orange-500 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>

          <div>
            <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
              Admin Rejim
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Menyu va buyurtmalarni boshqarish uchun PIN-kodni kiriting.
            </p>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-3">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, ''));
                if (pinError) setPinError(null);
              }}
              placeholder="••••"
              aria-label="Admin PIN-kod"
              className="w-full h-12 text-center tracking-[0.6em] font-display text-xl font-bold rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-orange-500 tabular-nums"
            />

            {pinError && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-semibold text-sm transition-colors"
            >
              Kirish
            </button>
          </form>

          <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>
              Testerlar uchun demo PIN:{' '}
              <strong className="text-zinc-900 dark:text-zinc-100 tabular-nums">1234</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setPinInput('1234');
                setPinError(null);
              }}
              className="text-orange-600 dark:text-orange-400 font-semibold hover:underline"
            >
              1234 ni qo‘yish
            </button>
          </div>
        </div>
      </div>
    );
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const todaysOrders = orders.filter((o) => o.createdAt.slice(0, 10) === todayIso);
  const displayedOrders = todaysOrders.length > 0 ? todaysOrders : orders;
  const totalRevenue = displayedOrders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-orange-500" />
          <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            Admin Panel
          </h2>
        </div>

        <button
          type="button"
          onClick={onLock}
          className="h-9 px-3 rounded-xl bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-semibold flex items-center gap-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Qulflash</span>
        </button>
      </div>

      {/* Today's Revenue & Order Count KPIs */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white dark:bg-[#18181D] border border-zinc-200/80 dark:border-zinc-800 p-3.5">
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Bugungi buyurtmalar
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 tabular-nums">
            {displayedOrders.length} ta
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#18181D] border border-zinc-200/80 dark:border-zinc-800 p-3.5">
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Bugungi tushum
          </p>
          <p className="mt-1 font-display text-lg sm:text-xl font-extrabold text-orange-600 dark:text-orange-400 tabular-nums truncate">
            {formatUZS(totalRevenue)}
          </p>
        </div>
      </div>

      {/* Admin Sub-tabs */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => setAdminTab('products')}
          className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
            adminTab === 'products'
              ? 'bg-white dark:bg-[#18181D] text-zinc-900 dark:text-zinc-50 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400'
          }`}
        >
          Mahsulotlar ({menuItems.length})
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('orders')}
          className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
            adminTab === 'orders'
              ? 'bg-white dark:bg-[#18181D] text-zinc-900 dark:text-zinc-50 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400'
          }`}
        >
          Kiruvchi buyurtmalar ({orders.length})
        </button>
      </div>

      {adminTab === 'products' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={openAddForm}
              className="flex-1 h-11 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Yangi taom qo‘shish</span>
            </button>

            <button
              type="button"
              onClick={onResetDefaultMenu}
              title="Standart menyuni tiklash"
              className="h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#18181D] text-zinc-600 dark:text-zinc-300 text-xs font-medium flex items-center gap-1.5 hover:border-orange-500/40 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tiklash</span>
            </button>
          </div>

          {isFormOpen && (
            <form
              onSubmit={handleSaveProduct}
              className="rounded-2xl bg-white dark:bg-[#18181D] border border-orange-500/40 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-zinc-900 dark:text-zinc-50">
                  {editingItem ? 'Taomni tahrirlash' : 'Yangi taom qo‘shish'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  aria-label="Bekor qilish"
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                  Taom nomi
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masalan: Royal Cheese Burger"
                  className="w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                    Narxi (so‘m)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={500}
                    value={priceStr}
                    onChange={(e) => setPriceStr(e.target.value)}
                    placeholder="35000"
                    className="w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 tabular-nums focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                    Kategoriya
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FoodCategoryId)}
                    className="w-full h-10 px-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-orange-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                  Qisqa tavsif
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tarkibi va o'ziga xos ta'mi..."
                  className="w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                  Rasm URL (ixtiyoriy)
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://... (bo'sh qoldirilsa avtomatik rasm qo'yiladi)"
                  className="w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>{editingItem ? 'O‘zgarishlarni saqlash' : 'Menyuga qo‘shish'}</span>
              </button>
            </form>
          )}

          <div className="space-y-2">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white dark:bg-[#18181D] border border-zinc-200/80 dark:border-zinc-800 p-2.5 flex items-center gap-3"
              >
                <div className="w-14 h-12 rounded-xl overflow-hidden shrink-0">
                  <DishVisual
                    image={item.image}
                    category={item.category}
                    alt={item.name}
                    className="w-full h-full"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-display font-semibold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 truncate">
                    {item.name}
                  </h4>
                  <p className="text-xs font-bold text-orange-600 dark:text-orange-400 tabular-nums mt-0.5">
                    {formatUZS(item.price)}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    aria-label={`${item.name} tahrirlash`}
                    className="h-10 w-10 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 flex items-center justify-center hover:text-orange-500 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProduct(item.id)}
                    aria-label={`${item.name} o'chirish`}
                    className="h-10 w-10 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 flex items-center justify-center hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {adminTab === 'orders' && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#18181D] border border-zinc-200 dark:border-zinc-800 p-8 text-center">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Hozircha kiruvchi buyurtmalar yo‘q
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Mijoz savatchadan buyurtma berganda bu yerda darhol paydo bo‘ladi.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl bg-white dark:bg-[#18181D] border border-zinc-200/80 dark:border-zinc-800 p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display font-bold text-sm text-zinc-900 dark:text-zinc-50 tabular-nums">
                      #{order.id} · {formatUZS(order.total)}
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {order.phone} · {order.address}
                    </p>
                  </div>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums shrink-0">
                    {new Date(order.createdAt).toLocaleTimeString('uz-UZ', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <div className="text-xs text-zinc-700 dark:text-zinc-300 space-y-0.5">
                  {order.items.map((ci) => (
                    <div key={ci.key} className="truncate">
                      <strong className="tabular-nums">{ci.quantity}x</strong> {ci.item.name}
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-zinc-200/70 dark:border-zinc-800 grid grid-cols-3 gap-1.5">
                  {STATUS_OPTIONS.map((opt) => {
                    const active = order.status === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateOrderStatus(order.id, opt.id)}
                        className={`min-h-[36px] px-2 py-1.5 rounded-xl text-[11px] font-semibold transition-colors truncate ${
                          active
                            ? 'bg-orange-500 text-white'
                            : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
