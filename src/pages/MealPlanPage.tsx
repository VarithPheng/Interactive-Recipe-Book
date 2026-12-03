// Weekly meal planner: seven day cards (Monday to Sunday) with the recipes planned for each day.
// Add recipes per day here or from a recipe page, change servings, remove with undo,
// and send the whole week's ingredients to the shopping list in one click.
// The week view and its summary are derived from the plan and the recipe list with useMemo.
import { useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDaysIcon, ShoppingCartIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DayCard, type PlannedRecipe } from '@/components/planner/DayCard'
import { LoadError } from '@/components/recipe/LoadError'
import { MealPlanSkeleton, PLANNER_GRID_CLASSES } from '@/components/recipe/Skeletons'
import { DAYS, todayIndex, useMealPlan, type DayIndex } from '@/context/MealPlanContext'
import { useRecipes } from '@/context/RecipesContext'
import { useShoppingList } from '@/context/ShoppingListContext'
import { formatMinutes } from '@/lib/format'
import { loadShoppingListPage } from '@/lib/pages'

export function MealPlanPage() {
  const { items, status, error, reload, getRecipe } = useRecipes()
  const { meals, removeMeal, clearAll, restore } = useMealPlan()
  const { addRecipe } = useShoppingList()
  const navigate = useNavigate()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const today = todayIndex()

  useEffect(() => {
    document.title = 'Meal planner | Recipe Book'
  }, [])

  // Every recipe, A to Z, for the "Add a recipe" pickers.
  const byTitle = useMemo(() => [...items].sort((a, b) => a.title.localeCompare(b.title)), [items])

  // The plan joined to its recipes and grouped by day. Meals whose recipe is not loaded are skipped.
  const week = useMemo(
    () =>
      DAYS.map((_, day) =>
        meals.flatMap((meal): PlannedRecipe[] => {
          const recipe = meal.day === day ? getRecipe(meal.recipeId) : undefined
          return recipe ? [{ meal, recipe }] : []
        }),
      ),
    [meals, getRecipe],
  )

  const summary = useMemo(() => {
    const planned = week.flat()
    const minutes = planned.reduce((sum, { recipe }) => sum + (recipe.prepMinutes ?? 0), 0)
    return {
      planned,
      mealCount: planned.length,
      dayCount: week.filter((d) => d.length > 0).length,
      time: minutes > 0 ? formatMinutes(minutes) : null,
    }
  }, [week])

  // Every removal keeps a copy of the plan so the toast can put it back.
  function removeWithUndo(message: string, change: () => void) {
    const before = meals
    change()
    headingRef.current?.focus()
    toast(message, { action: { label: 'Undo', onClick: () => restore(before) } })
  }

  function sendWeekToList() {
    for (const { meal, recipe } of summary.planned) {
      addRecipe(recipe.title, recipe.ingredients, meal.servings / (recipe.servings ?? 1))
    }
    void loadShoppingListPage()
    const n = summary.mealCount
    toast.success(`Added the ingredients for ${n} ${n === 1 ? 'meal' : 'meals'} to the shopping list`, {
      action: { label: 'View list', onClick: () => navigate('/shopping-list') },
    })
  }

  if (status === 'loading') return <MealPlanSkeleton />
  if (status === 'error') return <LoadError error={error} onRetry={reload} />

  return (
    <section>
      <h1 ref={headingRef} tabIndex={-1} className="font-heading text-3xl font-semibold tracking-tight outline-none">
        Meal planner
      </h1>
      <p className="mt-2 text-muted-foreground">Plan your week. Saved on this device.</p>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <Button onClick={sendWeekToList} disabled={summary.mealCount === 0}>
          <ShoppingCartIcon aria-hidden="true" />
          Add week to shopping list
        </Button>
        <Button
          variant="ghost"
          disabled={summary.mealCount === 0}
          onClick={() => removeWithUndo('Meal plan cleared', clearAll)}
        >
          Clear week
        </Button>
      </div>

      <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
        {summary.mealCount === 0
          ? 'Nothing planned yet.'
          : `${summary.mealCount} ${summary.mealCount === 1 ? 'meal' : 'meals'} on ${summary.dayCount} ${
              summary.dayCount === 1 ? 'day' : 'days'
            }${summary.time ? `, about ${summary.time} of cooking` : ''}`}
      </p>

      {summary.mealCount === 0 && (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-dashed border-border p-4 text-sm">
          <CalendarDaysIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <p className="text-muted-foreground">
            Pick a recipe under any day below, or open a recipe and choose "Add to meal plan". When your week is set,
            send all of its ingredients to the shopping list at once.
          </p>
        </div>
      )}

      <div className={PLANNER_GRID_CLASSES}>
        {week.map((entries, i) => {
          const day = i as DayIndex
          return (
            <DayCard
              key={DAYS[day]}
              day={day}
              entries={entries}
              recipes={byTitle}
              isToday={day === today}
              onRemove={({ meal, recipe }) =>
                removeWithUndo(`Removed ${recipe.title} from ${DAYS[day]}`, () => removeMeal(meal.id))
              }
            />
          )
        })}
      </div>
    </section>
  )
}
