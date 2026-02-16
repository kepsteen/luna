import { useQuery, queryOptions } from '@tanstack/react-query';
import { request } from './client';

// ===== Keys =====

export const statsKeys = {
  all: ['stats'] as const,
  dashboard: ['stats', 'dashboard'] as const,
};

// ===== Types =====

export interface DashboardStats {
  streak: number;
  totalSessions: number;
  totalTrainingMinutes: number;
}

// ===== Fetchers =====

const fetchDashboardStats = () => request<DashboardStats>('/stats/dashboard');

// ===== Query Options =====

export const statsQueries = {
  dashboard: () =>
    queryOptions({
      queryKey: statsKeys.dashboard,
      queryFn: fetchDashboardStats,
    }),
};

// ===== Hooks =====

export function useDashboardStats() {
  return useQuery(statsQueries.dashboard());
}
