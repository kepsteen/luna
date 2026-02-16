import type { Request, Response, NextFunction } from 'express';
import { trainingPlanService } from './training-plans.service.js';
import { upsertPlanBodySchema, soundIdParamSchema } from './training-plans.schema.js';

export const trainingPlanController = {
  /**
   * GET /training-plans — list all plans
   */
  list: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const plans = await trainingPlanService.list();
      res.json(plans);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /training-plans/:soundId — get plan for a sound
   */
  getBySoundId: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { soundId } = soundIdParamSchema.parse(req.params);
      const plan = await trainingPlanService.findBySoundId(soundId);
      res.json(plan);
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /training-plans/:soundId — upsert plan
   */
  upsert: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = upsertPlanBodySchema.parse(req.body);
      const result = await trainingPlanService.upsert(body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /training-plans/:soundId — delete plan
   */
  delete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { soundId } = soundIdParamSchema.parse(req.params);
      await trainingPlanService.delete(soundId);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  },
};
