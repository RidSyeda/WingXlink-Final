import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/Button'

const plans = [
  {
    name: 'Talent',
    price: 'Free',
    description: 'Everything a working creative needs to be discovered and apply with confidence.',
    features: ['Full profile with portfolio, activity & credentials', 'Unlimited job & project applications', 'Application & pitched project tracking', 'Direct messaging with mutual connections'],
    cta: 'Join as Talent',
    to: '/join/talent',
    highlighted: false,
  },
  {
    name: 'Hiring Starter',
    price: '$79',
    period: '/month',
    description: 'For independent productions and small teams hiring on a rolling basis.',
    features: ['Up to 5 active job postings', 'Swipe-based Casting Review', 'Talent Pipeline management', 'Standard support'],
    cta: 'Post a Role',
    to: '/join/hiring-manager',
    highlighted: true,
  },
  {
    name: 'Hiring Studio',
    price: '$249',
    period: '/month',
    description: 'For studios and agencies running multiple productions at once.',
    features: ['Unlimited job & project postings', 'Allocate Capital for productions', 'Priority placement in Explore', 'Dedicated account support'],
    cta: 'Post a Role',
    to: '/join/hiring-manager',
    highlighted: false,
  },
]

export function Pricing() {
  return (
    <div className="container-page section-y">
      <div className="mx-auto max-w-2xl text-center">
        <span className="eyebrow">Pricing</span>
        <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Simple plans for talent and hiring teams</h1>
        <p className="mt-3 text-midnight/65">Free for talent, always. Hiring plans scale with how many productions you run.</p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={[
              'flex flex-col rounded-2xl p-8',
              plan.highlighted ? 'bg-midnight-gradient text-white shadow-panel' : 'card-surface',
            ].join(' ')}
          >
            <h2 className={['font-serif text-xl font-semibold', plan.highlighted ? 'text-white' : 'text-midnight-dark'].join(' ')}>{plan.name}</h2>
            <p className={['mt-2 text-sm', plan.highlighted ? 'text-white/70' : 'text-midnight/60'].join(' ')}>{plan.description}</p>
            <div className="mt-5 flex items-baseline gap-1">
              <span className={['font-serif text-4xl font-semibold', plan.highlighted ? 'text-white' : 'text-midnight-dark'].join(' ')}>{plan.price}</span>
              {plan.period && <span className={plan.highlighted ? 'text-white/60' : 'text-midnight/50'}>{plan.period}</span>}
            </div>
            <ul className="mt-6 flex-1 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm">
                  <Check size={16} className={['mt-0.5 shrink-0', plan.highlighted ? 'text-caramel' : 'text-luster-dark'].join(' ')} />
                  <span className={plan.highlighted ? 'text-white/85' : 'text-midnight-dark/85'}>{f}</span>
                </li>
              ))}
            </ul>
            <Link to={plan.to} className="mt-8">
              <Button variant={plan.highlighted ? 'primary' : 'secondary'} fullWidth>
                {plan.cta}
              </Button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
