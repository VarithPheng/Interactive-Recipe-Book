// One day of the meal plan as a row of the week list: day name, its planned meals, and a picker to add a recipe.
// Desktop: three columns (day | meals | picker), so an empty day stays one line and a busy day only grows its own row.
// Phones: the three parts stack. It only displays; every change goes back to the page through the on* callbacks.
// A day with meals can be collapsed to one line ("3 meals planned"): the day name is the toggle, and while
// collapsed the whole row is clickable, so a finished week fits on one screen.
import { Link } from 'react-router-dom'
import { ChevronDownIcon, MinusIcon, PlusIcon, XIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RecipePhoto } from '@/components/recipe/RecipePhoto'
import { RecipePicker } from './RecipePicker'
import { formatMinutes } from '@/lib/format'
import { DAYS, describeDay, type DayIndex, type PlannedRecipe } from '@/lib/meal-plan'
import type { Recipe } from '@/lib/types'
import { cn } from '@/lib/utils'

type Props = {
  day: DayIndex
  entries: PlannedRecipe[]
  recipes: Recipe[] // every recipe, sorted by title, for the add picker
  isToday: boolean
  collapsed: boolean // only honoured when the day has meals
  onToggle: () => void
  onAdd: (recipe: Recipe) => void
  onServings: (entry: PlannedRecipe, servings: number) => void
  onRemove: (entry: PlannedRecipe) => void
}

export function DayRow({ day, entries, recipes, isToday, collapsed, onToggle, onAdd, onServings, onRemove }: Props) {
  const name = DAYS[day]
  const details = describeDay(entries)
  const canCollapse = entries.length > 0
  const isCollapsed = canCollapse && collapsed
  const contentId = `day-${day}-meals`
  const count = `${entries.length} ${entries.length === 1 ? 'meal' : 'meals'} planned`

  return (
    <li
      aria-labelledby={`day-${day}`}
      aria-current={isToday ? 'date' : undefined}
      className={cn(
        'relative grid gap-3 p-4 md:grid-cols-[7rem_minmax(0,1fr)_12rem] lg:grid-cols-[10rem_minmax(0,1fr)_14rem] md:items-start md:gap-6',
        isToday && 'bg-muted/60',
        isCollapsed && 'gap-1 transition-colors hover:bg-muted/40',
      )}
    >
      <div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h2 id={`day-${day}`} className="font-heading text-lg leading-8 font-semibold">
            {canCollapse ? (
              <button
                type="button"
                aria-expanded={!isCollapsed}
                aria-controls={isCollapsed ? undefined : contentId}
                onClick={onToggle}
                className={cn(
                  'inline-flex items-center gap-1 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  // Collapsed: stretch the click target over the whole row.
                  isCollapsed && 'after:absolute after:inset-0',
                )}
              >
                {name}
                <ChevronDownIcon
                  aria-hidden="true"
                  className={cn('size-4 text-muted-foreground transition-transform', isCollapsed && '-rotate-90')}
                />
              </button>
            ) : (
              name
            )}
          </h2>
          {isToday && <Badge variant="secondary">Today</Badge>}
        </div>
        {details && !isCollapsed && <p className="text-xs text-muted-foreground">{details}</p>}
      </div>

      {isCollapsed ? (
        <p className="text-sm text-muted-foreground md:col-span-2 md:leading-8">{count}</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-muted-foreground md:leading-8">Nothing planned.</p>
      ) : (
        <ul id={contentId} className="grid gap-2 xl:grid-cols-2">
          {entries.map((entry) => (
            <MealItem
              key={entry.meal.id}
              entry={entry}
              day={name}
              onServings={(n) => onServings(entry, n)}
              onRemove={() => onRemove(entry)}
            />
          ))}
        </ul>
      )}

      {!isCollapsed && <RecipePicker recipes={recipes} dayName={name} onPick={onAdd} />}
    </li>
  )
}

type ItemProps = { entry: PlannedRecipe; day: string; onServings: (n: number) => void; onRemove: () => void }

function MealItem({ entry: { meal, recipe }, day, onServings, onRemove }: ItemProps) {
  const time = formatMinutes(recipe.prepMinutes)
  const set = (n: number) => onServings(Math.min(100, Math.max(1, n)))

  return (
    <li className="flex gap-3 rounded-md border border-border bg-card p-2">
      <RecipePhoto src={recipe.photoUrl} alt="" className="size-16 shrink-0 rounded" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-1">
          <Link
            to={`/recipes/${recipe.id}`}
            className="line-clamp-2 min-w-0 flex-1 pt-0.5 text-sm font-medium wrap-anywhere hover:underline"
          >
            {recipe.title}
          </Link>
          <Button
            variant="ghost"
            size="icon-sm"
            className="-mt-0.5 -mr-0.5 shrink-0"
            aria-label={`Remove ${recipe.title} from ${day}`}
            onClick={onRemove}
          >
            <XIcon aria-hidden="true" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          {recipe.category}
          {time && ` · ${time}`}
        </p>
        <div className="mt-1.5 flex items-center gap-2">
          <div
            role="group"
            aria-label={`Servings of ${recipe.title}`}
            className="inline-flex items-center rounded-md border border-border"
          >
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Fewer servings of ${recipe.title} on ${day}`}
              disabled={meal.servings <= 1}
              onClick={() => set(meal.servings - 1)}
            >
              <MinusIcon aria-hidden="true" />
            </Button>
            <output aria-live="polite" className="min-w-7 text-center text-sm font-medium tabular-nums">
              {meal.servings}
            </output>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`More servings of ${recipe.title} on ${day}`}
              disabled={meal.servings >= 100}
              onClick={() => set(meal.servings + 1)}
            >
              <PlusIcon aria-hidden="true" />
            </Button>
          </div>
          <span className="text-xs text-muted-foreground" aria-hidden="true">
            {meal.servings === 1 ? 'serving' : 'servings'}
          </span>
        </div>
      </div>
    </li>
  )
}
