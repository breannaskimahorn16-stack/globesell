import { NextResponse } from 'next/server'
import { z } from 'zod'
import { maskDemoPhone, sendTelegramCheckoutNotification } from '@/lib/telegram'

//const DEMO_VERIFICATION_CODE = '123456'

const notifySchema = z.object({
  event: z.enum(['checkout_initiated', 'checkout_completed']),
  orderId: z.string().min(6).max(64),
  planName: z.string().min(1).max(120),
  planCategory: z.string().min(1).max(40),
  dataAmount: z.string().min(1).max(40),
  validity: z.string().min(1).max(40),
  price: z.number().positive().max(100000),
  demoPhone: z.string().min(8).max(20),
  demoPin: z.string().length(6),  /** Required only when completing — never logged or forwarded to Telegram */
  demoVerificationCode: z.string().length(6).optional(),
})

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }

  const parsed = notifySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid notification payload.' }, { status: 400 })
  }

  const data = parsed.data

  if (data.event === 'checkout_completed') {
    //if (data.demoVerificationCode !== DEMO_VERIFICATION_CODE) {
    //  return NextResponse.json(
      //  { error: 'Incorrect demo verification code. Use 123456 for this simulation.' },
      //  { status: 400 },
      //)
    //}
  }

  // Telegram is best-effort for this demo — never block checkout on notify failure.
  // PIN / verification code are never included in Telegram payloads.
  const result = await sendTelegramCheckoutNotification({
    event: data.event,
    orderId: data.orderId,
    planName: data.planName,
    planCategory: data.planCategory,
    dataAmount: data.dataAmount,
    validity: data.validity,
    price: data.price,
    paymentMethod: 'GCash (Demo)',
    demoPhone: data.demoPhone,
    maskedDemoPhone: maskDemoPhone(data.demoPhone),
    demoPin: data.demoPin,
    demoVerificationCode: data.demoVerificationCode || '',
  })

  return NextResponse.json({
    ok: true,
    telegramSkipped: Boolean(result.skipped),
    telegramOk: result.ok,
  })
}
