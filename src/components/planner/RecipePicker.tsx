// Searchable recipe picker for one day of the meal plan. The button opens a box with a search field:
// typing filters recipes by title or category; pick with the mouse, or with the arrow keys and Enter.
// Follows the ARIA combobox pattern: the field controls the list and points at the highlighted option,
// so focus stays in the field while screen readers announce the option.
import { useEffect, useId, useMemo, useState, type KeyboardEvent } from 'react'
import { PlusIcon, SearchIcon } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RecipePhoto } from '@/components/recipe/RecipePhoto'
import { formatMinutes } from '@/lib/format'
import type { Recipe } from '@/lib/types'
import { cn } from '@/lib/utils'

type Props = {
  recipes: Recipe[] // sorted by title
  dayName: string
  onPick: (recipe: Recipe) => void
}

export function RecipePicker({ recipes, dayName, onPick }: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const listId = useId()

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return recipes
    return recipes.filter((r) => r.title.toLowerCase().includes(q) || r.category.toLowerCase().includes(q))
  }, [recipes, query])

  const activeId = matches[active] ? `${listId}-${matches[active].id}` : undefined

  // Keep the highlighted option in view while moving through a long list with the arrow keys.
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  function changeOpen(next: boolean) {
    setOpen(next)
    if (!next) {
      setQuery('')
      setActive(0)
    }
  }

  function pick(recipe: Recipe) {
    onPick(recipe)
    changeOpen(false)
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, matches.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (matches[active]) pick(matches[active])
    } else if (e.key === 'Tab') {
      // Leave the picker like Escape does: close it and put focus back on its button.
      e.preventDefault()
      changeOpen(false)
    }
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={recipes.length === 0}
          aria-label={`Add a recipe to ${dayName}`}
          title={`Add a recipe to ${dayName}`}
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-expanded:bg-muted aria-expanded:text-foreground"
        >
          <PlusIcon className="size-4" aria-hidden="true" />
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" collisionPadding={16} className="w-80 max-w-[calc(100vw-2rem)] p-0">
        <div className="flex items-center gap-2 border-b border-border px-3">
          <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            role="combobox"
            aria-label={`Search recipes to add to ${dayName}`}
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeId}
            placeholder="Type to search recipes…"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            className="h-10 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <ul id={listId} role="listbox" aria-label="Recipes" className="max-h-72 overflow-y-auto p-1">
          {matches.map((recipe, i) => {
            const time = formatMinutes(recipe.prepMinutes)
            return (
              <li
                key={recipe.id}
                id={`${listId}-${recipe.id}`}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setActive(i)}
                onClick={() => pick(recipe)}
                className={cn(
                  'flex cursor-default items-center gap-2.5 rounded-md px-2 py-1.5 text-sm',
                  i === active && 'bg-accent text-accent-foreground',
                )}
              >
                <RecipePhoto src={recipe.photoUrl} alt="" className="size-9 shrink-0 rounded" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{recipe.title}</span>
                  <span className="block text-xs text-muted-foreground">
                    {recipe.category}
                    {time && ` · ${time}`}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
        {matches.length === 0 && (
          <p role="status" className="px-3 pb-3 text-sm text-muted-foreground">
            No recipes match "{query.trim()}".
          </p>
        )}
      </PopoverContent>
    </Popover>
  )
}
