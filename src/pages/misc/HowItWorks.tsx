import { Link } from 'react-router-dom'
import { CircleCheck } from 'lucide-react'
import { Button } from '@/components/ui/Button'

const talentSteps = [
  'Create a profile with your headline, discipline, and interests so your Home feed is personalised from day one.',
  'Browse standalone jobs and roles attached to full productions across the Explore page.',
  'Apply directly, submit a portfolio, or complete an audition workflow depending on the role.',
  'Track every application — Applied, Reviewing, Shortlisted, Call back, Hired or Rejected — from your Application Tracker.',
  'Pitch your own projects to attract funding, collaborators, and industry support.',
]

const hiringSteps = [
  'Create a production project, if needed, then post one or more job vacancies — standalone or linked to it.',
  'Review incoming applications with a swipe-based interface: Reject, Accept, Maybe, or Fast Track.',
  'Move accepted candidates through the Talent Pipeline — Shortlisted, Callback, Offer, Hired.',
  'Automatic notifications keep every candidate informed at each stage, reducing recruitment uncertainty.',
  'Discover pitched projects from talent and optionally support productions through Allocate Capital.',
]

export function HowItWorks() {
  return (
    <div className="container-page section-y">
      <div className="mx-auto max-w-2xl text-center">
        <span className="eyebrow">How It Works</span>
        <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Built for how creative recruitment actually happens</h1>
        <p className="mt-3 text-midnight/65">
          WingXLink follows the same rhythm as real casting and production work — from posting a role to a confirmed hire.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <div className="card-surface p-8">
          <span className="eyebrow bg-luster/10 px-3 py-1">For Talent</span>
          <h2 className="mt-3 font-serif text-2xl font-semibold text-midnight-dark">Find your next role</h2>
          <ul className="mt-6 space-y-4">
            {talentSteps.map((step) => (
              <li key={step} className="flex items-start gap-3">
                <CircleCheck size={18} className="mt-0.5 shrink-0 text-luster-dark" />
                <span className="text-sm leading-relaxed text-midnight-dark/85">{step}</span>
              </li>
            ))}
          </ul>
          <Link to="/join/talent" className="mt-6 inline-block">
            <Button variant="primary">Join as Talent</Button>
          </Link>
        </div>

        <div className="card-surface p-8">
          <span className="eyebrow bg-plum/10 px-3 py-1 text-plum-dark">For Hiring Managers</span>
          <h2 className="mt-3 font-serif text-2xl font-semibold text-midnight-dark">Find your next cast and crew</h2>
          <ul className="mt-6 space-y-4">
            {hiringSteps.map((step) => (
              <li key={step} className="flex items-start gap-3">
                <CircleCheck size={18} className="mt-0.5 shrink-0 text-plum-dark" />
                <span className="text-sm leading-relaxed text-midnight-dark/85">{step}</span>
              </li>
            ))}
          </ul>
          <Link to="/join/hiring-manager" className="mt-6 inline-block">
            <Button variant="secondary">Post a Role</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
