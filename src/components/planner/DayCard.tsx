// One day of the meal plan: its planned meals (with servings and remove) and a picker to add another recipe.
import { Link } from 'react-router-dom'
import { ClockIcon, MinusIcon, PlusIcon, XIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RecipePhoto } from '@/components/recipe/RecipePhoto'
import { DAYS, useMealPlan, type DayIndex, type PlannedMeal } from '@/context/MealPlanContext'
import { formatMinutes } from '@/lib/format'
import type { Recipe } from '@/lib/types'
import { cn } from '@/lib/utils'

export type PlannedRecipe = { meal: PlannedMeal; recipe: Recipe }

type Props = {
  day: DayIndex
  entries: PlannedRecipe[]
  recipes: Recipe[] // every recipe, sorted by title, for the add picker
  isToday: boolean
  onRemove: (entry: PlannedRecipe) => void
}

export function DayCard({ day, entries, recipes, isToday, onRemove }: Props) {
  const { addMeal, setServings } = useMealPlan()
  const name = DAYS[day]

  function add(recipeId: string) {
    const recipe = recipes.find((r) => r.id === recipeId)
    if (recipe) addMeal(day, recipe.id, recipe.servings ?? 1)
  }

  return (
    <section
      aria-labelledby={`day-${day}`}
      className={cn(
        'flex flex-col rounded-lg border border-border bg-card p-4',
        isToday && 'border-primary/60 ring-1 ring-primary/20',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id={`day-${day}`} className="font-heading text-lg font-semibold">
          {name}
        </h2>
        {isToday && <Badge variant="secondary">Today</Badge>}
      </div>

      {entries.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">Nothing planned.</p>
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {entries.map((entry) => (
            <MealRow
              key={entry.meal.id}
              entry={entry}
              day={name}
              onServings={(n) => setServings(entry.meal.id, n)}
              onRemove={() => onRemove(entry)}
            />
          ))}
        </ul>
      )}

      <div className="mt-auto pt-3">
        <Select value="" onValueChange={add} disabled={recipes.length === 0}>
          <SelectTrigger aria-label={`Add a recipe to ${name}`} className="w-full">
            <SelectValue placeholder="Add a recipe…" />
          </SelectTrigger>
          <SelectContent>
            {recipes.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </section>
  )
}

type RowProps = { entry: PlannedRecipe; day: string; onServings: (n: number) => void; onRemove: () => void }

function MealRow({ entry: { meal, recipe }, day, onServings, onRemove }: RowProps) {
  const time = formatMinutes(recipe.prepMinutes)
  const set = (n: number) => onServings(Math.min(100, Math.max(1, n)))

  return (
    <li className="flex items-center gap-3 py-2.5">
      <RecipePhoto src={recipe.photoUrl} alt="" className="size-12 shrink-0 rounded-md" />
      <div className="min-w-0 flex-1">
        <Link to={`/recipes/${recipe.id}`} className="line-clamp-2 text-sm font-medium wrap-anywhere hover:underline">
          {recipe.title}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <div
            role="group"
            aria-label={`Servings of ${recipe.title}`}
            className="inline-flex items-center rounded-md border border-border"
          >
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Fewer servings"
              disabled={meal.servings <= 1}
              onClick={() => set(meal.servings - 1)}
            >
              <MinusIcon />
            </Button>
            <output aria-live="polite" className="min-w-6 text-center text-xs font-medium tabular-nums">
              {meal.servings}
            </output>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="More servings"
              disabled={meal.servings >= 100}
              onClick={() => set(meal.servings + 1)}
            >
              <PlusIcon />
            </Button>
          </div>
          {time && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <ClockIcon className="size-3.5" aria-hidden="true" />
              {time}
            </span>
          )}
        </div>
      </div>
      <Button variant="ghost" size="icon-sm" aria-label={`Remove ${recipe.title} from ${day}`} onClick={onRemove}>
        <XIcon aria-hidden="true" />
      </Button>
    </li>
  )
}
