import { useQuery, useMutation, useQueryClient, queryOptions } from '@tanstack/react-query';
import { request, upload } from './client';
import type { Sound } from '@/lib/types';

// ===== Keys =====

export const soundKeys = {
  all: ['sounds'] as const,
  detail: (id: string) => ['sounds', id] as const,
};

// ===== Fetchers =====

const fetchSounds = () => request<Sound[]>('/sounds');
const fetchSound = (id: string) => request<Sound>(`/sounds/${id}`);

export interface CreateSoundInput {
  name: string;
  category: string;
  emoji: string;
  audioBlob: Blob;
  duration: number;
}

const createSound = (input: CreateSoundInput) => {
  const formData = new FormData();
  formData.append('name', input.name);
  formData.append('category', input.category);
  formData.append('emoji', input.emoji);
  formData.append('duration', String(input.duration));
  formData.append('audio', input.audioBlob);
  return upload<Sound>('/sounds', formData);
};

const updateSound = (id: string, input: Partial<Pick<Sound, 'name' | 'category' | 'emoji'>>) =>
  request<Sound>(`/sounds/${id}`, { method: 'PATCH', body: JSON.stringify(input) });

const deleteSound = (id: string) =>
  request<void>(`/sounds/${id}`, { method: 'DELETE' });

// ===== Query Options =====

export const soundQueries = {
  list: () =>
    queryOptions({
      queryKey: soundKeys.all,
      queryFn: fetchSounds,
    }),

  detail: (id: string) =>
    queryOptions({
      queryKey: soundKeys.detail(id),
      queryFn: () => fetchSound(id),
      enabled: !!id,
    }),
};

// ===== Hooks =====

export function useSounds() {
  return useQuery(soundQueries.list());
}

export function useSound(id: string | undefined) {
  return useQuery(soundQueries.detail(id!));
}

export function useCreateSound() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createSound,
    onSuccess: () => qc.invalidateQueries({ queryKey: soundKeys.all }),
  });
}

export function useUpdateSound() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string } & Partial<Pick<Sound, 'name' | 'category' | 'emoji'>>) =>
      updateSound(id, input),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: soundKeys.all });
      qc.invalidateQueries({ queryKey: soundKeys.detail(vars.id) });
    },
  });
}

export function useDeleteSound() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteSound,
    onSuccess: () => qc.invalidateQueries({ queryKey: soundKeys.all }),
  });
}
