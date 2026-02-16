import { useQuery, useMutation, useQueryClient, queryOptions } from '@tanstack/react-query';
import { request } from './client';
import type { Session } from '@/lib/types';
import { statsKeys } from './stats';

// ===== Keys =====

export const sessionKeys = {
  all: ['sessions'] as const,
  bySound: (soundId: string) => ['sessions', { soundId }] as const,
  recent: (limit: number) => ['sessions', { recent: true, limit }] as const,
};

// ===== Fetchers =====

const fetchSessions = () => request<Session[]>('/sessions');
const fetchSessionsBySound = (soundId: string) => request<Session[]>(`/sessions?soundId=${soundId}`);
const fetchRecentSessions = (limit: number) => request<Session[]>(`/sessions?limit=${limit}&sort=recent`);

export interface CreateSessionInput {
  soundId: string;
  soundName: string;
  sessionNumber: number;
  plannedVolume: number;
  actualVolume: number;
  durationCompleted: number;
  fullSessionCompleted: boolean;
  behavioralNotes: string;
  status: Session['status'];
}

const createSession = (input: CreateSessionInput) =>
  request<Session>('/sessions', { method: 'POST', body: JSON.stringify(input) });

const updateSession = (id: string, input: Partial<CreateSessionInput>) =>
  request<Session>(`/sessions/${id}`, { method: 'PATCH', body: JSON.stringify(input) });

// ===== Query Options =====

export const sessionQueries = {
  list: () =>
    queryOptions({
      queryKey: sessionKeys.all,
      queryFn: fetchSessions,
    }),

  bySound: (soundId: string) =>
    queryOptions({
      queryKey: sessionKeys.bySound(soundId),
      queryFn: () => fetchSessionsBySound(soundId),
      enabled: !!soundId,
    }),

  recent: (limit = 5) =>
    queryOptions({
      queryKey: sessionKeys.recent(limit),
      queryFn: () => fetchRecentSessions(limit),
    }),
};

// ===== Hooks =====

export function useSessions() {
  return useQuery(sessionQueries.list());
}

export function useSessionsBySound(soundId: string | undefined) {
  return useQuery(sessionQueries.bySound(soundId!));
}

export function useRecentSessions(limit = 5) {
  return useQuery(sessionQueries.recent(limit));
}

export function useCreateSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createSession,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: sessionKeys.all });
      qc.invalidateQueries({ queryKey: sessionKeys.bySound(vars.soundId) });
      qc.invalidateQueries({ queryKey: statsKeys.all });
    },
  });
}

export function useUpdateSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string } & Partial<CreateSessionInput>) =>
      updateSession(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: sessionKeys.all });
      qc.invalidateQueries({ queryKey: statsKeys.all });
    },
  });
}
