import { db } from '../../lib/db/index.js';
import { trainingPlan } from './training-plans.table.js';
import { eq } from 'drizzle-orm';
import { NotFoundError } from '../../lib/errors/index.js';
import type { UpsertPlanBody } from './training-plans.schema.js';

export const trainingPlanService = {
  /**
   * List all training plans.
   */
  async list() {
    return db.select().from(trainingPlan);
  },

  /**
   * Get plan for a specific sound.
   */
  async findBySoundId(soundId: string) {
    const [found] = await db
      .select()
      .from(trainingPlan)
      .where(eq(trainingPlan.soundId, soundId));
    if (!found) throw new NotFoundError('Training plan not found');
    return found;
  },

  /**
   * Upsert (create or update) a training plan.
   */
  async upsert(data: UpsertPlanBody) {
    const [result] = await db
      .insert(trainingPlan)
      .values({
        soundId: data.soundId,
        currentSessionNumber: data.currentSessionNumber,
        currentVolumeLevel: data.currentVolumeLevel,
        progressionStrategy: data.progressionStrategy,
        sessionsAtCurrentLevel: data.sessionsAtCurrentLevel,
        sessionsRequiredToProgress: data.sessionsRequiredToProgress,
        lastSessionDate: data.lastSessionDate ? new Date(data.lastSessionDate) : null,
        retryScheduled: data.retryScheduled,
      })
      .onConflictDoUpdate({
        target: trainingPlan.soundId,
        set: {
          currentSessionNumber: data.currentSessionNumber,
          currentVolumeLevel: data.currentVolumeLevel,
          progressionStrategy: data.progressionStrategy,
          sessionsAtCurrentLevel: data.sessionsAtCurrentLevel,
          sessionsRequiredToProgress: data.sessionsRequiredToProgress,
          lastSessionDate: data.lastSessionDate ? new Date(data.lastSessionDate) : null,
          retryScheduled: data.retryScheduled,
        },
      })
      .returning();
    return result;
  },

  /**
   * Delete a training plan for a sound.
   */
  async delete(soundId: string) {
    const [deleted] = await db
      .delete(trainingPlan)
      .where(eq(trainingPlan.soundId, soundId))
      .returning();
    if (!deleted) throw new NotFoundError('Training plan not found');
  },
};
