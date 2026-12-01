import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import {
  Activity,
  RotateCcw,
  LoaderCircle,
} from 'lucide-react'

import {
  customerSchema,
  type CustomerFormValues,
} from '../../schemas/customer.schema'

import { defaultCustomerValues } from './customer.defaults'

import SelectField from '../../components/forms/SelectField'
import NumberField from '../../components/forms/NumberField'
import SectionCard from '../../components/ui/SectionCard'

interface CustomerFormProps {
  onSubmit: (customer: CustomerFormValues) => void
  isPending?: boolean
  onReset?: () => void
  submitLabel?: string
}

const yesNoOptions = [
  { label: 'Yes', value: 'Yes' },
  { label: 'No', value: 'No' },
]

const internetServiceFields = [
  { name: 'OnlineSecurity', label: 'Online Security' },
  { name: 'OnlineBackup', label: 'Online Backup' },
  { name: 'DeviceProtection', label: 'Device Protection' },
  { name: 'TechSupport', label: 'Tech Support' },
  { name: 'StreamingTV', label: 'Streaming TV' },
  { name: 'StreamingMovies', label: 'Streaming Movies' },
] as const

export default function CustomerForm({
  onSubmit,
  isPending = false,
  onReset,
  submitLabel = 'Predict Customer Churn',
}: CustomerFormProps) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: defaultCustomerValues,
    mode: 'onSubmit',
  })

  const phoneService = useWatch({
    control,
    name: 'PhoneService',
  })

  const internetService = useWatch({
    control,
    name: 'InternetService',
  })

  const multipleLinesOptions =
    phoneService === 'No'
      ? [
          {
            label: 'No phone service',
            value: 'No phone service',
          },
        ]
      : yesNoOptions

  const internetDependentOptions =
    internetService === 'No'
      ? [
          {
            label: 'No internet service',
            value: 'No internet service',
          },
        ]
      : yesNoOptions

  function handlePhoneServiceChange(value: string) {
    if (value === 'No') {
      setValue('MultipleLines', 'No phone service', {
        shouldDirty: true,
        shouldValidate: true,
      })
    } else if (
      getValues('MultipleLines') === 'No phone service'
    ) {
      setValue('MultipleLines', 'No', {
        shouldDirty: true,
        shouldValidate: true,
      })
    }
  }

  function handleInternetServiceChange(value: string) {
    for (const field of internetServiceFields) {
      if (value === 'No') {
        setValue(field.name, 'No internet service', {
          shouldDirty: true,
          shouldValidate: true,
        })
      } else if (
        getValues(field.name) === 'No internet service'
      ) {
        setValue(field.name, 'No', {
          shouldDirty: true,
          shouldValidate: true,
        })
      }
    }
  }

  function handleReset() {
    reset(defaultCustomerValues)
    onReset?.()
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <fieldset
        disabled={isPending}
        className="min-w-0 space-y-5"
      >
        {/* Customer demographics */}

        <SectionCard
          title="Customer Demographics"
          description="Basic customer profile information"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField
              label="Gender"
              options={[
                { label: 'Male', value: 'Male' },
                { label: 'Female', value: 'Female' },
              ]}
              error={errors.gender?.message}
              {...register('gender')}
            />

            <SelectField
              label="Senior Citizen"
              options={[
                { label: 'No', value: 0 },
                { label: 'Yes', value: 1 },
              ]}
              error={errors.SeniorCitizen?.message}
              {...register('SeniorCitizen', {
                setValueAs: (value) => Number(value),
              })}
            />

            <SelectField
              label="Partner"
              options={yesNoOptions}
              error={errors.Partner?.message}
              {...register('Partner')}
            />

            <SelectField
              label="Dependents"
              options={yesNoOptions}
              error={errors.Dependents?.message}
              {...register('Dependents')}
            />
          </div>
        </SectionCard>

        {/* Customer services */}

        <SectionCard
          title="Customer Services"
          description="Subscribed phone and internet services"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField
              label="Phone Service"
              options={yesNoOptions}
              error={errors.PhoneService?.message}
              {...register('PhoneService', {
                onChange: (event) =>
                  handlePhoneServiceChange(event.target.value),
              })}
            />

            <SelectField
              label="Multiple Lines"
              options={multipleLinesOptions}
              error={errors.MultipleLines?.message}
              {...register('MultipleLines')}
            />

            <SelectField
              label="Internet Service"
              options={[
                { label: 'DSL', value: 'DSL' },
                { label: 'Fiber optic', value: 'Fiber optic' },
                { label: 'No internet', value: 'No' },
              ]}
              error={errors.InternetService?.message}
              {...register('InternetService', {
                onChange: (event) =>
                  handleInternetServiceChange(event.target.value),
              })}
            />

            {internetServiceFields.map((field) => (
              <SelectField
                key={field.name}
                label={field.label}
                options={internetDependentOptions}
                error={errors[field.name]?.message}
                {...register(field.name)}
              />
            ))}
          </div>
        </SectionCard>

        {/* Contract and billing */}

        <SectionCard
          title="Contract & Billing"
          description="Customer relationship and financial information"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <NumberField
              label="Tenure (months)"
              min={0}
              max={72}
              step={1}
              error={errors.tenure?.message}
              {...register('tenure', {
                valueAsNumber: true,
              })}
            />

            <SelectField
              label="Contract"
              options={[
                {
                  label: 'Month-to-month',
                  value: 'Month-to-month',
                },
                { label: 'One year', value: 'One year' },
                { label: 'Two year', value: 'Two year' },
              ]}
              error={errors.Contract?.message}
              {...register('Contract')}
            />

            <SelectField
              label="Paperless Billing"
              options={yesNoOptions}
              error={errors.PaperlessBilling?.message}
              {...register('PaperlessBilling')}
            />

            <SelectField
              label="Payment Method"
              options={[
                {
                  label: 'Electronic check',
                  value: 'Electronic check',
                },
                {
                  label: 'Mailed check',
                  value: 'Mailed check',
                },
                {
                  label: 'Bank transfer (automatic)',
                  value: 'Bank transfer (automatic)',
                },
                {
                  label: 'Credit card (automatic)',
                  value: 'Credit card (automatic)',
                },
              ]}
              error={errors.PaymentMethod?.message}
              {...register('PaymentMethod')}
            />

            <NumberField
              label="Monthly Charges ($)"
              min={0}
              step="any"
              error={errors.MonthlyCharges?.message}
              {...register('MonthlyCharges', {
                valueAsNumber: true,
              })}
            />

            <NumberField
              label="Total Charges ($)"
              min={0}
              step="any"
              error={errors.TotalCharges?.message}
              {...register('TotalCharges', {
                valueAsNumber: true,
              })}
            />
          </div>
        </SectionCard>

        {/* Form actions */}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={isPending}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <Activity size={18} />
            )}

            {isPending ? 'Processing...' : submitLabel}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={isPending}
            className="flex items-center justify-center gap-2 rounded-lg border border-line-default bg-surface-card px-5 py-3 text-sm font-medium text-ink-primary hover:bg-surface-muted disabled:opacity-60"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </fieldset>
    </form>
  )
}