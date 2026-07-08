import type { ReactNode } from 'react'

interface PageHeroProps {
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  image?: { src: string; alt: string }
  actions?: ReactNode
}

export function PageHero({ eyebrow, title, description, image, actions }: PageHeroProps) {
  return (
    <div className="relative overflow-hidden bg-midnight pb-14 pt-14 sm:pb-16 sm:pt-16">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(circle at 15% 20%, rgba(164,192,193,0.35), transparent 55%), radial-gradient(circle at 85% 0%, rgba(225,116,38,0.18), transparent 45%)',
        }}
      />

      <div className={['container-page relative z-10 grid gap-10 items-center', image ? 'lg:grid-cols-2' : ''].join(' ')}>
        <div>
          <span className="eyebrow-pill">{eyebrow}</span>
          <h1 className="mt-4 text-3xl font-semibold text-white sm:text-4xl lg:text-[2.75rem]">{title}</h1>
          {description && <p className="mt-4 max-w-xl text-white/70">{description}</p>}
          {actions && <div className="mt-6 flex flex-wrap gap-3">{actions}</div>}
        </div>

        {image && (
          <div className="relative hidden lg:block">
            <div className="absolute -right-3 -top-3 h-full w-full rounded-3xl bg-luster/25" aria-hidden="true" />
            <div className="relative h-72 overflow-hidden rounded-3xl shadow-panel">
              <img src={image.src} alt={image.alt} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight-dark/60 via-transparent to-transparent" aria-hidden="true" />
            </div>
          </div>
        )}
      </div>

      <svg
        className="absolute inset-x-0 bottom-0 h-8 w-full text-white sm:h-10"
        viewBox="0 0 120 10"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polygon points="0,10 10,0 20,10 30,0 40,10 50,0 60,10 70,0 80,10 90,0 100,10 110,0 120,10 120,10 0,10" fill="currentColor" />
      </svg>
    </div>
  )
}
