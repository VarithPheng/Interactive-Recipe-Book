// Meal planner: a row per day. Add meals, change servings, remove with undo, collapse days,
// and send the whole week to the shopping list.
import { useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDaysIcon, ChevronsDownUpIcon, ChevronsUpDownIcon, ShoppingCartIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { DayRow } from '@/components/planner/DayRow';
import { LoadError } from '@/components/recipe/LoadError';
import { MealPlanSkeleton, PLANNER_LIST_CLASSES } from '@/components/recipe/Skeletons';
import { useMealPlan } from '@/context/MealPlanContext';
import { useRecipes } from '@/context/RecipesContext';
import { useShoppingList } from '@/context/ShoppingListContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { DAYS, groupByDay, summarize, todayIndex, type DayIndex } from '@/lib/meal-plan';
import { loadShoppingListPage } from '@/lib/pages';

export function MealPlanPage() {
  const { items, status, error, reload, getRecipe } = useRecipes();
  const { meals, addMeal, setServings, removeMeal, clearAll, restore } = useMealPlan();
  const { items: shoppingItems, addRecipe, restore: restoreShoppingList } = useShoppingList();
  const navigate = useNavigate();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const today = todayIndex();

  useDocumentTitle('Meal planner');

  const byTitle = useMemo(() => items.toSorted((a, b) => a.title.localeCompare(b.title)), [items]);

  const week = useMemo(() => groupByDay(meals, getRecipe), [meals, getRecipe]);
  const summary = useMemo(() => summarize(week), [week]);
  const mealCount = summary.planned.length;

  const [collapsed, setCollapsed] = useLocalStorage<DayIndex[]>('recipebook:meal-plan-collapsed:v1', []);
  const plannedDays = week.flatMap((entries, i) => (entries.length > 0 ? [i as DayIndex] : []));
  const allCollapsed = plannedDays.length > 0 && plannedDays.every((d) => collapsed.includes(d));
  const toggleDay = (day: DayIndex) =>
    setCollapsed((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));

  function removeWithUndo(message: string, change: () => void) {
    const before = meals;
    change();
    headingRef.current?.focus();
    toast(message, { action: { label: 'Undo', onClick: () => restore(before) } });
  }

  // Adding twice would double every amount, so the toast offers Undo as well as a link to the list.
  function sendWeekToList() {
    const before = shoppingItems;
    for (const { meal, recipe } of summary.planned) {
      addRecipe(recipe.title, recipe.ingredients, meal.servings / (recipe.servings ?? 1));
    }
    void loadShoppingListPage();
    toast.success(`Added the ingredients for ${mealCount} ${mealCount === 1 ? 'meal' : 'meals'} to the shopping list`, {
      action: { label: 'View list', onClick: () => navigate('/shopping-list') },
      cancel: { label: 'Undo', onClick: () => restoreShoppingList(before) },
    });
  }

  if (status === 'loading') return <MealPlanSkeleton />;
  if (status === 'error') return <LoadError error={error} onRetry={reload} />;

  return (
    <section>
      <h1 ref={headingRef} tabIndex={-1} className="font-heading text-3xl font-semibold tracking-tight outline-none">
        Meal planner
      </h1>
      <p className="mt-2 text-muted-foreground">Plan your week. Saved on this device.</p>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <Button onClick={sendWeekToList} disabled={mealCount === 0}>
          <ShoppingCartIcon aria-hidden="true" />
          Add week to shopping list
        </Button>
        <Button
          variant="ghost"
          disabled={mealCount === 0}
          onClick={() => removeWithUndo('Meal plan cleared', clearAll)}
        >
          Clear week
        </Button>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {summary.text}
        </p>
        {mealCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="-mr-2.5 shrink-0"
            onClick={() => setCollapsed(allCollapsed ? [] : plannedDays)}
          >
            {allCollapsed ? <ChevronsUpDownIcon aria-hidden="true" /> : <ChevronsDownUpIcon aria-hidden="true" />}
            {allCollapsed ? 'Expand all' : 'Collapse all'}
          </Button>
        )}
      </div>

      {mealCount === 0 && (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-dashed border-border p-4 text-sm">
          <CalendarDaysIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <p className="text-muted-foreground">
            Press + next to a day to add a recipe, or open a recipe and choose "Add to meal plan". When your week is
            set, send all of its ingredients to the shopping list at once.
          </p>
        </div>
      )}

      <ol className={PLANNER_LIST_CLASSES}>
        {week.map((entries, i) => {
          const day = i as DayIndex;
          return (
            <DayRow
              key={DAYS[day]}
              day={day}
              entries={entries}
              recipes={byTitle}
              isToday={day === today}
              collapsed={collapsed.includes(day)}
              onToggle={() => toggleDay(day)}
              onAdd={(recipe) => addMeal(day, recipe.id, recipe.servings ?? 1)}
              onServings={({ meal }, n) => setServings(meal.id, n)}
              onRemove={({ meal, recipe }) =>
                removeWithUndo(`Removed ${recipe.title} from ${DAYS[day]}`, () => removeMeal(meal.id))
              }
            />
          );
        })}
      </ol>
    </section>
  );
}
