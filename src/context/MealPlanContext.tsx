// MealPlanContext: the weekly meal plan (day, recipe, servings), saved in localStorage.
// A useEffect drops meals whose recipe was deleted once the recipes have loaded.
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useRecipes } from '@/context/RecipesContext';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { DayIndex, PlannedMeal } from '@/lib/meal-plan';

type MealPlanValue = {
  meals: PlannedMeal[];
  addMeal: (day: DayIndex, recipeId: string, servings: number) => void;
  setServings: (id: string, servings: number) => void;
  removeMeal: (id: string) => void;
  clearDay: (day: DayIndex) => void;
  clearAll: () => void;
  restore: (meals: PlannedMeal[]) => void;
};

const MealPlanContext = createContext<MealPlanValue | null>(null);

export function MealPlanProvider({ children }: { children: ReactNode }) {
  const [meals, setMeals] = useLocalStorage<PlannedMeal[]>('recipebook:meal-plan:v1', []);
  const { items, status } = useRecipes();

  useEffect(() => {
    if (status !== 'success') return;
    const existing = new Set(items.map((r) => r.id));
    setMeals((prev) => {
      const kept = prev.filter((m) => existing.has(m.recipeId));
      return kept.length === prev.length ? prev : kept;
    });
  }, [items, status, setMeals]);

  const addMeal = useCallback(
    (day: DayIndex, recipeId: string, servings: number) =>
      setMeals((prev) => [...prev, { id: crypto.randomUUID(), day, recipeId, servings }]),
    [setMeals],
  );
  const setServings = useCallback(
    (id: string, servings: number) => setMeals((prev) => prev.map((m) => (m.id === id ? { ...m, servings } : m))),
    [setMeals],
  );
  const removeMeal = useCallback((id: string) => setMeals((prev) => prev.filter((m) => m.id !== id)), [setMeals]);
  const clearDay = useCallback((day: DayIndex) => setMeals((prev) => prev.filter((m) => m.day !== day)), [setMeals]);
  const clearAll = useCallback(() => setMeals([]), [setMeals]);
  const restore = useCallback((saved: PlannedMeal[]) => setMeals(saved), [setMeals]);

  const value = useMemo(
    () => ({ meals, addMeal, setServings, removeMeal, clearDay, clearAll, restore }),
    [meals, addMeal, setServings, removeMeal, clearDay, clearAll, restore],
  );

  return <MealPlanContext.Provider value={value}>{children}</MealPlanContext.Provider>;
}

export function useMealPlan(): MealPlanValue {
  const ctx = useContext(MealPlanContext);
  if (!ctx) throw new Error('useMealPlan must be used inside <MealPlanProvider>.');
  return ctx;
}
