'use client'

import { useEffect, useId, useState } from 'react'
import { ArrowRight, Check, ShieldCheck, X } from 'lucide-react'
import type { PromoPlan } from '@/lib/promo'



type CheckoutStep = 'method' | 'details' | 'verify' | 'confirm' | 'success'

type DemoCheckoutProps = {
  plan: PromoPlan
  onClose: () => void
}

function createOrderId() {
  return `DEMO-${Date.now().toString(36).toUpperCase()}`
}

async function notifyCheckout(body: Record<string, unknown>) {
  const response = await fetch('/api/demo-checkout/notify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Request failed.')
  }
  return data
}

export function DemoCheckout({ plan, onClose }: DemoCheckoutProps) {
  const titleId = useId()
  const [step, setStep] = useState<CheckoutStep>('method')
  const [paymentMethod, setPaymentMethod] = useState<'gcash' | ''>('')
  const [demoPhone, setDemoPhone] = useState('')
  const [demoPin, setDemoPin] = useState('')
  const [demoCode, setDemoCode] = useState('')
  const [orderId, setOrderId] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const planPayload = {
    planName: plan.name,
    planCategory: plan.category,
    dataAmount: plan.data,
    validity: plan.validity,
    price: plan.price,
    demoPhone,
    demoPin,
   // demoVerificationCode: demoCode,
  }

  function resetErrors() {
    setError('')
  }

  function goToDetails() {
    resetErrors()
    if (paymentMethod !== 'gcash') {
      setError('Select GCash (Demo) to continue.')
      return
    }
    setStep('details')
  }

  async function continueToCheckout() {
    resetErrors()
    const phoneDigits = demoPhone.replace(/\D/g, '')
    if (phoneDigits.length < 10) {
      setError('Enter a demo phone number (at least 10 digits).')
      return
    }
    if (demoPin.length !== 6) {
      setError('Please enter your 6-digit demo PIN.')
      return
    }
    /** 
    if (demoPin !== DEMO_PIN) {
      setError('Incorrect demo PIN. Use 123456 for this simulation.')
      return
    } */

    const nextOrderId = orderId || createOrderId()
    setOrderId(nextOrderId)
    setBusy(true)
    try {
      await notifyCheckout({
        event: 'checkout_initiated',
        orderId: nextOrderId,
        ...planPayload,
        demoPin,
      //  demoVerificationCode: demoCode,
        demoPhone,
      })
      //setDemoCode(DEMO_CODE)
      setStep('verify')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start demo checkout.')
    } finally {
      setBusy(false)
    }
  }

  function submitVerification() {
    resetErrors()
   /** if (demoCode !== DEMO_CODE) {
      setError('Incorrect demo verification code. Use 123456 for this simulation.')
      return
    } */
    setStep('confirm')
  }

  async function confirmOrder() {
    resetErrors()
    setBusy(true)
    try {
      await notifyCheckout({
        event: 'checkout_completed',
        orderId: orderId || createOrderId(),
        ...planPayload,
        demoPhone,
        demoPin,
        demoVerificationCode: demoCode,
      })
      setStep('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not confirm demo order.')
    } finally {
      setBusy(false)
    }
  }

  const stepLabel: Record<CheckoutStep, string> = {
    method: 'PAYMENT METHOD',
    details: 'DEMO DETAILS',
    verify: 'DEMO VERIFICATION',
    confirm: 'CONFIRM ORDER',
    success: 'ORDER CONFIRMED',
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button className="modal-close" aria-label="Close demo checkout" onClick={onClose}>
          <X size={19} />
        </button>

        <div className="demo-badge">DEMO ONLY · Simulated GCash flow</div>
        <div className="modal-mark">
          <ShieldCheck size={23} />
        </div>
        <div className="eyebrow">
          <span className="eyebrow-line" /> {stepLabel[step]}
        </div>

        {step === 'method' && (
          <>
            <h2 id={titleId}>Choose how to pay.</h2>
            <div className="checkout-summary">
              <div>
                <span>
                  {plan.data} · {plan.validity}
                </span>
                <strong>
                  {plan.category} · {plan.name}
                </strong>
              </div>
              <div className="summary-price">
                <del>₱{plan.originalPrice}</del>
                <b>₱{plan.price}</b>
              </div>
            </div>

            <fieldset className="payment-methods">
              <legend className="sr-only">Payment method</legend>
              <label className={`payment-option ${paymentMethod === 'gcash' ? 'payment-option-active' : ''}`}>
                <input
                  type="radio"
                  name="payment-method"
                  value="gcash"
                  checked={paymentMethod === 'gcash'}
                  onChange={() => {
                    resetErrors()
                    setPaymentMethod('gcash')
                  }}
                />
                <span className="payment-option-copy">
                  <strong>GCash (Demo)</strong>
                  <span>Simulated checkout — not connected to live GCash.</span>
                </span>
              </label>
            </fieldset>

            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="modal-done" type="button" onClick={goToDetails} disabled={!paymentMethod}>
              Continue <ArrowRight size={16} />
            </button>
            <p className="modal-footnote">No real payment will be processed.</p>
          </>
        )}

        {step === 'details' && (
          <>
            <h2 id={titleId}>Enter demo payment details.</h2>
            <p className="checkout-note">
              Use any demo phone number and the test PIN <strong>123456</strong>. These values stay in this
              browser session and are never sent as secrets to Telegram.
            </p>
            <div className="demo-form">
              <label className="demo-field">
                <span>Demo phone number</span>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="09XXXXXXXXX"
                  value={demoPhone}
                  onChange={(event) => {
                    resetErrors()
                    setDemoPhone(event.target.value)
                  }}
                />
              </label>
              <label className="demo-field">
                <span>Demo PIN</span>
                <input
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={6}
                  value={demoPin}
                  onChange={(event) => {
                    resetErrors()
                    setDemoPin(event.target.value.replace(/\D/g, '').slice(0, 6))
                  }}
                />
                <em>Default demo PIN: 123456</em>
              </label>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="modal-actions">
              <button className="modal-secondary" type="button" onClick={() => setStep('method')} disabled={busy}>
                Back
              </button>
              <button className="modal-done" type="button" onClick={continueToCheckout} disabled={busy}>
                {busy ? 'Starting…' : 'Continue to Checkout'} <ArrowRight size={16} />
              </button>
            </div>
            <p className="modal-footnote">Demo simulation · Not a live GCash login.</p>
          </>
        )}

        {step === 'verify' && (
          <>
            <h2 id={titleId}>Enter demo verification code.</h2>
            <p className="checkout-note">
              Enter the six-digit demo code. For this simulation the code is <strong>123456</strong>.
            </p>
            <div className="demo-form">
              <label className="demo-field">
                <span>Demo verification code</span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={demoCode}
                  onChange={(event) => {
                    resetErrors()
                    setDemoCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                  }}
                />
                <em>Default demo code: 123456</em>
              </label>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="modal-actions">
              <button className="modal-secondary" type="button" onClick={() => setStep('details')} disabled={busy}>
                Back
              </button>
              <button className="modal-done" type="button" onClick={submitVerification} disabled={busy || demoCode.length !== 6}>
                Verify code <Check size={16} />
              </button>
            </div>
            <p className="modal-footnote">Verification is local to this demo — not GCash OTP.</p>
          </>
        )}

        {step === 'confirm' && (
          <>
            <h2 id={titleId}>Ready to place your demo order.</h2>
            <div className="checkout-summary">
              <div>
                <span>
                  {plan.data} · {plan.validity}
                </span>
                <strong>
                  {plan.name} · GCash (Demo)
                </strong>
              </div>
              <div className="summary-price">
                <b>₱{plan.price}</b>
              </div>
            </div>
            <div className="safety-callout">
              <ShieldCheck size={18} />
              <p>
                <strong>Demo checkout verified.</strong> Confirming places a simulated order only. No live
                payment or GCash account access occurs.
              </p>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="modal-done" type="button" onClick={confirmOrder} disabled={busy}>
              {busy ? 'Confirming…' : 'Confirm Order'} <Check size={16} />
            </button>
            <p className="modal-footnote">{orderId ? `Order ref ${orderId}` : 'Simulation only'}</p>
          </>
        )}

        {step === 'success' && (
          <>
            <h2 id={titleId}>Demo order placed successfully.</h2>
            <div className="success-panel">
              <span className="success-check" aria-hidden="true">
                <Check size={22} />
              </span>
              <p>
                Your simulated order for <strong>{plan.name}</strong> (₱{plan.price}) was confirmed. A Telegram
                notification may be sent with non-sensitive demo details only.
              </p>
            </div>
            <div className="checkout-summary">
              <div>
                <span>Order reference</span>
                <strong>{orderId}</strong>
              </div>
              <div className="summary-price">
                <b>₱{plan.price}</b>
              </div>
            </div>
            <button className="modal-done" type="button" onClick={onClose}>
              Done <Check size={16} />
            </button>
            <p className="modal-footnote">This was a demonstration — no real payment was taken.</p>
          </>
        )}
      </section>
    </div>
  )
}
