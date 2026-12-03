-- Same rules as the recipe form, enforced by the database, because the public key can write rows without the form.
-- A malformed row (e.g. ingredients that aren't a list) would otherwise break that recipe's page for every visitor.
-- Run once in the Supabase SQL editor, after 001_init.sql. It fails if an existing row breaks a rule.

-- Each ingredient: { name: 1-100 chars, qty: number > 0, unit: one of the units }; 1 to 100 of them.
create or replace function public.valid_ingredients(items jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select jsonb_typeof(items) = 'array'
     and jsonb_array_length(items) between 1 and 100
     and not exists (
       select 1 from jsonb_array_elements(items) i
       where coalesce(jsonb_typeof(i -> 'name'), '') <> 'string'
          or char_length(btrim(i ->> 'name')) not between 1 and 100
          or coalesce(jsonb_typeof(i -> 'qty'), '') <> 'number'
          or case when jsonb_typeof(i -> 'qty') = 'number' then (i ->> 'qty')::numeric <= 0 else true end
          or coalesce(i ->> 'unit', '') not in ('g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'piece', 'pinch')
     )
$$;

-- Steps: 1 to 100, each 1-1000 characters after trimming.
create or replace function public.valid_steps(items text[]) returns boolean
language sql immutable set search_path = '' as $$
  select cardinality(items) between 1 and 100
     and not exists (select 1 from unnest(items) s where s is null or char_length(btrim(s)) not between 1 and 1000)
$$;

alter table public.recipes
  add constraint recipes_category_check
    check (category in ('Breakfast', 'Main', 'Soup', 'Salad', 'Dessert', 'Snack', 'Drink')),
  add constraint recipes_description_check
    check (description is null or char_length(description) <= 1000),
  add constraint recipes_ingredients_check
    check (public.valid_ingredients(ingredients)),
  add constraint recipes_ingredient_names_check
    check (array_position(ingredient_names, null) is null),
  add constraint recipes_steps_check
    check (public.valid_steps(steps)),
  add constraint recipes_prep_minutes_check
    check (prep_minutes is null or prep_minutes between 1 and 1440),
  add constraint recipes_servings_check
    check (servings is null or servings between 1 and 100),
  -- Photos must come from this project's R2 bucket, not any site on the internet.
  add constraint recipes_photo_url_check
    check (photo_url is null or photo_url like 'https://pub-f4fffd1498064d939fb60be8180066a2.r2.dev/recipes/%');
