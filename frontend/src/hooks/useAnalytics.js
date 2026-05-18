import { useQuery } from '@tanstack/react-query'
import {
  getSummary,
  getMonthlyTrend,
  getCategoryBreakdown,
  getDailySpend,
} from '../api/analytics'

export function useSummary() {
  return useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn: getSummary,
  })
}

export function useMonthlyTrend() {
  return useQuery({
    queryKey: ['analytics', 'monthly-trend'],
    queryFn: getMonthlyTrend,
  })
}

export function useCategoryBreakdown() {
  return useQuery({
    queryKey: ['analytics', 'by-category'],
    queryFn: getCategoryBreakdown,
  })
}

export function useDailySpend() {
  return useQuery({
    queryKey: ['analytics', 'daily-spend'],
    queryFn: getDailySpend,
  })
}