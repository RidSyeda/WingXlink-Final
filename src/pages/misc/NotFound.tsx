import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="font-serif text-6xl font-semibold text-luster">404</p>
      <h1 className="mt-3 font-serif text-2xl font-semibold text-midnight-dark">Page not found</h1>
      <p className="mt-2 max-w-sm text-midnight/60">The page you're looking for doesn't exist or may have moved.</p>
      <Link to="/" className="mt-6">
        <Button variant="primary">Back to Home</Button>
      </Link>
    </div>
  )
}
