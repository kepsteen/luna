import { z } from 'zod';

export const progressionStrategySchema = z.enum(['conservative', 'moderate']);

/**
 * Body for PUT /training-plans/:soundId (upsert)
 */
export const upsertPlanBodySchema = z.object({
  soundId: z.string().min(1, 'Sound ID is required'),
  currentSessionNumber: z.number().int().positive().default(1),
  currentVolumeLevel: z.number().int().min(0).max(100).default(5),
  progressionStrategy: progressionStrategySchema.default('conservative'),
  sessionsAtCurrentLevel: z.number().int().min(0).default(0),
  sessionsRequiredToProgress: z.number().int().positive().default(3),
  lastSessionDate: z.string().optional(), // ISO 8601
  retryScheduled: z.boolean().default(false),
});

export const soundIdParamSchema = z.object({
  soundId: z.string().min(1, 'Sound ID is required'),
});

// ---------- Types ----------

export type UpsertPlanBody = z.infer<typeof upsertPlanBodySchema>;
