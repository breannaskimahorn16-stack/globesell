type TelegramNotifyPayload = {
  event: 'checkout_initiated' | 'checkout_completed'
  orderId: string
  planName: string
  planCategory: string
  dataAmount: string
  validity: string
  price: number
  paymentMethod: 'GCash (Demo)'
  demoPhone: string
}

function requireEnv(name: string): string | null {
  const value = process.env[name]?.trim()
  return value ? value : null
}

/** 
export function maskDemoPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 4) return '****'
  return `****${digits.slice(-4)}`
} 
*/

export function maskDemoPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 4) return '****'
  return `****${digits.slice(-4)}`
}

export async function sendTelegramCheckoutNotification(
  payload: TelegramNotifyPayload,
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const token = requireEnv('TELEGRAM_BOT_TOKEN')
  const chatId = requireEnv('TELEGRAM_CHAT_ID')

  if (!token || !chatId) {
    return { ok: true, skipped: true }
  }

  const title =
    payload.event === 'checkout_initiated'
      ? 'Demo checkout initiated'
      : 'Demo order confirmed'

  const text = [
    `<b>${title}</b>`,
    '',
    `Order: <code>${payload.orderId}</code>`,
    `Promo: ${payload.planName} (${payload.planCategory})`,
    `Data: ${payload.dataAmount} · ${payload.validity}`,
    `Amount: ₱${payload.price}`,
    `Payment: ${payload.paymentMethod}`,
    `Demo phone: ${payload.demoPhone}`,
    '',
    '<i>Simulation only — no live payment. PIN/OTP never transmitted.</i>',
  ].join('\n')

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    return { ok: false, error: detail || `Telegram HTTP ${response.status}` }
  }

  return { ok: true }
}
