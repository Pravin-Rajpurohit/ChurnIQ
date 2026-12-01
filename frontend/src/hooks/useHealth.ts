import { useQuery } from '@tanstack/react-query'
import { getHealth, getReadiness } from '../api/health.api'

export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
    staleTime: 15000,
    refetchInterval: 30000,
    retry: false,
    refetchOnWindowFocus: true,
  })
}

export function useReadiness() {
  return useQuery({
    queryKey: ['readiness'],
    queryFn: getReadiness,
    staleTime: 15000,
    refetchInterval: 30000,
    retry: false,
    refetchOnWindowFocus: true,
  })
}