import { formatUZS } from '../data/menuData';
import type { OrderRecord, TelegramConfig } from '../types/menu';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function formatOrderReceiptText(order: OrderRecord): string {
  const lines = [
    `Burger & Pizza Express — Buyurtma #${order.id}`,
    `Vaqt: ${new Date(order.createdAt).toLocaleString('uz-UZ')}`,
    '------------------------',
    ...order.items.map((ci) => {
      const unitPrice = ci.item.price + (ci.selectedAddon?.price ?? 0);
      const addonPart = ci.selectedAddon ? ` (+${ci.selectedAddon.label})` : '';
      const notePart = ci.note ? ` [${ci.note}]` : '';
      return `${ci.quantity}x ${ci.item.name}${addonPart}${notePart} — ${formatUZS(unitPrice * ci.quantity)}`;
    }),
    '------------------------',
    `Yetkazib berish: ${order.deliveryFee === 0 ? 'Bepul' : formatUZS(order.deliveryFee)}`,
    `Jami summa: ${formatUZS(order.total)}`,
    `Telefon: ${order.phone}`,
    `Manzil: ${order.address}`,
    `To'lov: ${order.paymentMethod === 'cash' ? 'Naqd pul' : 'Click / Payme'}`,
  ];
  return lines.join('\n');
}

function buildTelegramHtmlMessage(order: OrderRecord): string {
  const itemLines = order.items
    .map((ci) => {
      const unitPrice = ci.item.price + (ci.selectedAddon?.price ?? 0);
      const addonPart = ci.selectedAddon
        ? ` <i>(+${escapeHtml(ci.selectedAddon.label)})</i>`
        : '';
      const notePart = ci.note ? `\n   Izoh: ${escapeHtml(ci.note)}` : '';
      return `• <b>${ci.quantity}x ${escapeHtml(ci.item.name)}</b>${addonPart} — ${escapeHtml(formatUZS(unitPrice * ci.quantity))}${notePart}`;
    })
    .join('\n');

  const paymentLabel = order.paymentMethod === 'cash' ? 'Naqd pul' : 'Click / Payme';
  const deliveryLabel = order.deliveryFee === 0 ? 'Bepul' : formatUZS(order.deliveryFee);

  return [
    `🍔 <b>Yangi buyurtma #${escapeHtml(order.id)}</b>`,
    '',
    itemLines,
    '',
    `🚚 Yetkazib berish: ${escapeHtml(deliveryLabel)}`,
    `💰 <b>Jami summa: ${escapeHtml(formatUZS(order.total))}</b>`,
    '',
    `📞 Telefon: <code>${escapeHtml(order.phone)}</code>`,
    `📍 Manzil: ${escapeHtml(order.address)}`,
    `💳 To'lov usuli: ${escapeHtml(paymentLabel)}`,
  ].join('\n');
}

export interface TelegramSendResult {
  mode: 'telegram' | 'demo' | 'error';
  error?: string;
}

export async function sendOrderToTelegram(
  order: OrderRecord,
  config: TelegramConfig,
): Promise<TelegramSendResult> {
  const token = config.botToken.trim();
  const chatId = config.chatId.trim();

  if (!token || !chatId) {
    return { mode: 'demo' };
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: buildTelegramHtmlMessage(order),
          parse_mode: 'HTML',
        }),
      },
    );

    const payload = (await response.json().catch(() => null)) as
      | { ok?: boolean; description?: string }
      | null;

    if (!response.ok || !payload?.ok) {
      return {
        mode: 'error',
        error: payload?.description || `Telegram API xatoligi (${response.status})`,
      };
    }

    return { mode: 'telegram' };
  } catch (err) {
    return {
      mode: 'error',
      error: err instanceof Error ? err.message : "Tarmoq xatoligi yuz berdi",
    };
  }
}

export async function sendTestTelegramMessage(
  config: TelegramConfig,
): Promise<{ ok: boolean; error?: string }> {
  const token = config.botToken.trim();
  const chatId = config.chatId.trim();

  if (!token || !chatId) {
    return { ok: false, error: 'Bot Token va Chat ID ikkalasi ham kiritilishi shart.' };
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: '✅ <b>Burger & Pizza Express</b> ulanishi muvaffaqiyatli tekshirildi! Endi mijoz buyurtmalari shu chatga keladi.',
          parse_mode: 'HTML',
        }),
      },
    );

    const payload = (await response.json().catch(() => null)) as
      | { ok?: boolean; description?: string }
      | null;

    if (!response.ok || !payload?.ok) {
      return {
        ok: false,
        error: payload?.description || `Telegram API xatoligi (${response.status})`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Telegram serveriga ulanib bo'lmadi",
    };
  }
}
