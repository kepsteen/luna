import { Router, type Router as RouterType } from 'express';
import multer from 'multer';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { soundController } from './sounds.controller.js';
import { createRouteHandler } from 'uploadthing/express';
import { uploadRouter } from '@/lib/uploadthing/uploadthing.js';

// Ensure uploads directory exists
const uploadsDir = path.resolve('uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for audio file storage
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.webm';
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max per PRD
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = [
      'audio/webm',
      'audio/wav',
      'audio/wave',
      'audio/x-wav',
      'audio/ogg',
      'audio/mpeg',
      'audio/mp4',
      'audio/mp3',
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported audio format: ${file.mimetype}`));
    }
  },
});

const router: RouterType = Router();

// List all sounds
router.get('/', soundController.list);

// Get single sound
router.get('/:id', soundController.getById);

// Create sound (multipart form with audio file)
router.post('/', createRouteHandler({
    router: uploadRouter,
    // config: { ... },
  }), soundController.create);

// Update sound metadata
router.patch('/:id', soundController.update);

// Delete sound
router.delete('/:id', soundController.delete);

export default router;
