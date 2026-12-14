import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Flame,
  Moon,
  Receipt,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import { AdminPanelView } from './components/AdminPanelView';
import { BusinessDemoSheet } from './components/BusinessDemoSheet';
import { CartDrawer } from './components/CartDrawer';
import { OrdersView } from './components/OrdersView';
import { ProductCard } from './components/ProductCard';
import { ProductDetailSheet } from './components/ProductDetailSheet';
import { SearchView } from './components/SearchView';
import { TelegramSettingsModal } from './components/TelegramSettingsModal';
import { CATEGORIES, CATEGORY_FALLBACK_IMAGES, MENU_ITEMS, formatUZS } from './data/menuData';
import type {
  BottomTab,
  CartItem,
  CategoryId,
  MenuItem,
  MenuItemAddon,
  OrderRecord,
  OrderStatus,
  TelegramConfig,
} from './types/menu';

const CART_STORAGE_KEY = 'bp_express_cart_v1';
const ORDERS_STORAGE_KEY = 'bp_express_orders_v1';
const THEME_STORAGE_KEY = 'bp_express_theme_v1';
const MENU_STORAGE_KEY = 'bp_express_menu_v1';
const TG_CONFIG_STORAGE_KEY = 'bp_express_tg_config_v1';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    try {
      const raw = localStorage.getItem(MENU_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MenuItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const defaultById = new Map(MENU_ITEMS.map((m) => [m.id, m]));
          return parsed.map((item) => {
            const def = defaultById.get(item.id);
            const resolvedImage =
              item.image || def?.image || CATEGORY_FALLBACK_IMAGES[item.category];
            return {
              ...item,
              image: resolvedImage,
            };
          });
        }
      }
      return MENU_ITEMS;
    } catch {
      return MENU_ITEMS;
    }
  });

  const [telegramConfig, setTelegramConfig] = useState<TelegramConfig>(() => {
    try {
      const raw = localStorage.getItem(TG_CONFIG_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as TelegramConfig) : { botToken: '', chatId: '' };
    } catch {
      return { botToken: '', chatId: '' };
    }
  });

  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [activeTab, setActiveTab] = useState<BottomTab>('menu');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));
    } catch {
      // ignore storage errors
    }
  }, [menuItems]);

  useEffect(() => {
    try {
      localStorage.setItem(TG_CONFIG_STORAGE_KEY, JSON.stringify(telegramConfig));
    } catch {
      // ignore storage errors
    }
  }, [telegramConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, ci) => sum + ci.quantity, 0),
    [cartItems],
  );

  const totalCartPrice = useMemo(
    () =>
      cartItems.reduce(
        (sum, ci) => sum + (ci.item.price + (ci.selectedAddon?.price ?? 0)) * ci.quantity,
        0,
      ),
    [cartItems],
  );

  const hasTelegramConnected = Boolean(
    telegramConfig.botToken.trim() && telegramConfig.chatId.trim(),
  );

  const getItemQuantity = (itemId: string) =>
    cartItems.reduce((sum, ci) => (ci.item.id === itemId ? sum + ci.quantity : sum), 0);

  const handleAddToCart = (
    item: MenuItem,
    quantity = 1,
    selectedAddon: MenuItemAddon | null = null,
    note?: string,
  ) => {
    const key = `${item.id}__${selectedAddon?.id ?? 'none'}__${note ?? ''}`;
    setCartItems((prev) => {
      const existing = prev.find((ci) => ci.key === key);
      if (existing) {
        return prev.map((ci) =>
          ci.key === key ? { ...ci, quantity: ci.quantity + quantity } : ci,
        );
      }
      return [...prev, { key, item, quantity, selectedAddon, note }];
    });
  };

  const handleQuickDecrement = (item: MenuItem) => {
    setCartItems((prev) => {
      const matchIndex = [...prev].reverse().findIndex((ci) => ci.item.id === item.id);
      if (matchIndex === -1) return prev;
      const actualIndex = prev.length - 1 - matchIndex;
      const target = prev[actualIndex];
      if (target.quantity <= 1) {
        return prev.filter((_, idx) => idx !== actualIndex);
      }
      return prev.map((ci, idx) =>
        idx === actualIndex ? { ...ci, quantity: ci.quantity - 1 } : ci,
      );
    });
  };

  const handleUpdateCartQuantity = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((ci) => (ci.key === key ? { ...ci, quantity: ci.quantity + delta } : ci))
        .filter((ci) => ci.quantity > 0),
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCartItems((prev) => prev.filter((ci) => ci.key !== key));
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
    );
  };

  const handleOrderConfirmed = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);

    const t1 = window.setTimeout(() => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id && o.status === 'accepted'
            ? { ...o, status: 'preparing' }
            : o,
        ),
      );
    }, 4000);

    const t2 = window.setTimeout(() => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id && o.status === 'preparing'
            ? { ...o, status: 'delivering' }
            : o,
        ),
      );
    }, 10000);

    timersRef.current.push(t1, t2);
  };

  const handleReorder = (order: OrderRecord) => {
    setCartItems(order.items);
    setIsCartOpen(true);
  };

  const handleAddProduct = (item: MenuItem) => {
    setMenuItems((prev) => [item, ...prev]);
  };

  const handleUpdateProduct = (updated: MenuItem) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  };

  const handleDeleteProduct = (id: string) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
    setCartItems((prev) => prev.filter((ci) => ci.item.id !== id));
  };

  const handleResetDefaultMenu = () => {
    setMenuItems(MENU_ITEMS);
  };

  const visibleSections = useMemo(() => {
    if (activeCategory === 'all') {
      return CATEGORIES.map((cat) => ({
        ...cat,
        items: menuItems.filter((item) => item.category === cat.id),
      })).filter((section) => section.items.length > 0);
    }
    const chosen = CATEGORIES.find((c) => c.id === activeCategory);
    if (!chosen) return [];
    return [
      {
        ...chosen,
        items: menuItems.filter((item) => item.category === chosen.id),
      },
    ];
  }, [activeCategory, menuItems]);

  return (
    <div className="min-h-dvh w-full bg-zinc-100 dark:bg-[#09090B] flex justify-center">
      <div className="relative w-full max-w-[480px] min-h-dvh flex flex-col bg-[#FAFAFA] dark:bg-[#0F0F12] sm:border-x sm:border-zinc-200/80 dark:sm:border-zinc-800/80 shadow-2xl shadow-black/10 dark:shadow-black/50">
        {/* Top Demo CTA Banner */}
        <button
          type="button"
          onClick={() => setIsDemoOpen(true)}
          className="w-full px-4 py-2 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 text-white text-xs font-semibold flex items-center justify-between gap-2 hover:brightness-105 active:brightness-95 transition-all shrink-0"
        >
          <span className="flex items-center gap-1.5 truncate">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Demo: O'z biznesingiz uchun shunday ilova</span>
          </span>
          <ArrowUpRight className="w-4 h-4 shrink-0" />
        </button>

        {/* Compact Sticky App Header */}
        <header className="sticky top-0 z-30 h-[54px] px-4 bg-[#FAFAFA]/90 dark:bg-[#0F0F12]/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-orange-500/25">
              <Flame className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-[15px] leading-tight text-zinc-900 dark:text-zinc-50 truncate">
                Burger &amp; Pizza Express
              </h1>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {hasTelegramConnected
                  ? 'Telegram Bot ulangan · 25–35 daq'
                  : 'Toshkent · 25–35 daq yetkazish'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              aria-label="Telegram Bot sozlamalari"
              title="Telegram Bot sozlamalari"
              className={`min-h-[40px] min-w-[40px] h-10 w-10 rounded-xl flex items-center justify-center transition-colors ${
                hasTelegramConnected
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25'
                  : 'bg-zinc-200/70 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Yorug‘ rejimga o‘tish' : 'Tungi rejimga o‘tish'}
              className="min-h-[40px] min-w-[40px] h-10 w-10 rounded-xl bg-zinc-200/70 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-200 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 pb-24">
          {activeTab === 'menu' && (
            <>
              {/* Category Tabs Bar */}
              <div className="px-4 pt-3 pb-2">
                <div
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
                  role="tablist"
                  aria-label="Taom toifalari"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === 'all'}
                    onClick={() => setActiveCategory('all')}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                      activeCategory === 'all'
                        ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/25'
                        : 'bg-white dark:bg-[#18181D] text-zinc-700 dark:text-zinc-300 border border-zinc-200/90 dark:border-zinc-800 hover:border-orange-500/40'
                    }`}
                  >
                    Hammasi
                  </button>
                  {CATEGORIES.map((cat) => {
                    const isSelected = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                          isSelected
                            ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/25'
                            : 'bg-white dark:bg-[#18181D] text-zinc-700 dark:text-zinc-300 border border-zinc-200/90 dark:border-zinc-800 hover:border-orange-500/40'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Product Sections Grid */}
              <div className="px-4 pt-2 space-y-6">
                {visibleSections.length === 0 ? (
                  <div className="rounded-2xl bg-white dark:bg-[#18181D] border border-zinc-200 dark:border-zinc-800 p-8 text-center">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Bu bo‘limda hozircha taom yo‘q
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Admin panel orqali yangi taom qo‘shishingiz mumkin.
                    </p>
                  </div>
                ) : (
                  visibleSections.map((section) => (
                    <section key={section.id} aria-labelledby={`cat-${section.id}`}>
                      <div className="flex items-baseline justify-between mb-3">
                        <h2
                          id={`cat-${section.id}`}
                          className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50"
                        >
                          {section.label}
                        </h2>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                          {section.items.length} ta
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {section.items.map((item) => (
                          <ProductCard
                            key={item.id}
                            item={item}
                            quantityInCart={getItemQuantity(item.id)}
                            onQuickAdd={(it) => handleAddToCart(it, 1)}
                            onDecrement={handleQuickDecrement}
                            onSelect={setSelectedItem}
                          />
                        ))}
                      </div>
                    </section>
                  ))
                )}
              </div>
            </>
          )}

          {activeTab === 'search' && (
            <SearchView
              menuItems={menuItems}
              cartItems={cartItems}
              onQuickAdd={(it) => handleAddToCart(it, 1)}
              onDecrement={handleQuickDecrement}
              onSelectItem={setSelectedItem}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              orders={orders}
              onReorder={handleReorder}
              onBrowseMenu={() => setActiveTab('menu')}
            />
          )}

          {activeTab === 'admin' && (
            <AdminPanelView
              isUnlocked={isAdminUnlocked}
              onUnlock={() => setIsAdminUnlocked(true)}
              onLock={() => setIsAdminUnlocked(false)}
              menuItems={menuItems}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onResetDefaultMenu={handleResetDefaultMenu}
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
            />
          )}
        </main>

        {/* Bottom Navigation Bar */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-40 h-[62px] bg-white/95 dark:bg-[#141418]/95 backdrop-blur-md border-t border-zinc-200/90 dark:border-zinc-800/90 px-1.5 grid grid-cols-5 items-center"
        >
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
              activeTab === 'menu'
                ? 'text-orange-500'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <UtensilsCrossed className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-tight">Menyu</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('search')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
              activeTab === 'search'
                ? 'text-orange-500'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Search className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-tight">Qidiruv</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
              activeTab === 'orders'
                ? 'text-orange-500'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Receipt className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-tight">Buyurtma</span>
            {orders.length > 0 && (
              <span className="absolute top-1.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-100 text-[10px] font-bold flex items-center justify-center tabular-nums">
                {orders.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
              activeTab === 'admin'
                ? 'text-orange-500'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-tight">Admin</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
              totalCartCount > 0
                ? 'text-orange-500'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-tight truncate max-w-[74px]">
              {totalCartCount > 0 ? formatUZS(totalCartPrice) : 'Savatcha'}
            </span>
            {totalCartCount > 0 && (
              <span className="absolute top-1 right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                {totalCartCount}
              </span>
            )}
          </button>
        </nav>

        {/* Modals / Bottom Sheets */}
        <ProductDetailSheet
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onAddToCart={handleAddToCart}
        />

        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cartItems={cartItems}
          orders={orders}
          telegramConfig={telegramConfig}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={() => setCartItems([])}
          onOrderConfirmed={handleOrderConfirmed}
          onViewOrders={() => setActiveTab('orders')}
        />

        <BusinessDemoSheet
          isOpen={isDemoOpen}
          onClose={() => setIsDemoOpen(false)}
        />

        <TelegramSettingsModal
          isOpen={isSettingsOpen}
          config={telegramConfig}
          onSave={setTelegramConfig}
          onClose={() => setIsSettingsOpen(false)}
        />
      </div>
    </div>
  );
}
