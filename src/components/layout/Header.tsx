import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Bell, LayoutDashboard, Menu, MessageCircle, X } from 'lucide-react'
import { Logo } from './Logo'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { useAuth } from '@/context/AuthContext'
import { useNotificationsStore } from '@/store/notificationsStore'

const marketingLinks = [
  { to: '/jobs', label: 'Find Jobs' },
  { to: '/network', label: 'Find Talent' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/jobs?tab=projects', label: 'Projects' },
  { to: '/pricing', label: 'Pricing' },
]

const talentAppLinks = [
  { to: '/home', label: 'Home' },
  { to: '/jobs', label: 'Explore' },
  { to: '/applications', label: 'Applications' },
  { to: '/network', label: 'Network' },
]

const hiringAppLinks = [
  { to: '/hiring/dashboard', label: 'Dashboard' },
  { to: '/hiring/review', label: 'Casting Review' },
  { to: '/hiring/pipeline', label: 'Pipeline' },
  { to: '/jobs', label: 'Explore' },
  { to: '/network', label: 'Network' },
]

const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-150',
    isActive
      ? 'bg-luster/10 text-luster-dark'
      : 'text-midnight-dark/80 hover:bg-midnight/5 hover:text-midnight-dark active:bg-midnight/10',
  ].join(' ')

export function Header() {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const appLinks = currentUser?.role === 'hiring-manager' ? hiringAppLinks : talentAppLinks
  const allNotifications = useNotificationsStore()
  const unreadCount = currentUser ? allNotifications.filter((n) => !n.read).length : 0

  async function handleLogout() {
    await logout()
    setMenuOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-midnight/8 bg-white/95 shadow-[0_1px_0_rgba(10,65,82,0.06),0_12px_24px_-20px_rgba(10,65,82,0.35)] backdrop-blur">
      <div className="container-page flex h-20 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {(currentUser ? appLinks : marketingLinks).map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClasses}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {currentUser ? (
            <>
              <Link
                to="/messages"
                aria-label="Messages"
                className="rounded-full p-2 text-midnight-dark/70 transition-colors duration-150 hover:bg-midnight/5 hover:text-midnight-dark active:bg-midnight/10"
              >
                <MessageCircle size={20} />
              </Link>
              <Link
                to="/notifications"
                aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
                className="relative rounded-full p-2 text-midnight-dark/70 transition-colors duration-150 hover:bg-midnight/5 hover:text-midnight-dark active:bg-midnight/10"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-luster px-1 text-[10px] font-bold leading-none text-white"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-colors duration-150 hover:bg-midnight/5 active:bg-midnight/10"
                >
                  <Avatar name={currentUser.fullName} size="sm" />
                  <span className="text-sm font-medium text-midnight-dark">{currentUser.fullName.split(' ')[0]}</span>
                </button>
                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-midnight/8 bg-white py-2 shadow-panel"
                  >
                    <Link role="menuitem" to={`/profile/${currentUser.id}`} onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-midnight-dark hover:bg-midnight/5">
                      View Profile
                    </Link>
                    {currentUser.role === 'talent' ? (
                      <>
                        <Link role="menuitem" to="/applications" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-midnight-dark hover:bg-midnight/5">
                          Application Tracker
                        </Link>
                        <Link role="menuitem" to="/pitched-projects/mine" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-midnight-dark hover:bg-midnight/5">
                          Pitched Projects
                        </Link>
                      </>
                    ) : (
                      <Link role="menuitem" to="/hiring/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-midnight-dark hover:bg-midnight/5">
                        <LayoutDashboard size={15} /> Dashboard
                      </Link>
                    )}
                    <Link role="menuitem" to="/verification" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-midnight-dark hover:bg-midnight/5">
                      Verification
                    </Link>
                    <hr className="my-2 border-midnight/8" />
                    <button role="menuitem" type="button" onClick={handleLogout} className="block w-full px-4 py-2 text-left text-sm text-plum hover:bg-plum/5">
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-midnight-dark/80 hover:text-midnight-dark">
                Sign In
              </Link>
              <Button variant="secondary" size="sm" onClick={() => navigate('/post-a-role')}>
                Post a Role
              </Button>
              <Button variant="primary" size="sm" onClick={() => navigate('/join/talent')}>
                Join as Talent
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-midnight-dark transition-colors duration-150 hover:bg-midnight/5 active:bg-midnight/10 lg:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div
        className={[
          'overflow-hidden bg-white transition-[max-height,opacity] duration-200 ease-out lg:hidden',
          mobileOpen ? 'max-h-[480px] border-t border-midnight/8 opacity-100' : 'max-h-0 border-t-0 opacity-0',
        ].join(' ')}
      >
        <div className="px-4 pb-4">
          <nav className="flex flex-col gap-1 pt-2" aria-label="Mobile">
            {(currentUser ? appLinks : marketingLinks).map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  ['rounded-lg px-3 py-2.5 text-sm font-medium', isActive ? 'bg-luster/10 text-luster-dark' : 'text-midnight-dark hover:bg-midnight/5'].join(' ')
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-2">
            {currentUser ? (
              <>
                <Link to={`/profile/${currentUser.id}`} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-midnight-dark hover:bg-midnight/5">
                  View Profile
                </Link>
                <Link to="/messages" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-midnight-dark hover:bg-midnight/5">
                  Messages
                </Link>
                <Link to="/notifications" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-midnight-dark hover:bg-midnight/5">
                  Notifications
                </Link>
                <button type="button" onClick={handleLogout} className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-plum hover:bg-plum/5">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-midnight-dark hover:bg-midnight/5">
                  Sign In
                </Link>
                <Button variant="secondary" size="sm" onClick={() => navigate('/post-a-role')}>
                  Post a Role
                </Button>
                <Button variant="primary" size="sm" onClick={() => navigate('/join/talent')}>
                  Join as Talent
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
