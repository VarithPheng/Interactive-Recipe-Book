// Puts a recipe in the weekly meal plan on the chosen day, at the servings picked on the Detail page.
// The select resets to its placeholder after each pick, so the same recipe can be added to several days.
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useMealPlan } from '@/context/MealPlanContext'
import { DAYS, todayIndex, type DayIndex } from '@/lib/meal-plan'
import { loadMealPlanPage } from '@/lib/pages'
import type { Recipe } from '@/lib/types'

type Props = { recipe: Recipe; servings: number }

export function AddToPlanSelect({ recipe, servings }: Props) {
  const { addMeal } = useMealPlan()
  const navigate = useNavigate()
  const today = todayIndex()

  function add(value: string) {
    const day = Number(value) as DayIndex
    addMeal(day, recipe.id, servings)
    void loadMealPlanPage()
    toast.success(`Planned for ${DAYS[day]}, ${servings} ${servings === 1 ? 'serving' : 'servings'}`, {
      action: { label: 'View plan', onClick: () => navigate('/planner') },
    })
  }

  return (
    <Select value="" onValueChange={add}>
      <SelectTrigger aria-label="Add to meal plan, choose a day" className="w-52">
        <SelectValue placeholder="Add to meal plan…" />
      </SelectTrigger>
      <SelectContent>
        {DAYS.map((name, i) => (
          <SelectItem key={name} value={String(i)}>
            {name}
            {i === today && <span className="text-muted-foreground"> (today)</span>}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
