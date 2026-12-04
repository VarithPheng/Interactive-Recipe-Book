// Recipe form values and the conversions between them and a Recipe / RecipeInput.
// Kept out of the form components so the form only deals with fields and layout.
import type { Category, Recipe, RecipeInput, Unit } from '@/lib/types'

export type FormValues = {
  title: string
  description: string
  category: Category | ''
  ingredients: { name: string; qty: number; unit: Unit }[]
  steps: { text: string }[]
  prepMinutes: number
  servings: number
}

// A blank ingredient row. qty is NaN so the number input starts empty.
export const emptyIngredient = (): FormValues['ingredients'][number] => ({ name: '', qty: NaN, unit: 'g' })

export function toFormValues(r?: Recipe): FormValues {
  return {
    title: r?.title ?? '',
    description: r?.description ?? '',
    category: r?.category ?? '',
    ingredients: r?.ingredients.map((i) => ({ ...i })) ?? [emptyIngredient()],
    steps: r?.steps.map((text) => ({ text })) ?? [{ text: '' }],
    prepMinutes: r?.prepMinutes ?? NaN,
    servings: r?.servings ?? NaN,
  }
}

// Called after validation passed, so category is one of CATEGORIES.
export function toRecipeInput(v: FormValues, photoUrl: string | null): RecipeInput {
  return {
    title: v.title.trim(),
    description: v.description.trim() || null,
    category: v.category as Category,
    ingredients: v.ingredients.map((i) => ({ name: i.name.trim(), qty: i.qty, unit: i.unit })),
    steps: v.steps.map((s) => s.text.trim()),
    prepMinutes: v.prepMinutes,
    servings: v.servings,
    photoUrl,
  }
}

// react-hook-form validate rule: true, or the message to show.
export const isWholeNumber = (v: number) => Number.isInteger(v) || 'Use a whole number'
