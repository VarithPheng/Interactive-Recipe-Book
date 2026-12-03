// Site footer with brand, quick links, and connect section.
import { Link } from 'react-router-dom'
import { GitBranchIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const linkClass = cn(
  'text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-md px-2 py-1',
)

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border mt-auto">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Main columns */}
        <div className="grid grid-cols-1 gap-6 py-8 sm:grid-cols-3 sm:gap-8">
          {/* Brand */}
          <div>
            <Link
              to="/"
              className="font-heading text-lg font-semibold tracking-tight text-foreground"
            >
              Recipe Book
            </Link>
            <p className="mt-2 text-xs text-muted-foreground/60 leading-relaxed">
              A curated collection of recipes from around the world.
              Discover, share, and save your favorite dishes.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Links
            </h3>
            <nav aria-label="Footer" className="mt-2 flex flex-col gap-1.5">
              <Link to="/" className={linkClass}>Browse Recipes</Link>
              <Link to="/favorites" className={linkClass}>Favorites</Link>
              <Link to="/shopping-list" className={linkClass}>Shopping List</Link>
            </nav>
          </div>

          {/* Connect */}
          <div>
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Connect
            </h3>
            <div className="mt-2 flex flex-col gap-1.5">
              <a
                href="https://github.com/VarithPheng/Interactive-Recipe-Book"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-md px-2 py-1"
              >
                <GitBranchIcon className="h-4 w-4" aria-hidden="true" />
                GitHub
              </a>
              <Link
                to="/recipes/new"
                className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-md px-2 py-1"
              >
                <span aria-hidden="true" className="text-base leading-none">+</span>
                Submit a Recipe
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex items-center justify-between border-t border-border/60 px-0 py-4">
          <p className="text-xs text-muted-foreground/60">
            &copy; {currentYear} Recipe Book. All rights reserved.
          </p>
          <a
            href="#"
            className="flex items-center gap-1 text-xs text-muted-foreground/60 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-md px-2 py-1"
            aria-label="Back to top"
          >
            <span aria-hidden="true" className="text-sm leading-none">&uarr;</span>
            <span className="hidden sm:inline">Top</span>
          </a>
        </div>
      </div>
    </footer>
  )
}