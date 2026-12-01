import { useMutation } from '@tanstack/react-query'

import {
  predictCustomer,
  explainPrediction,
  predictBatch,
} from '../api/prediction.api'

export function usePredictCustomer() {
  return useMutation({
    mutationKey: ['prediction', 'single'],
    mutationFn: predictCustomer,
    retry: false,
  })
}

export function useExplainPrediction() {
  return useMutation({
    mutationKey: ['prediction', 'explain'],
    mutationFn: explainPrediction,
    retry: false,
  })
}

export function useBatchPrediction() {
  return useMutation({
    mutationKey: ['prediction', 'batch'],
    mutationFn: predictBatch,
    retry: false,
  })
}