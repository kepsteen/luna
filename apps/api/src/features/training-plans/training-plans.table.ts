import { pgTable, text, timestamp, integer, boolean } from 'drizzle-orm/pg-core';
import { sound } from '../sounds/sounds.table';

/**
 * Training plans table — stores per-sound training progression state.
 * soundId is the primary key (one plan per sound).
 */
export const trainingPlan = pgTable('training_plan', {
  soundId: text('sound_id')
    .primaryKey()
    .references(() => sound.id, { onDelete: 'cascade' }),
  currentSessionNumber: integer('current_session_number').notNull().default(1),
  currentVolumeLevel: integer('current_volume_level').notNull().default(5), // start at 5%
  progressionStrategy: text('progression_strategy').notNull().default('conservative'),
  sessionsAtCurrentLevel: integer('sessions_at_current_level').notNull().default(0),
  sessionsRequiredToProgress: integer('sessions_required_to_progress').notNull().default(3),
  lastSessionDate: timestamp('last_session_date'),
  retryScheduled: boolean('retry_scheduled').notNull().default(false),
});
