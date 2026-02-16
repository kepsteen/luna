import { pgTable, text, timestamp, real, integer, boolean, index } from 'drizzle-orm/pg-core';
import { sound } from '../sounds/sounds.table';

/**
 * Training sessions table — stores training session records.
 * Named `training_session` to avoid conflict with auth `session` table.
 */
export const trainingSession = pgTable(
  'training_session',
  {
    id: text('id').primaryKey(), // UUID
    soundId: text('sound_id')
      .notNull()
      .references(() => sound.id, { onDelete: 'cascade' }),
    soundName: text('sound_name').notNull(), // denormalized for display
    sessionNumber: integer('session_number').notNull(),
    timestamp: timestamp('timestamp').defaultNow().notNull(),
    plannedVolume: integer('planned_volume').notNull(), // 0-100
    actualVolume: integer('actual_volume').notNull(), // 0-100
    durationCompleted: real('duration_completed').notNull(), // in minutes
    fullSessionCompleted: boolean('full_session_completed').notNull().default(false),
    behavioralNotes: text('behavioral_notes').notNull().default(''),
    status: text('status').notNull().default('completed'), // 'completed' | 'ended_early' | 'retry_scheduled'
  },
  (table) => [
    index('training_session_sound_id_idx').on(table.soundId),
    index('training_session_timestamp_idx').on(table.timestamp),
  ]
);
