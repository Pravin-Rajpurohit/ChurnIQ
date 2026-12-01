import { Activity } from 'lucide-react'

import CustomerForm from '../features/prediction/CustomerForm'
import PredictionResult from '../features/prediction/PredictionResult'

import LoadingState from '../components/ui/LoadingState'
import ErrorState from '../components/ui/ErrorState'
import SectionCard from '../components/ui/SectionCard'

import { usePredictCustomer } from '../hooks/usePrediction'
import { getApiErrorMessage } from '../utils/apiError'

import type {
  CustomerFormValues,
} from '../schemas/customer.schema'

export default function PredictionPage() {
  const prediction = usePredictCustomer()

  function handlePrediction(customer: CustomerFormValues) {
    prediction.mutate(customer)
  }

  function handleReset() {
    prediction.reset()
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-primary">
          Customer Prediction
        </h1>

        <p className="mt-2 text-ink-secondary">
          Assess individual customer churn risk using machine learning.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.4fr_1fr]">
        <CustomerForm
          onSubmit={handlePrediction}
          isPending={prediction.isPending}
          onReset={handleReset}
        />

        <div className="min-w-0 space-y-4 xl:sticky xl:top-22">
          {prediction.isPending ? (
            <LoadingState message="Analyzing customer churn risk..." />
          ) : prediction.isError ? (
            <ErrorState
              message={getApiErrorMessage(prediction.error)}
              onRetry={
                prediction.variables
                  ? () => {
                      if (prediction.variables) {
                        prediction.mutate(prediction.variables)
                      }
                    }
                  : undefined
              }
            />
          ) : prediction.isSuccess ? (
            <PredictionResult result={prediction.data} />
          ) : (
            <SectionCard
              title="Prediction Result"
              description="Your customer risk assessment will appear here"
            >
              <div className="flex min-h-72 flex-col items-center justify-center text-center">
                <div className="rounded-full bg-surface-muted p-6">
                  <Activity
                    size={40}
                    className="text-brand-primary"
                  />
                </div>

                <h3 className="mt-5 font-semibold text-ink-primary">
                  Ready to Predict
                </h3>

                <p className="mt-2 max-w-64 text-sm leading-relaxed text-ink-secondary">
                  Complete the customer information and submit
                  the form to generate a churn prediction.
                </p>
              </div>
            </SectionCard>
          )}
        </div>
      </div>
    </section>
  )
}