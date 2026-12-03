import { Link, useNavigate } from 'react-router-dom'
import { ArrowUpIcon, PlusIcon, ShuffleIcon } from 'lucide-react'
import { useRecipes } from '@/context/RecipesContext'
import { loadFormPage } from '@/lib/pages'

const CATEGORIES = [
  'Breakfast',
  'Main',
  'Soup',
  'Salad',
  'Dessert',
  'Snack',
  'Drink',
] as const

const actionClass =
  'inline-flex items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-40'

export function Footer() {
  const { items } = useRecipes()
  const navigate = useNavigate()
  const currentYear = new Date().getFullYear()
  const preloadForm = () => void loadFormPage()

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSurpriseMe = () => {
    if (items.length === 0) return
    const random = items[Math.floor(Math.random() * items.length)]
    navigate(`/recipes/${random.id}`)
    scrollToTop()
  }

  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {/* Column 1: Brand + Live Count */}
          <div className="space-y-3">
            <Link
              to="/"
              className="font-heading text-lg font-semibold tracking-tight text-primary"
            >
              Recipe Book
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Save, rate, scale servings, and turn your favorite dishes into an
              instant shopping list.
            </p>
            {items.length > 0 && (
              <p className="text-xs font-medium text-muted-foreground/80">
                {items.length} {items.length === 1 ? 'recipe' : 'recipes'} in
                the collection
              </p>
            )}
          </div>

          {/* Column 2: Browse by Category */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Categories
            </h3>
            <nav
              aria-label="Recipe categories"
              className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2"
            >
              {CATEGORIES.map((category) => (
                <Link
                  key={category}
                  to={`/?category=${encodeURIComponent(category)}`}
                  onClick={scrollToTop}
                  className="rounded-md text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {category}
                </Link>
              ))}
            </nav>
          </div>

          {/* Column 3: Quick Actions */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Quick Actions
            </h3>
            <div className="mt-3 flex flex-col items-start gap-2.5">
              <button
                type="button"
                onClick={handleSurpriseMe}
                disabled={items.length === 0}
                className={actionClass}
              >
                <ShuffleIcon className="h-4 w-4" aria-hidden="true" />
                Surprise me
              </button>

              <Link
                to="/recipes/new"
                onMouseEnter={preloadForm}
                onFocus={preloadForm}
                onClick={scrollToTop}
                className={actionClass}
              >
                <PlusIcon className="h-4 w-4" aria-hidden="true" />
                Add a recipe
              </Link>

              <button
                type="button"
                onClick={scrollToTop}
                className={actionClass}
              >
                <ArrowUpIcon className="h-4 w-4" aria-hidden="true" />
                Back to top
              </button>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-border/60 pt-6 text-xs text-muted-foreground/70 sm:flex-row">
          <p>&copy; {currentYear} Recipe Book</p>
          <a
            href="https://github.com/VarithPheng/Interactive-Recipe-Book"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-primary"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  )
}