// Recipe form shared by create and edit. react-hook-form handles state and validation;
// IngredientRows and StepRows hold the repeating rows; useImageUpload handles the photo.
import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Loader2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useImageUpload } from '@/hooks/useImageUpload'
import { FieldError } from './FieldError'
import { IngredientRows } from './IngredientRows'
import { PhotoPicker } from './PhotoPicker'
import { StepRows } from './StepRows'
import { errorMessage } from '@/lib/errors'
import { isWholeNumber, toFormValues, toRecipeInput, type FormValues } from '@/lib/recipe-form'
import { CATEGORIES, type Recipe, type RecipeInput } from '@/lib/types'

type Props = {
  initial?: Recipe
  submitLabel: string
  onSubmit: (input: RecipeInput) => Promise<void>
}

const labelClass = 'mb-1 block text-sm font-medium'

export function RecipeForm({ initial, submitLabel, onSubmit }: Props) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<FormValues>({ defaultValues: toFormValues(initial), mode: 'onTouched', shouldFocusError: false })
  const photo = useImageUpload()
  // The photo already saved on the recipe (edit mode); null once removed.
  const [existingPhoto, setExistingPhoto] = useState<string | null>(initial?.photoUrl ?? null)

  async function submit(v: FormValues) {
    // The photo upload started when it was picked; wait for it so the recipe saves with its URL.
    let photoUrl = existingPhoto
    if (photo.hasNewPhoto) {
      try {
        photoUrl = await photo.getUploadedUrl()
      } catch (err) {
        toast.error(errorMessage(err, 'The photo could not be uploaded.'))
        return
      }
    }

    await onSubmit(toRecipeInput(v, photoUrl))
  }

  // After each submit, focus the first invalid field in page order. The library's own focus order
  // puts ingredient rows before Title, so it is turned off. Runs after React has marked the fields invalid.
  const formRef = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (submitCount > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [submitCount])

  return (
    <form ref={formRef} onSubmit={handleSubmit(submit)} noValidate className="space-y-10">
      <fieldset className="space-y-5">
        <legend className="sr-only">Basics</legend>

        {/* Desktop: title, description and details on the left, the photo beside them; the description fills the spare height so both columns end level. Phones: one column. */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_1fr_auto] lg:items-start lg:gap-x-8">
          <div className="lg:col-start-1">
            <label htmlFor="title" className={labelClass}>
              Title
            </label>
            <Input
              id="title"
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? 'title-error' : undefined}
              {...register('title', {
                required: 'Give the recipe a title',
                validate: (v) => {
                  const n = v.trim().length
                  return (n >= 2 && n <= 80) || 'Use 2 to 80 characters'
                },
              })}
            />
            <FieldError id="title-error" message={errors.title?.message} />
          </div>

          <div className="lg:col-start-1 lg:flex lg:flex-col lg:self-stretch">
            <label htmlFor="description" className={labelClass}>
              Description <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <Textarea id="description" rows={2} maxLength={1000} className="lg:flex-1" {...register('description')} />
          </div>

          <div className="lg:col-start-2 lg:row-span-3 lg:row-start-1">
            <PhotoPicker
              imageUrl={photo.previewUrl ?? existingPhoto}
              processing={photo.processing}
              error={photo.error}
              onSelect={photo.select}
              onRemove={() => {
                photo.clear()
                setExistingPhoto(null)
              }}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-3 lg:col-start-1">
            <div>
              <label htmlFor="category" className={labelClass}>
                Category
              </label>
              <Controller
                control={control}
                name="category"
                rules={{ validate: (v) => (CATEGORIES as readonly string[]).includes(v) || 'Choose a category' }}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="category"
                      ref={field.ref}
                      onBlur={field.onBlur}
                      className="w-full"
                      aria-invalid={!!errors.category}
                      aria-describedby={errors.category ? 'category-error' : undefined}
                    >
                      <SelectValue placeholder="Choose one" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError id="category-error" message={errors.category?.message} />
            </div>

            <div>
              <label htmlFor="prepMinutes" className={labelClass}>
                Prep time (minutes)
              </label>
              <Input
                id="prepMinutes"
                type="number"
                inputMode="numeric"
                min={1}
                max={1440}
                aria-invalid={!!errors.prepMinutes}
                aria-describedby={errors.prepMinutes ? 'prep-error' : undefined}
                {...register('prepMinutes', {
                  valueAsNumber: true,
                  validate: (v) => (Number.isNaN(v) ? 'Enter the prep time' : isWholeNumber(v)),
                  min: { value: 1, message: 'At least 1 minute' },
                  max: { value: 1440, message: 'At most 1440 minutes (24 hours)' },
                })}
              />
              <FieldError id="prep-error" message={errors.prepMinutes?.message} />
            </div>

            <div>
              <label htmlFor="servings" className={labelClass}>
                Servings
              </label>
              <Input
                id="servings"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                aria-invalid={!!errors.servings}
                aria-describedby={errors.servings ? 'servings-error' : undefined}
                {...register('servings', {
                  valueAsNumber: true,
                  validate: (v) => (Number.isNaN(v) ? 'Enter the number of servings' : isWholeNumber(v)),
                  min: { value: 1, message: 'At least 1' },
                  max: { value: 100, message: 'At most 100' },
                })}
              />
              <FieldError id="servings-error" message={errors.servings?.message} />
            </div>
          </div>
        </div>
      </fieldset>

      <IngredientRows control={control} register={register} errors={errors} />
      <StepRows control={control} register={register} errors={errors} />

      <div className="flex gap-2 border-t border-border pt-6">
        <Button type="submit" size="lg" disabled={isSubmitting || photo.processing}>
          {isSubmitting && <Loader2Icon className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
          {isSubmitting ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
