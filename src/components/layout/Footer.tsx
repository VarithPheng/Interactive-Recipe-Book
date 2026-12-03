// Site footer with brand and quick links only.
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

const linkClass = cn(
  'text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-md px-2 py-1',
)

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border mt-auto">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Single centered content block */}
        <div className="flex flex-col items-center gap-4 py-8 sm:flex-row">
          <Link
            to="/"
            className="font-heading text-base font-semibold tracking-tight text-primary"
          >
            Recipe Book
          </Link>

          <nav aria-label="Footer" className="flex gap-4 sm:gap-6">
            <Link to="/" className={linkClass}>Browse Recipes</Link>
            <Link to="/favorites" className={linkClass}>Favorites</Link>
            <Link to="/shopping-list" className={linkClass}>Shopping List</Link>
          </nav>

          <p className="text-xs text-muted-foreground/60">
            &copy; {currentYear} Recipe Book
          </p>
        </div>
      </div>
    </footer>
  )
}