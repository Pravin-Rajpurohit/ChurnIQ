import { BrainCircuit } from 'lucide-react'

import CustomerForm from '../features/prediction/CustomerForm'
import PredictionResult from '../features/prediction/PredictionResult'

import ExplanationSummary from '../features/explainability/ExplanationSummary'
import FeatureContributionTable from '../features/explainability/FeatureContributionTable'

import ShapContributionChart from '../components/charts/ShapContributionChart'

import SectionCard from '../components/ui/SectionCard'
import LoadingState from '../components/ui/LoadingState'
import ErrorState from '../components/ui/ErrorState'

import { useExplainPrediction } from '../hooks/usePrediction'
import { getApiErrorMessage } from '../utils/apiError'

import type {
  CustomerFormValues,
} from '../schemas/customer.schema'

export default function ExplainabilityPage() {
  const explanation = useExplainPrediction()

  function handleExplanation(customer: CustomerFormValues) {
    explanation.mutate(customer)
  }

  function handleReset() {
    explanation.reset()
  }

  return (
    <section className="space-y-6">
      {/* Page heading */}

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-primary">
          AI Explainability
        </h1>

        <p className="mt-2 text-ink-secondary">
          Understand individual customer churn predictions
          through SHAP-based model explanations.
        </p>
      </div>

      {/* Explainability introduction */}

      <div className="flex items-start gap-4 rounded-xl border border-line-default bg-surface-muted p-5">
        <div className="shrink-0 rounded-lg bg-brand-primary/10 p-3">
          <BrainCircuit
            size={24}
            className="text-brand-primary"
          />
        </div>

        <div>
          <h2 className="font-semibold text-ink-primary">
            Explainable Machine Learning
          </h2>

          <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
            SHAP identifies how individual customer attributes
            contribute to the model's churn prediction, helping
            analysts understand the factors behind predicted risk.
          </p>
        </div>
      </div>

      {/* Customer form and prediction result */}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.4fr_1fr]">
        <CustomerForm
          onSubmit={handleExplanation}
          isPending={explanation.isPending}
          onReset={handleReset}
          submitLabel="Generate SHAP Explanation"
        />

        <div className="min-w-0 xl:sticky xl:top-22">
          {explanation.isPending ? (
            <LoadingState message="Calculating SHAP feature contributions..." />
          ) : explanation.isError ? (
            <ErrorState
              message={getApiErrorMessage(explanation.error)}
              onRetry={
                explanation.variables
                  ? () => {
                      if (explanation.variables) {
                        explanation.mutate(explanation.variables)
                      }
                    }
                  : undefined
              }
            />
          ) : explanation.isSuccess ? (
            <PredictionResult
              result={explanation.data.prediction}
            />
          ) : (
            <SectionCard
              title="Explanation Result"
              description="Understand the reasoning behind the prediction"
            >
              <div className="flex min-h-72 flex-col items-center justify-center text-center">
                <div className="rounded-full bg-surface-muted p-6">
                  <BrainCircuit
                    size={40}
                    className="text-brand-primary"
                  />
                </div>

                <h3 className="mt-5 font-semibold text-ink-primary">
                  Ready to Explain
                </h3>

                <p className="mt-2 max-w-72 text-sm leading-relaxed text-ink-secondary">
                  Submit customer information to generate
                  a prediction and discover its individual
                  feature contributions.
                </p>
              </div>
            </SectionCard>
          )}
        </div>
      </div>

      {/* SHAP explanation results */}

      {explanation.isSuccess && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-ink-primary">
              Prediction Explanation
            </h2>

            <p className="mt-1 text-sm text-ink-secondary">
              Analyze the factors contributing to this
              customer's predicted churn risk.
            </p>
          </div>

          <ExplanationSummary
            explanation={explanation.data}
          />

          <ShapContributionChart
            contributions={
              explanation.data.feature_contributions
            }
          />

          <FeatureContributionTable
            contributions={
              explanation.data.feature_contributions
            }
          />
        </div>
      )}

      <footer className="border-t border-line-default py-4 text-center text-xs text-ink-secondary">
        ChurnIQ Customer Intelligence · SHAP Model Explainability
      </footer>
    </section>
  )
}