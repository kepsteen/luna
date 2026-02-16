import { z } from 'zod';

/**
 * Valid sound categories — must stay in sync with the frontend SOUND_CATEGORIES.
 */
export const SOUND_CATEGORIES = [
  'Fireworks',
  'Thunder/Storms',
  'Household',
  'Traffic',
  'Animals',
  'People/Crowds',
  'Construction',
  'Custom',
] as const;

export const soundCategorySchema = z.enum(SOUND_CATEGORIES);

/**
 * Body validation for POST /sounds (multipart — parsed from formData fields).
 */
export const createSoundBodySchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters')
    .trim(),
  category: soundCategorySchema,
  emoji: z.string().min(1).max(10).default('🔊'),
  duration: z.coerce.number().positive('Duration must be positive'),
});

/**
 * Body validation for PATCH /sounds/:id
 */
export const updateSoundBodySchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters')
    .trim()
    .optional(),
  category: soundCategorySchema.optional(),
  emoji: z.string().min(1).max(10).optional(),
});

/**
 * URL params
 */
export const soundIdParamSchema = z.object({
  id: z.string().min(1, 'Sound ID is required'),
});

// ---------- Types ----------

export type CreateSoundBody = z.infer<typeof createSoundBodySchema>;
export type UpdateSoundBody = z.infer<typeof updateSoundBodySchema>;
export type SoundIdParam = z.infer<typeof soundIdParamSchema>;
