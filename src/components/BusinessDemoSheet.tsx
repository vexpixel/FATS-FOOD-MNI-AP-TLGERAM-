import { useState } from 'react';
import { CheckCircle2, CreditCard, Send, Smartphone, X, Zap } from 'lucide-react';

interface BusinessDemoSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BusinessDemoSheet({ isOpen, onClose }: BusinessDemoSheetProps) {
  const [businessName, setBusinessName] = useState('');
  const [contactPhone, setContactPhone] = useState('+998 ');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (businessName.trim().length < 2) {
      setError('Kafe yoki restoran nomini kiriting.');
      return;
    }
    if (contactPhone.replace(/\D/g, '').length < 12) {
      setError('Aloqa uchun telefon raqamingizni kiriting.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setBusinessName('');
    setContactPhone('+998 ');
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-sheet-title"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-[480px] max-h-[90dvh] flex flex-col rounded-t-3xl bg-white dark:bg-[#141418] border-t border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        </div>

        <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <h2
            id="demo-sheet-title"
            className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50"
          >
            O‘z biznesingiz uchun Telegram Mini App
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Yopish"
            className="h-10 w-10 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-4">
          {submitted ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
                So‘rovingiz qabul qilindi
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xs mx-auto">
                <strong className="text-zinc-900 dark:text-zinc-100">{businessName}</strong> uchun
                shaxsiy demo menyu tayyorlash bo‘yicha tez orada{' '}
                <span className="tabular-nums">{contactPhone}</span> raqamiga bog‘lanamiz.
              </p>
              <button
                type="button"
                onClick={resetAndClose}
                className="mt-2 h-11 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors"
              >
                Demoga qaytish
              </button>
            </div>
          ) : (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-orange-500/15 via-amber-500/10 to-transparent border border-orange-500/25 p-4">
                <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                  Kafe, fast-food va restoranlar uchun tayyor yechim
                </p>
                <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  Mijozlaringiz ilova yuklab olmasdan, to‘g‘ridan-to‘g‘ri Telegram ichida
                  taom tanlaydi va 30 soniyada buyurtma beradi.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800">
                  <div className="w-9 h-9 rounded-lg bg-orange-500/12 text-orange-500 flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Ilova yuklash shart emas
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Barcha menyu va savatcha Telegram bot ichida bir zumda ochiladi.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800">
                  <div className="w-9 h-9 rounded-lg bg-orange-500/12 text-orange-500 flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Operator va oshxonaga tezkor chek
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Har bir buyurtma manzil va telefon bilan Telegram guruhga darhol tushadi.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800">
                  <div className="w-9 h-9 rounded-lg bg-orange-500/12 text-orange-500 flex items-center justify-center shrink-0">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Brendingizga mos dizayn va to‘lov
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Logotip, ranglar, Click/Payme va UZS narxlar sizning biznesingizga moslanadi.
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3 pt-1">
                <div>
                  <label
                    htmlFor="demo-business-name"
                    className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1"
                  >
                    Biznesingiz nomi
                  </label>
                  <input
                    id="demo-business-name"
                    type="text"
                    value={businessName}
                    onChange={(e) => {
                      setBusinessName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Masalan: Toshkent Burger House"
                    className="w-full h-11 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="demo-phone"
                    className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1"
                  >
                    Telefon raqamingiz
                  </label>
                  <input
                    id="demo-phone"
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => {
                      setContactPhone(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="+998 90 123 45 67"
                    className="w-full h-11 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 tabular-nums focus:outline-none focus:border-orange-500"
                  />
                </div>

                {error && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>Bepul demo so‘rash</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
