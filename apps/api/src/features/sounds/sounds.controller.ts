import type { Request, Response, NextFunction } from 'express';
import { soundService } from './sounds.service.js';
import { createSoundBodySchema, updateSoundBodySchema, soundIdParamSchema } from './sounds.schema.js';
import { AppError } from '../../lib/errors/index.js';

export const soundController = {
  /**
   * GET /sounds — list all sounds
   */
  list: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const sounds = await soundService.list();
      res.json(sounds);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /sounds/:id — get a single sound
   */
  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = soundIdParamSchema.parse(req.params);
      const found = await soundService.findById(id);
      res.json(found);
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /sounds — create a new sound (multipart form-data)
   */
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const file = req.file;
      if (!file) {
        throw new AppError('Audio file is required', 400);
      }

      // Validate text fields from the multipart form
      const body = createSoundBodySchema.parse(req.body);

      const audioUrl = `/uploads/${file.filename}`;
      const created = await soundService.create({ ...body, audioUrl });
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /sounds/:id — update sound metadata
   */
  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = soundIdParamSchema.parse(req.params);
      const body = updateSoundBodySchema.parse(req.body);
      const updated = await soundService.update(id, body);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /sounds/:id — delete a sound and its audio file
   */
  delete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = soundIdParamSchema.parse(req.params);
      await soundService.delete(id);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  },
};
