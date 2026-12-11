# Recipe Book

A public recipe book built with React for a university frontend course. Anyone can browse recipes, filter them by category or ingredient, scale ingredient amounts to the number of servings, rate recipes, save favorites on their device, plan meals for the week, build a shopping list from recipes, and add their own recipes with a photo.

- **Live site:** https://interactive-recipe-book-five.vercel.app
- **Repository:** https://github.com/VarithPheng/Interactive-Recipe-Book

## Team

- Pheng Varith
- LIM Chuosrun
- TE Pirakdore

## Tech stack

| Area          | Choice                                                                 |
| ------------- | ---------------------------------------------------------------------- |
| Framework     | Vite, React 18, TypeScript (strict)                                    |
| Routing       | `react-router-dom` v6                                                  |
| UI            | Tailwind CSS v4, shadcn/ui (Radix), lucide icons, Sonner toasts        |
| Global state  | React Context with `useReducer`                                        |
| Forms         | `react-hook-form` with its built-in validation rules                   |
| Database      | Supabase Postgres (no login), protected with Row Level Security        |
| Photos        | Cloudflare R2, uploaded with a presigned URL from a Vercel function    |
| Hosting       | Vercel (static site plus one `/api` function)                          |
| Tooling       | Bun, Prettier, oxlint                                                  |

## Protected recipes

The app has no login, so the database itself decides what the public key may change, using Row Level Security (RLS) in Supabase:

- Every recipe has a `can_delete` flag. The six starter recipes have `can_delete = false`, so RLS refuses to update or delete them, even when someone calls the API directly with the public key. The app shows them with a lock badge and no edit or delete buttons.
- Recipes added through the app get `can_delete = true` and can be edited or deleted.
- `is_featured` (shown as the "Recommended" badge) can only be set in the SQL editor. RLS rejects any insert or update that tries to set it.
- Ratings go through the `rate_recipe` database function, one per device and recipe. The ratings table cannot be read or written directly.
- Photo uploads use a presigned URL from a Vercel function, signed for one JPEG of the exact size (2 MB at most) and valid for 60 seconds. The R2 keys never reach the browser.

**Limitation and next step.** Without accounts, anyone can edit or delete a recipe added through the app. The rules are written so accounts can be added later without changing the app's structure: Supabase Auth would add an `owner_id` column (defaulting to the signed-in user), the RLS checks would change from `can_delete = true` to `owner_id = auth.uid()`, and ratings and favorites would be keyed by the user instead of the device.

## Project structure

```
api/upload.ts            Vercel function: presigned R2 upload URL
supabase/                SQL: schema, policies and seed data
.github/workflows/       keepalive.yml: pings Supabase twice a week so the free project doesn't pause
src/
  App.tsx, main.tsx      Routes and providers
  pages/                 Browse, RecipeDetail, RecipeForm, Favorites, MealPlan, ShoppingList, NotFound
  components/layout/     Layout, Navbar, Footer, ErrorBoundary
  components/recipe/     Card, grid, filters, form rows, photo picker, stars, skeletons, ...
  components/planner/    DayRow, RecipePicker (meal planner)
  components/ui/         shadcn/ui components
  context/               RecipesContext, FavoritesContext, ShoppingListContext, MealPlanContext
  hooks/                 useLocalStorage, useDebounce, useImageUpload, useDocumentTitle
  lib/                   types, filters, formatting, shopping list and meal plan rules, image resizing,
                         form conversions, Supabase client, page loaders
  api/                   recipes, ratings, upload
```

## Run it locally

You need [Bun](https://bun.sh), a [Supabase](https://supabase.com) project, a [Cloudflare R2](https://developers.cloudflare.com/r2/) bucket with public access, and the [Vercel CLI](https://vercel.com/docs/cli).

1. **Install**

   ```bash
   git clone https://github.com/VarithPheng/Interactive-Recipe-Book.git
   cd Interactive-Recipe-Book
   bun install
   ```

2. **Environment variables:** copy the template and fill it in.

   ```bash
   cp .env.example .env
   ```

   | Variable                        | Where to find it                                         |
   | ------------------------------- | -------------------------------------------------------- |
   | `VITE_SUPABASE_URL`             | Supabase: Project Settings, API                          |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase: the publishable (anon) key                     |
   | `R2_ACCOUNT_ID`                 | Cloudflare R2 overview                                   |
   | `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | R2 API token with Object Read & Write on the bucket |
   | `R2_BUCKET`                     | The bucket name                                          |
   | `R2_PUBLIC_URL`                 | The bucket's public URL, for example `https://pub-xxxx.r2.dev` |

   The `R2_*` variables are server-only. Never prefix them with `VITE_`.

3. **Database:** in the Supabase SQL editor, run `supabase/001_init.sql`, then `supabase/seed.sql`. If Supabase asks about RLS when running the seed, choose "Run without RLS": the seed only inserts rows.

4. **R2 CORS:** allow `PUT` with the `Content-Type` header from `http://localhost:3000` and your production URL.

5. **Start the app**

   ```bash
   vercel link   # once
   vercel dev    # app and /api on http://localhost:3000
   ```

   `bun run dev` also works for everything except photo upload, because plain Vite does not run the `/api` function.

### Scripts

| Command                | What it does                                       |
| ---------------------- | -------------------------------------------------- |
| `bun run dev`          | Vite dev server (no `/api`)                        |
| `bun run build`        | Type check app, config and API, then build         |
| `bun run typecheck`    | Type check the app only                            |
| `bun run lint`         | oxlint                                             |
| `bun run format`       | Format everything with Prettier                    |
| `bun run format:check` | Check formatting without changing files            |
| `bun run preview`      | Serve the production build                         |

## Photo credits

Starter recipe photos come from Wikimedia Commons, resized and converted to WebP.

| Recipe                   | Original                                                                                                                       | Author                          | License                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------- | -------------------------------------------------------------------- |
| Buttermilk Pancakes      | [Slicing Pancakes with Fork 374819.jpg](https://commons.wikimedia.org/wiki/File:Slicing_Pancakes_with_Fork_374819.jpg)         | Shared Food                     | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en)      |
| Lemon Herb Roast Chicken | [Roasted Chicken with Potato.jpg](https://commons.wikimedia.org/wiki/File:Roasted_Chicken_with_Potato.jpg)                     | Onny Nagathan                   | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)       |
| Tomato Basil Soup        | [Basil and Organic Tomato Soup.jpg](https://commons.wikimedia.org/wiki/File:Basil_and_Organic_Tomato_Soup.jpg)                 | SirNico                         | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), cropped |
| Greek Salad              | [Greece Food Horiatiki.JPG](https://commons.wikimedia.org/wiki/File:Greece_Food_Horiatiki.JPG)                                 | User:Jpatokal                   | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)       |
| Chocolate Chip Cookies   | [Chocolate chip cookies on cutting board.jpg](https://commons.wikimedia.org/wiki/File:Chocolate_chip_cookies_on_cutting_board.jpg) | Mshuang2                    | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en)      |
| Classic Hummus           | [Lebanese style hummus.jpg](https://commons.wikimedia.org/wiki/File:Lebanese_style_hummus.jpg)                                 | Beyrouthhh at English Wikipedia | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0)             |
