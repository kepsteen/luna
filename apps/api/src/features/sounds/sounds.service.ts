import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { db } from '../../lib/db/index.js';
import { sound } from './sounds.table.js';
import { eq, desc, ilike } from 'drizzle-orm';
import { NotFoundError } from '../../lib/errors/index.js';
import type { CreateSoundBody, UpdateSoundBody } from './sounds.schema.js';

export const soundService = {
  /**
   * List all sounds, ordered by date added descending.
   */
  async list() {
    return db.select().from(sound).orderBy(desc(sound.dateAdded));
  },

  /**
   * Get a single sound by ID.
   */
  async findById(id: string) {
    const [found] = await db.select().from(sound).where(eq(sound.id, id));
    if (!found) throw new NotFoundError('Sound not found');
    return found;
  },

  /**
   * Create a new sound entry.
   * The audio file has already been saved by multer; we just store the metadata.
   */
  async create(data: CreateSoundBody & { audioUrl: string }) {
    const id = crypto.randomUUID();
    const [created] = await db
      .insert(sound)
      .values({
        id,
        name: data.name,
        category: data.category,
        emoji: data.emoji,
        duration: data.duration,
        audioUrl: data.audioUrl,
      })
      .returning();
    return created;
  },

  /**
   * Partial update (name, category, emoji only — audio is immutable for now).
   */
  async update(id: string, data: UpdateSoundBody) {
    const [updated] = await db
      .update(sound)
      .set(data)
      .where(eq(sound.id, id))
      .returning();
    if (!updated) throw new NotFoundError('Sound not found');
    return updated;
  },

  /**
   * Delete a sound and its audio file from disk.
   */
  async delete(id: string) {
    const existing = await this.findById(id); // throws if not found

    // Remove file from disk (best-effort)
    try {
      const filePath = path.resolve('uploads', path.basename(existing.audioUrl));
      await fs.unlink(filePath);
    } catch {
      // file may already be gone — not critical
    }

    await db.delete(sound).where(eq(sound.id, id));
  },
};
