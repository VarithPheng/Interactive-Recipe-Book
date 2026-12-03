// MealPlanContext: owns this device's weekly meal plan (Monday to Sunday), saved in localStorage (useLocalStorage).
// Each planned meal is a recipe id, a day and a number of servings; the same recipe can be planned more than once.
// It is global because the Detail page adds meals and the Meal planner page reads and edits them.
// A useEffect drops meals whose recipe was deleted, once the recipe list has loaded.
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { useRecipes } from '@/context/RecipesContext'
import { useLocalStorage } from '@/hooks/useLocalStorage'

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
export type DayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6

export type PlannedMeal = {
  id: string
  day: DayIndex
  recipeId: string
  servings: number
}

type MealPlanValue = {
  meals: PlannedMeal[]
  addMeal: (day: DayIndex, recipeId: string, servings: number) => void
  setServings: (id: string, servings: number) => void
  removeMeal: (id: string) => void
  clearDay: (day: DayIndex) => void
  clearAll: () => void
  restore: (meals: PlannedMeal[]) => void
}

const MealPlanContext = createContext<MealPlanValue | null>(null)

// Monday is 0, to match DAYS (Date.getDay() starts the week on Sunday).
export function todayIndex(): DayIndex {
  return ((new Date().getDay() + 6) % 7) as DayIndex
}

export function MealPlanProvider({ children }: { children: ReactNode }) {
  const [meals, setMeals] = useLocalStorage<PlannedMeal[]>('recipebook:meal-plan:v1', [])
  const { items, status } = useRecipes()

  // A recipe deleted here or on another device should not stay in the plan.
  useEffect(() => {
    if (status !== 'success') return
    const existing = new Set(items.map((r) => r.id))
    setMeals((prev) => {
      const kept = prev.filter((m) => existing.has(m.recipeId))
      return kept.length === prev.length ? prev : kept
    })
  }, [items, status, setMeals])

  const addMeal = useCallback(
    (day: DayIndex, recipeId: string, servings: number) =>
      setMeals((prev) => [...prev, { id: crypto.randomUUID(), day, recipeId, servings }]),
    [setMeals],
  )
  const setServings = useCallback(
    (id: string, servings: number) => setMeals((prev) => prev.map((m) => (m.id === id ? { ...m, servings } : m))),
    [setMeals],
  )
  const removeMeal = useCallback((id: string) => setMeals((prev) => prev.filter((m) => m.id !== id)), [setMeals])
  const clearDay = useCallback((day: DayIndex) => setMeals((prev) => prev.filter((m) => m.day !== day)), [setMeals])
  const clearAll = useCallback(() => setMeals([]), [setMeals])
  const restore = useCallback((saved: PlannedMeal[]) => setMeals(saved), [setMeals])

  const value = useMemo(
    () => ({ meals, addMeal, setServings, removeMeal, clearDay, clearAll, restore }),
    [meals, addMeal, setServings, removeMeal, clearDay, clearAll, restore],
  )

  return <MealPlanContext.Provider value={value}>{children}</MealPlanContext.Provider>
}

export function useMealPlan(): MealPlanValue {
  const ctx = useContext(MealPlanContext)
  if (!ctx) throw new Error('useMealPlan must be used inside <MealPlanProvider>.')
  return ctx
}
