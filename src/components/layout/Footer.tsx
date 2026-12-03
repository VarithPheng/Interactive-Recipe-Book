// Site footer with copyright, links, and a subtle top border matching the navbar.
import { Link } from 'react-router-dom'
import { HeartIcon, BookOpenIcon, GitBranchIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Footer() {
  const currentYear = new Date().getFullYear()

  const footerLinkClass = cn(
    'text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 rounded-md px-2 py-1',
  )

  return (
    <footer className="border-t border-border mt-auto">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          {/* Copyright and tagline */}
          <div className="flex flex-col items-center gap-1 text-center sm:items-start">
            <p className="text-sm text-muted-foreground">
              &copy; {currentYear} Recipe Book. Built for a university frontend course.
            </p>
            <p className="text-xs text-muted-foreground/70">
              A public recipe book where anyone can browse, add, and rate recipes.
            </p>
          </div>

          {/* Navigation links */}
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/about" className={footerLinkClass}>
              About
            </Link>
            <Link to="/favorites" className={footerLinkClass}>
              Favorites
            </Link>
            <Link to="/shopping-list" className={footerLinkClass}>
              Shopping List
            </Link>
          </nav>

          {/* Social/attribution icons */}
          <div className="flex items-center gap-3 text-muted-foreground/60" aria-label="Made with">
            <span className="flex items-center gap-1 text-xs" aria-label="Made with care">
              <HeartIcon className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
              Made with care
            </span>
            <span className="flex items-center gap-1 text-xs" aria-label="Recipe book">
              <BookOpenIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Recipe Book
            </span>
            <a
              href="https://github.com/VarithPheng/Interactive-Recipe-Book"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground/60 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 rounded-full p-1"
              aria-label="View on GitHub"
            >
              <GitBranchIcon className="h-4.5 w-4.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}