// Pure filter and sort rules for the Browse page: URL parsing, and filterAndSort (called from a useMemo there).
import { CATEGORIES, type Category, type Recipe } from '@/lib/types'

export type SortKey = 'newest' | 'quickest' | 'top'

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'quickest', label: 'Quickest' },
  { value: 'top', label: 'Top rated' },
]

export type RecipeFilters = {
  query: string
  category: Category | 'All'
  ingredients: string[] // recipe must contain every one of these
  featuredOnly: boolean
  sort: SortKey
}

// Read filters from the URL (?category=…&sort=…); unknown values fall back to the default.
export function parseCategory(v: string | null): Category | 'All' {
  return CATEGORIES.find((c) => c === v) ?? 'All'
}

export function parseSort(v: string | null): SortKey {
  return SORT_OPTIONS.find((o) => o.value === v)?.value ?? 'newest'
}

function hasIngredient(recipe: Recipe, name: string) {
  return recipe.ingredientNames.some((n) => n.includes(name))
}

export function filterAndSort(recipes: Recipe[], f: RecipeFilters): Recipe[] {
  const q = f.query.trim().toLowerCase()

  const result = recipes.filter(
    (r) =>
      (!q || r.title.toLowerCase().includes(q)) &&
      (f.category === 'All' || r.category === f.category) &&
      (!f.featuredOnly || r.isFeatured) &&
      f.ingredients.every((name) => hasIngredient(r, name)),
  )

  return result.sort((a, b) => {
    if (f.sort === 'quickest') {
      return (a.prepMinutes ?? Infinity) - (b.prepMinutes ?? Infinity)
    }
    if (f.sort === 'top') {
      return b.avgRating - a.avgRating || b.ratingCount - a.ratingCount
    }
    return Date.parse(b.createdAt) - Date.parse(a.createdAt)
  })
}
