import { z } from 'zod'

const yesNo = z.enum(['Yes', 'No'])

const internetDependentService = z.enum([
  'Yes',
  'No',
  'No internet service',
])

export const customerSchema = z
  .object({
    // Demographics

    gender: z.enum(['Male', 'Female']),

    SeniorCitizen: z.union([
      z.literal(0),
      z.literal(1),
    ]),

    Partner: yesNo,

    Dependents: yesNo,

    // Customer relationship

    tenure: z
      .number()
      .int('Tenure must be a whole number')
      .min(0, 'Tenure cannot be negative')
      .max(72, 'Tenure cannot exceed 72 months'),

    // Phone services

    PhoneService: yesNo,

    MultipleLines: z.enum([
      'Yes',
      'No',
      'No phone service',
    ]),

    // Internet services

    InternetService: z.enum([
      'DSL',
      'Fiber optic',
      'No',
    ]),

    OnlineSecurity: internetDependentService,

    OnlineBackup: internetDependentService,

    DeviceProtection: internetDependentService,

    TechSupport: internetDependentService,

    StreamingTV: internetDependentService,

    StreamingMovies: internetDependentService,

    // Contract and billing

    Contract: z.enum([
      'Month-to-month',
      'One year',
      'Two year',
    ]),

    PaperlessBilling: yesNo,

    PaymentMethod: z.enum([
      'Electronic check',
      'Mailed check',
      'Bank transfer (automatic)',
      'Credit card (automatic)',
    ]),

    // Financial information

    MonthlyCharges: z
      .number()
      .min(0, 'Monthly charges cannot be negative'),

    TotalCharges: z
      .number()
      .min(0, 'Total charges cannot be negative'),
  })

  .strict()

  .superRefine((customer, ctx) => {
    // Phone service consistency

    if (
      customer.PhoneService === 'No' &&
      customer.MultipleLines !== 'No phone service'
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['MultipleLines'],
        message:
          'Select No phone service when phone service is inactive',
      })
    }

    if (
      customer.PhoneService === 'Yes' &&
      customer.MultipleLines === 'No phone service'
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['MultipleLines'],
        message:
          'Select Yes or No when phone service is active',
      })
    }

    // Internet service consistency

    const internetServices = [
      'OnlineSecurity',
      'OnlineBackup',
      'DeviceProtection',
      'TechSupport',
      'StreamingTV',
      'StreamingMovies',
    ] as const

    for (const service of internetServices) {
      const value = customer[service]

      if (
        customer.InternetService === 'No' &&
        value !== 'No internet service'
      ) {
        ctx.addIssue({
          code: 'custom',
          path: [service],
          message:
            'Select No internet service when internet is inactive',
        })
      }

      if (
        customer.InternetService !== 'No' &&
        value === 'No internet service'
      ) {
        ctx.addIssue({
          code: 'custom',
          path: [service],
          message:
            'Select Yes or No when internet service is active',
        })
      }
    }
  })

export type CustomerFormValues = z.infer<
  typeof customerSchema
>