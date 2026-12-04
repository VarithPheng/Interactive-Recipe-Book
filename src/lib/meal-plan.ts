// Pure meal-plan helpers: days, today's index, and the week view and summary built from the plan.
import { formatMinutes } from '@/lib/format';
import type { Recipe } from '@/lib/types';

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export type DayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type PlannedMeal = {
  id: string;
  day: DayIndex;
  recipeId: string;
  servings: number;
};

export type PlannedRecipe = { meal: PlannedMeal; recipe: Recipe };

// Monday is 0, to match DAYS (Date.getDay() starts the week on Sunday).
export function todayIndex(): DayIndex {
  return ((new Date().getDay() + 6) % 7) as DayIndex;
}

export function groupByDay(meals: PlannedMeal[], getRecipe: (id: string) => Recipe | undefined): PlannedRecipe[][] {
  const week: PlannedRecipe[][] = DAYS.map(() => []);
  for (const meal of meals) {
    const recipe = getRecipe(meal.recipeId);
    if (recipe) week[meal.day].push({ meal, recipe });
  }
  return week;
}

const plural = (n: number, word: string) => `${n} ${n === 1 ? word : `${word}s`}`;
const totalMinutes = (entries: PlannedRecipe[]) =>
  entries.reduce((sum, { recipe }) => sum + (recipe.prepMinutes ?? 0), 0);

export function describeDay(entries: PlannedRecipe[]): string {
  if (entries.length === 0) return '';
  const minutes = totalMinutes(entries);
  return plural(entries.length, 'meal') + (minutes > 0 ? ` · ${formatMinutes(minutes)}` : '');
}

export function summarize(week: PlannedRecipe[][]) {
  const planned = week.flat();
  const minutes = totalMinutes(planned);
  const days = week.filter((d) => d.length > 0).length;
  return {
    planned,
    text:
      planned.length === 0
        ? 'Nothing planned yet.'
        : `${plural(planned.length, 'meal')} on ${plural(days, 'day')}` +
          (minutes > 0 ? `, about ${formatMinutes(minutes)} of cooking` : ''),
  };
}
