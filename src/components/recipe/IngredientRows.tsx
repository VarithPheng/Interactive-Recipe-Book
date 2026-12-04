// Ingredient rows of the recipe form (name, amount, unit, remove). useFieldArray adds and removes rows.
import { Controller, useFieldArray, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { PlusIcon, Trash2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FieldError } from './FieldError';
import { emptyIngredient, type FormValues } from '@/lib/recipe-form';
import { UNITS } from '@/lib/types';

type Props = {
  control: Control<FormValues>;
  register: UseFormRegister<FormValues>;
  errors: FieldErrors<FormValues>;
};

export function IngredientRows({ control, register, errors }: Props) {
  const ingredients = useFieldArray({
    control,
    name: 'ingredients',
    rules: { minLength: { value: 1, message: 'Add at least one ingredient' } },
  });

  return (
    <fieldset>
      <legend className="font-heading text-2xl font-semibold">Ingredients</legend>
      <div
        className="mt-1 hidden grid-cols-[1fr_6rem_7rem_2rem] gap-2 text-xs text-muted-foreground sm:grid"
        aria-hidden="true"
      >
        <span>Name</span>
        <span>Amount</span>
        <span>Unit</span>
      </div>
      <ul className="mt-2 space-y-3">
        {ingredients.fields.map((field, i) => {
          const err = errors.ingredients?.[i];
          const errId = `ingredient-${field.id}-error`;
          return (
            <li key={field.id}>
              <div className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_6rem_7rem_2rem]">
                <Input
                  aria-label={`Ingredient ${i + 1} name`}
                  placeholder="e.g. Flour"
                  maxLength={100}
                  className="col-span-2 sm:col-span-1"
                  aria-invalid={!!err?.name}
                  aria-describedby={err?.name ? errId : undefined}
                  {...register(`ingredients.${i}.name`, {
                    validate: (v, all) => {
                      const name = v.trim().toLowerCase();
                      if (!name) return 'Enter a name';
                      const dupes = all.ingredients.filter((x) => x.name.trim().toLowerCase() === name).length;
                      return dupes < 2 || 'This ingredient is listed twice';
                    },
                  })}
                />
                <div className="col-span-2 grid grid-cols-[1fr_1fr_2rem] gap-2 sm:contents">
                  <Input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min={0}
                    aria-label={`Ingredient ${i + 1} amount`}
                    placeholder="Amount"
                    aria-invalid={!!err?.qty}
                    aria-describedby={err?.qty ? errId : undefined}
                    {...register(`ingredients.${i}.qty`, {
                      valueAsNumber: true,
                      validate: (v) => (!Number.isNaN(v) && v > 0) || 'Enter an amount above 0',
                    })}
                  />
                  <Controller
                    control={control}
                    name={`ingredients.${i}.unit`}
                    render={({ field: f }) => (
                      <Select value={f.value} onValueChange={f.onChange}>
                        <SelectTrigger ref={f.ref} className="w-full" aria-label={`Ingredient ${i + 1} unit`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {UNITS.map((u) => (
                            <SelectItem key={u} value={u}>
                              {u}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ingredient ${i + 1}`}
                    disabled={ingredients.fields.length === 1}
                    onClick={() => ingredients.remove(i)}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              </div>
              {(err?.name || err?.qty) && (
                <p id={errId} className="mt-1 text-sm text-destructive">
                  {[err.name?.message, err.qty?.message].filter(Boolean).join('. ')}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <FieldError id="ingredients-error" message={errors.ingredients?.root?.message} />
      <Button type="button" variant="outline" className="mt-3" onClick={() => ingredients.append(emptyIngredient())}>
        <PlusIcon aria-hidden="true" />
        Add ingredient
      </Button>
    </fieldset>
  );
}
