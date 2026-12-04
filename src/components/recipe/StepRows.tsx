// Numbered step rows of the recipe form. useFieldArray adds and removes rows.
import { useFieldArray, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { PlusIcon, Trash2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { FieldError } from './FieldError';
import type { FormValues } from '@/lib/recipe-form';

type Props = {
  control: Control<FormValues>;
  register: UseFormRegister<FormValues>;
  errors: FieldErrors<FormValues>;
};

export function StepRows({ control, register, errors }: Props) {
  const steps = useFieldArray({
    control,
    name: 'steps',
    rules: { minLength: { value: 1, message: 'Add at least one step' } },
  });

  return (
    <fieldset>
      <legend className="font-heading text-2xl font-semibold">Steps</legend>
      <ol className="mt-3 space-y-3">
        {steps.fields.map((field, i) => {
          const err = errors.steps?.[i]?.text;
          const errId = `step-${field.id}-error`;
          return (
            <li key={field.id}>
              <div className="flex gap-2">
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-medium"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <Textarea
                  rows={2}
                  maxLength={1000}
                  aria-label={`Step ${i + 1}`}
                  aria-invalid={!!err}
                  aria-describedby={err ? errId : undefined}
                  className="flex-1"
                  {...register(`steps.${i}.text`, {
                    validate: (v) => v.trim().length > 0 || 'Describe this step or remove it',
                  })}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove step ${i + 1}`}
                  disabled={steps.fields.length === 1}
                  onClick={() => steps.remove(i)}
                >
                  <Trash2Icon />
                </Button>
              </div>
              {err && (
                <p id={errId} className="mt-1 ml-10 text-sm text-destructive">
                  {err.message}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <FieldError id="steps-error" message={errors.steps?.root?.message} />
      <Button type="button" variant="outline" className="mt-3" onClick={() => steps.append({ text: '' })}>
        <PlusIcon aria-hidden="true" />
        Add step
      </Button>
    </fieldset>
  );
}
