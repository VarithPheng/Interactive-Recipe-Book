// Pure shopping-list rules, used by ShoppingListContext (merging) and the Shopping list page (amounts).
import { formatAmount, roundQty } from '@/lib/format'
import type { Ingredient, Unit } from '@/lib/types'

export type ShoppingItem = {
  id: string // lowercase name + unit, so the same ingredient in the same unit merges
  name: string
  qty: number
  unit: Unit
  checked: boolean
  recipes: string[] // titles of the recipes this line came from
}

const itemId = (name: string, unit: Unit) => `${name.trim().toLowerCase()}|${unit}`

// Adds a recipe's ingredients, scaled by factor. The same name and unit merge into one line with the quantities summed.
export function mergeIngredients(
  items: ShoppingItem[],
  title: string,
  ingredients: Ingredient[],
  factor: number,
): ShoppingItem[] {
  const next = [...items]
  for (const ing of ingredients) {
    const id = itemId(ing.name, ing.unit)
    const qty = roundQty(ing.qty * factor)
    const i = next.findIndex((x) => x.id === id)
    if (i === -1) {
      next.push({ id, name: ing.name.trim(), qty, unit: ing.unit, checked: false, recipes: [title] })
    } else {
      const old = next[i]
      next[i] = {
        ...old,
        qty: roundQty(old.qty + qty),
        checked: false, // more is needed now, so it is back on the list
        recipes: old.recipes.includes(title) ? old.recipes : [...old.recipes, title],
      }
    }
  }
  return next
}

// You can't buy 2.08 eggs: whole items round up; other units show the scaled amount.
export function shoppingAmount(item: ShoppingItem): string {
  return formatAmount({ ...item, qty: item.unit === 'piece' ? Math.ceil(item.qty) : item.qty })
}
