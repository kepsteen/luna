import { Router, type Router as RouterType } from 'express';
import { trainingPlanController } from './training-plans.controller.js';

const router: RouterType = Router();

// List all training plans
router.get('/', trainingPlanController.list);

// Get plan by sound ID
router.get('/:soundId', trainingPlanController.getBySoundId);

// Upsert plan
router.put('/:soundId', trainingPlanController.upsert);

// Delete plan
router.delete('/:soundId', trainingPlanController.delete);

export default router;
