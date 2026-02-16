import { z } from 'zod';

export const sessionStatusSchema = z.enum(['completed', 'ended_early', 'retry_scheduled']);

/**
 * Body validation for POST /sessions
 */
export const createSessionBodySchema = z.object({
  soundId: z.string().min(1, 'Sound ID is required'),
  soundName: z.string().min(1, 'Sound name is required'),
  sessionNumber: z.number().int().positive(),
  plannedVolume: z.number().int().min(0).max(100),
  actualVolume: z.number().int().min(0).max(100),
  durationCompleted: z.number().min(0), // in minutes
  fullSessionCompleted: z.boolean(),
  behavioralNotes: z.string().default(''),
  status: sessionStatusSchema,
});

/**
 * Body validation for PATCH /sessions/:id
 */
export const updateSessionBodySchema = z.object({
  behavioralNotes: z.string().optional(),
  status: sessionStatusSchema.optional(),
});

/**
 * URL params
 */
export const sessionIdParamSchema = z.object({
  id: z.string().min(1, 'Session ID is required'),
});

// ---------- Types ----------

export type CreateSessionBody = z.infer<typeof createSessionBodySchema>;
export type UpdateSessionBody = z.infer<typeof updateSessionBodySchema>;
