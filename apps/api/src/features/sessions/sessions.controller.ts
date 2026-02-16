import type { Request, Response, NextFunction } from 'express';
import { sessionService } from './sessions.service.js';
import {
  createSessionBodySchema,
  updateSessionBodySchema,
  sessionIdParamSchema,
} from './sessions.schema.js';

export const sessionController = {
  /**
   * GET /sessions — list all sessions (with optional query params)
   */
  list: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const soundId = req.query.soundId as string | undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const sort = req.query.sort as string | undefined;
      const sessions = await sessionService.list({ soundId, limit, sort });
      res.json(sessions);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /sessions/:id — get a single session
   */
  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = sessionIdParamSchema.parse(req.params);
      const found = await sessionService.findById(id);
      res.json(found);
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /sessions — create a new session
   */
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = createSessionBodySchema.parse(req.body);
      const created = await sessionService.create(body);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /sessions/:id — update session notes/status
   */
  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = sessionIdParamSchema.parse(req.params);
      const body = updateSessionBodySchema.parse(req.body);
      const updated = await sessionService.update(id, body);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /stats/dashboard — dashboard stats
   */
  dashboardStats: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await sessionService.getDashboardStats();
      res.json(stats);
    } catch (err) {
      next(err);
    }
  },
};
