import crypto from 'node:crypto';
import { db } from '../../lib/db/index.js';
import { trainingSession } from './sessions.table.js';
import { eq, desc, sql } from 'drizzle-orm';
import { NotFoundError } from '../../lib/errors/index.js';
import type { CreateSessionBody, UpdateSessionBody } from './sessions.schema.js';

export const sessionService = {
  /**
   * List all sessions, ordered by timestamp descending.
   * Supports optional filters: soundId, limit, sort.
   */
  async list(options?: { soundId?: string; limit?: number; sort?: string }) {
    let query = db.select().from(trainingSession).orderBy(desc(trainingSession.timestamp)).$dynamic();

    if (options?.soundId) {
      query = query.where(eq(trainingSession.soundId, options.soundId));
    }

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    return query;
  },

  /**
   * Get a single session by ID.
   */
  async findById(id: string) {
    const [found] = await db.select().from(trainingSession).where(eq(trainingSession.id, id));
    if (!found) throw new NotFoundError('Session not found');
    return found;
  },

  /**
   * Create a new session.
   */
  async create(data: CreateSessionBody) {
    const id = crypto.randomUUID();
    const [created] = await db
      .insert(trainingSession)
      .values({
        id,
        soundId: data.soundId,
        soundName: data.soundName,
        sessionNumber: data.sessionNumber,
        plannedVolume: data.plannedVolume,
        actualVolume: data.actualVolume,
        durationCompleted: data.durationCompleted,
        fullSessionCompleted: data.fullSessionCompleted,
        behavioralNotes: data.behavioralNotes,
        status: data.status,
      })
      .returning();
    return created;
  },

  /**
   * Update session (notes and status only).
   */
  async update(id: string, data: UpdateSessionBody) {
    const [updated] = await db
      .update(trainingSession)
      .set(data)
      .where(eq(trainingSession.id, id))
      .returning();
    if (!updated) throw new NotFoundError('Session not found');
    return updated;
  },

  /**
   * Dashboard stats: streak, total sessions, total training minutes.
   */
  async getDashboardStats() {
    // Total sessions & total minutes
    const [totals] = await db
      .select({
        totalSessions: sql<number>`count(*)::int`,
        totalTrainingMinutes: sql<number>`coalesce(sum(${trainingSession.durationCompleted}), 0)::real`,
      })
      .from(trainingSession);

    // Calculate streak: count consecutive days with sessions ending at today
    const streakResult = await db.execute(sql`
      WITH session_dates AS (
        SELECT DISTINCT date_trunc('day', ${trainingSession.timestamp})::date AS d
        FROM ${trainingSession}
      ),
      numbered AS (
        SELECT d, d - (ROW_NUMBER() OVER (ORDER BY d))::int AS grp
        FROM session_dates
      ),
      streaks AS (
        SELECT grp, MIN(d) AS start_date, MAX(d) AS end_date, COUNT(*) AS streak_len
        FROM numbered
        GROUP BY grp
      )
      SELECT CASE
        WHEN EXISTS (
          SELECT 1 FROM streaks
          WHERE end_date >= CURRENT_DATE - INTERVAL '1 day'
        )
        THEN (
          SELECT streak_len FROM streaks
          WHERE end_date >= CURRENT_DATE - INTERVAL '1 day'
          ORDER BY end_date DESC
          LIMIT 1
        )
        ELSE 0
      END AS streak
    `);

    const streak = Number(streakResult.rows?.[0]?.streak ?? 0);

    return {
      streak,
      totalSessions: totals?.totalSessions ?? 0,
      totalTrainingMinutes: Math.round((totals?.totalTrainingMinutes ?? 0) * 10) / 10,
    };
  },
};
