import { useQuery, useMutation, useQueryClient, queryOptions } from '@tanstack/react-query';
import { request } from './client';
import type { TrainingPlan } from '@/lib/types';

// ===== Keys =====

export const planKeys = {
  all: ['training-plans'] as const,
  bySound: (soundId: string) => ['training-plans', soundId] as const,
};

// ===== Fetchers =====

const fetchPlans = () => request<TrainingPlan[]>('/training-plans');
const fetchPlan = (soundId: string) => request<TrainingPlan>(`/training-plans/${soundId}`);
const upsertPlan = (plan: TrainingPlan) =>
  request<TrainingPlan>(`/training-plans/${plan.soundId}`, { method: 'PUT', body: JSON.stringify(plan) });
const deletePlan = (soundId: string) =>
  request<void>(`/training-plans/${soundId}`, { method: 'DELETE' });

// ===== Query Options =====

export const planQueries = {
  list: () =>
    queryOptions({
      queryKey: planKeys.all,
      queryFn: fetchPlans,
    }),

  bySound: (soundId: string) =>
    queryOptions({
      queryKey: planKeys.bySound(soundId),
      queryFn: () => fetchPlan(soundId),
      enabled: !!soundId,
    }),
};

// ===== Hooks =====

export function useTrainingPlans() {
  return useQuery(planQueries.list());
}

export function useTrainingPlan(soundId: string | undefined) {
  return useQuery(planQueries.bySound(soundId!));
}

export function useUpsertTrainingPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: upsertPlan,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: planKeys.all });
      qc.invalidateQueries({ queryKey: planKeys.bySound(vars.soundId) });
    },
  });
}

export function useDeleteTrainingPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deletePlan,
    onSuccess: () => qc.invalidateQueries({ queryKey: planKeys.all }),
  });
}
