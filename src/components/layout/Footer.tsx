import { Link } from 'react-router-dom'
import { Logo } from './Logo'

const columns = [
  {
    title: 'Talent',
    links: [
      { to: '/join/talent', label: 'Join as Talent' },
      { to: '/jobs', label: 'Browse Creative Jobs' },
      { to: '/applications', label: 'Application Tracker' },
      { to: '/pitched-projects/mine', label: 'Pitch a Project' },
    ],
  },
  {
    title: 'Hiring',
    links: [
      { to: '/join/hiring-manager', label: 'Join as Hiring Manager' },
      { to: '/post-a-role', label: 'Post a Role' },
      { to: '/hiring/dashboard', label: 'Hiring Dashboard' },
      { to: '/network', label: 'Discover Creatives' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { to: '/how-it-works', label: 'How It Works' },
      { to: '/pricing', label: 'Pricing' },
      { to: '/jobs?tab=projects', label: 'Projects' },
      { to: '/verification', label: 'Verification' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="bg-midnight-dark text-white/80">
      <div className="container-page grid gap-10 py-16 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        <div className="md:col-span-3 lg:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
            WingXLink connects creative talent with hiring managers, casting directors, producers and project
            creators — built for the way the creative industry actually works.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-caramel">{col.title}</h3>
            <ul className="mt-4 space-y-3">
              {col.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-white/65 transition-colors duration-150 hover:text-white active:text-caramel"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-xs text-white/45 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} WingXLink. All rights reserved.</p>
          <p>Identity verification shown is a frontend demonstration and does not process real documents.</p>
        </div>
      </div>
    </footer>
  )
}
