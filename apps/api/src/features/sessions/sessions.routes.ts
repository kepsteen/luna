import { Router, type Router as RouterType } from 'express';
import { sessionController } from './sessions.controller.js';

const router: RouterType = Router();

// List sessions (with query filters: ?soundId=X&limit=N&sort=recent)
router.get('/', sessionController.list);

// Get single session
router.get('/:id', sessionController.getById);

// Create session
router.post('/', sessionController.create);

// Update session
router.patch('/:id', sessionController.update);

export default router;
