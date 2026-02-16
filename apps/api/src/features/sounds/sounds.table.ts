import { pgTable, text, timestamp, real, index } from 'drizzle-orm/pg-core';

/**
 * Sounds table — stores metadata for user-recorded trigger sounds.
 * Audio files are stored on the filesystem; `audioUrl` holds the serving path.
 */
export const sound = pgTable(
  'sound',
  {
    id: text('id').primaryKey(), // UUID
    name: text('name').notNull(),
    category: text('category').notNull(),
    emoji: text('emoji').notNull().default('🔊'),
    dateAdded: timestamp('date_added').defaultNow().notNull(),
    audioUrl: text('audio_url').notNull(), // e.g. /uploads/abc123.webm
    duration: real('duration').notNull(), // seconds
  },
  (table) => [
    index('sound_category_idx').on(table.category),
    index('sound_dateAdded_idx').on(table.dateAdded),
  ]
);
