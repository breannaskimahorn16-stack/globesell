'use client'

import { useState } from 'react'
import { ArrowRight, Check, CircleHelp, ShieldCheck, Signal, Smartphone, Wifi, Zap } from 'lucide-react'
import { DemoCheckout } from '@/components/demo-checkout'
import type { PromoPlan } from '@/lib/promo'

export type { PromoPlan }

const categories = [
  { label: 'All offers', value: 'all' },
  { label: 'Go+ Promos', value: 'Go+' },
  { label: 'GoEXTRA', value: 'GoEXTRA' },
  { label: 'GoSURF', value: 'GoSURF' },
] as const

type StorefrontProps = { plans: PromoPlan[] }

export function Storefront({ plans }: StorefrontProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [selectedId, setSelectedId] = useState(plans[0]?.id ?? '')
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const visiblePlans = activeCategory === 'all' ? plans : plans.filter((plan) => plan.category === activeCategory)
  const selected = plans.find((plan) => plan.id === selectedId) ?? plans[0]

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="announcement" role="status">
        <span className="announcement-dot" /> Safe Payments with GCash <span className="announcement-divider">·</span>{' '}
        DEMO CHECKOUT
      </div>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Data Globe home">
          <span className="brand-mark">
            <Signal size={18} strokeWidth={2.5} />
          </span>
          <span>
            data<span className="brand-light">globe</span>
          </span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#promos">Data promos</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <a className="help-link" href="#help">
          <CircleHelp size={17} /> <span>Help</span>
        </a>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" /> GLOBE TELECOM DATA PROMOS
          </div>
          <h1>
            More data.
            <br />
            <span>Less gastos.</span>
          </h1>
          <p className="hero-lede">
            Your favorite prepaid bundles, with 25% off every package. Choose the data that fits your day.
          </p>
          <a className="hero-cta" href="#promos">
            Shop all promos <ArrowRight size={17} />
          </a>
          <div className="trust-row">
            <span>
              <Check size={15} /> 19 prepaid offers
            </span>
            <span>
              <ShieldCheck size={15} /> Safe Payments with GCash
            </span>
          </div>
        </div>
        <div className="hero-art" aria-label="Illustration of a mobile phone with a strong signal">
          <div className="signal-ring ring-one" />
          <div className="signal-ring ring-two" />
          <div className="phone">
            <div className="phone-speaker" />
            <div className="phone-screen">
              <span className="phone-brand">DG</span>
              <div className="signal-icon">
                <Signal size={34} strokeWidth={2.2} />
              </div>
              <span className="phone-label">YOU&apos;RE CONNECTED</span>
              <div className="phone-bars">
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="phone-data">
                <strong>25% OFF</strong>
                <span>all data packages</span>
              </div>
            </div>
            <div className="phone-button" />
          </div>
          <div className="float-chip chip-top">
            <Zap size={15} fill="currentColor" /> Save on every load
          </div>
          <div className="float-chip chip-bottom">
            <Wifi size={16} /> More data, less gastos
          </div>
        </div>
      </section>

      <section className="plans-section" id="promos">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" /> FIND YOUR NEXT TOP-UP
            </div>
            <h2>Pick your data promo.</h2>
          </div>
          <span className="plan-caption">
            <span className="discount-pill">25% OFF</span> Seller-listed offers
          </span>
        </div>
        <div className="category-tabs" role="group" aria-label="Filter data promos">
          {categories.map((category) => (
            <button
              key={category.value}
              className={`category-tab ${activeCategory === category.value ? 'category-tab-active' : ''}`}
              onClick={() => setActiveCategory(category.value)}
              aria-pressed={activeCategory === category.value}
            >
              {category.label}
              <span>
                {category.value === 'all'
                  ? plans.length
                  : plans.filter((plan) => plan.category === category.value).length}
              </span>
            </button>
          ))}
        </div>
        <div className="plans-grid">
          {visiblePlans.map((plan) => (
            <article className="plan-card" key={plan.id}>
              <div className="plan-top">
                <span className="plan-icon">
                  <Wifi size={19} />
                </span>
                <span className="plan-validity">{plan.validity}</span>
              </div>
              <span className="plan-category">{plan.category} PROMO</span>
              <h3>{plan.name}</h3>
              <div className="plan-amount">{plan.data}</div>
              <p className="plan-detail">All-access data</p>
              <div className="plan-bottom">
                <div className="price-stack">
                  <span className="original-price">₱{plan.originalPrice}</span>
                  <p className="plan-price">
                    <span>₱</span>
                    {plan.price}
                  </p>
                </div>
                <button
                  className="select-button"
                  onClick={() => {
                    setSelectedId(plan.id)
                    setCheckoutOpen(true)
                  }}
                >
                  Choose <ArrowRight size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
        <p className="fine-print">
          Offer names, data amounts, and discounted prices are supplied by the seller. Checkout uses a simulated
          GCash demo flow only.
        </p>
      </section>

      <section className="steps-section" id="how-it-works">
        <div className="steps-heading">
          <div className="eyebrow">
            <span className="eyebrow-line" /> SIMPLE FROM START TO LOAD
          </div>
          <h2>Top up in a few easy steps.</h2>
        </div>
        <div className="steps-grid">
          <div className="step">
            <span className="step-icon">
              <Smartphone size={20} />
            </span>
            <div>
              <h3>Pick a data promo</h3>
              <p>Choose the bundle that suits your day.</p>
            </div>
          </div>
          <div className="step">
            <span className="step-icon">
              <ShieldCheck size={20} />
            </span>
            <div>
              <h3>Try the GCash demo</h3>
              <p>Select GCash, enter demo details, and verify with test code 123456.</p>
            </div>
          </div>
          <div className="step">
            <span className="step-icon">
              <Signal size={20} />
            </span>
            <div>
              <h3>Confirm the demo order</h3>
              <p>Place a simulated order — no live payment is taken.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer" id="help">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark">
            <Signal size={16} strokeWidth={2.5} />
          </span>
          <span>
            data<span className="brand-light">globe</span>
          </span>
        </a>
        <p>
          Independent prepaid top-up demo storefront. Not affiliated with Globe Telecom or GCash. Payment flow is
          simulated for demonstration only.
        </p>
        <span className="footer-safety">
          <ShieldCheck size={15} /> Demo PINs/codes never go to Telegram
        </span>
      </footer>

      {checkoutOpen && selected && (
        <DemoCheckout plan={selected} onClose={() => setCheckoutOpen(false)} />
      )}
    </main>
  )
}
