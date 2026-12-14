import { useEffect, useState } from 'react';
import { Bot, CheckCircle2, Eye, EyeOff, Send, Trash2, X } from 'lucide-react';
import type { TelegramConfig } from '../types/menu';
import { sendTestTelegramMessage } from '../utils/telegram';

interface TelegramSettingsModalProps {
  isOpen: boolean;
  config: TelegramConfig;
  onSave: (config: TelegramConfig) => void;
  onClose: () => void;
}

export function TelegramSettingsModal({
  isOpen,
  config,
  onSave,
  onClose,
}: TelegramSettingsModalProps) {
  const [botToken, setBotToken] = useState(config.botToken);
  const [chatId, setChatId] = useState(config.chatId);
  const [showToken, setShowToken] = useState(false);
  const [testing, setTesting] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setBotToken(config.botToken);
      setChatId(config.chatId);
      setStatusFeedback(null);
    }
  }, [isOpen, config]);

  if (!isOpen) return null;

  const isConfigured = Boolean(botToken.trim() && chatId.trim());

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ botToken: botToken.trim(), chatId: chatId.trim() });
    setStatusFeedback({
      type: 'success',
      text:
        botToken.trim() && chatId.trim()
          ? 'Sozlamalar saqlandi. Buyurtmalar endi Telegram botingizga yuboriladi.'
          : 'Demo rejim faollashtirildi.',
    });
  };

  const handleTest = async () => {
    setTesting(true);
    setStatusFeedback(null);
    const result = await sendTestTelegramMessage({ botToken, chatId });
    setTesting(false);
    if (result.ok) {
      onSave({ botToken: botToken.trim(), chatId: chatId.trim() });
      setStatusFeedback({
        type: 'success',
        text: 'Test xabar Telegram chatga muvaffaqiyatli yuborildi!',
      });
    } else {
      setStatusFeedback({
        type: 'error',
        text: result.error || 'Xabar yuborib bo‘lmadi.',
      });
    }
  };

  const handleResetDemo = () => {
    setBotToken('');
    setChatId('');
    onSave({ botToken: '', chatId: '' });
    setStatusFeedback({
      type: 'success',
      text: 'Token tozalandi. Ilova Demo rejimida ishlaydi.',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tg-settings-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[480px] max-h-[90dvh] flex flex-col rounded-t-3xl bg-white dark:bg-[#141418] border-t border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        </div>

        <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-orange-500" />
            <h2
              id="tg-settings-title"
              className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50"
            >
              Telegram Bot Sozlamalari
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="h-10 w-10 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="overflow-y-auto p-4 space-y-4">
          <div
            className={`rounded-2xl border p-3.5 text-xs leading-relaxed ${
              isConfigured
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-800 dark:text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/25 text-amber-800 dark:text-amber-300'
            }`}
          >
            <p className="font-semibold">
              {isConfigured
                ? 'Haqiqiy Telegram Bot ulangan'
                : 'Hozircha Demo rejim faol'}
            </p>
            <p className="mt-1 opacity-90">
              {isConfigured
                ? 'Mijoz "Buyurtma berish" tugmasini bosganda chek to‘g‘ridan-to‘g‘ri ko‘rsatilgan Telegram chatga boradi.'
                : 'Token kiritilmasa, buyurtmalar Demo rejimda ishlaydi. Haqiqiy qabul uchun @BotFather tokeni va Admin Chat ID kiriting.'}
            </p>
          </div>

          <div>
            <label
              htmlFor="tg-bot-token"
              className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5"
            >
              Telegram Bot Token (@BotFather)
            </label>
            <div className="relative">
              <input
                id="tg-bot-token"
                type={showToken ? 'text' : 'password'}
                value={botToken}
                onChange={(e) => setBotToken(e.target.value)}
                placeholder="1234567890:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw"
                autoComplete="off"
                className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-orange-500"
              />
              <button
                type="button"
                onClick={() => setShowToken((s) => !s)}
                aria-label={showToken ? 'Tokenni yashirish' : 'Tokenni ko‘rsatish'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg flex items-center justify-center text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              >
                {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="tg-chat-id"
              className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5"
            >
              Admin Chat ID (yoki Guruh ID)
            </label>
            <input
              id="tg-chat-id"
              type="text"
              value={chatId}
              onChange={(e) => setChatId(e.target.value)}
              placeholder="Masalan: 123456789 yoki -1001987654321"
              autoComplete="off"
              className="w-full h-11 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 tabular-nums placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-orange-500"
            />
            <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              Shaxsiy ID olish uchun Telegramda @userinfobot ga yozing va botingizga /start bosing.
            </p>
          </div>

          {statusFeedback && (
            <div
              role="status"
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium flex items-start gap-2 ${
                statusFeedback.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
              }`}
            >
              {statusFeedback.type === 'success' && (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{statusFeedback.text}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={testing || !isConfigured}
              onClick={handleTest}
              className="h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-45 disabled:pointer-events-none transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{testing ? 'Yuborilmoqda...' : 'Test xabar'}</span>
            </button>

            <button
              type="submit"
              className="h-11 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-display font-semibold transition-colors"
            >
              Saqlash
            </button>
          </div>

          {(config.botToken || config.chatId) && (
            <button
              type="button"
              onClick={handleResetDemo}
              className="w-full h-10 rounded-xl text-xs font-medium text-zinc-500 hover:text-rose-500 dark:text-zinc-400 dark:hover:text-rose-400 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Tokenni o‘chirish (Demo rejimga qaytish)</span>
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
