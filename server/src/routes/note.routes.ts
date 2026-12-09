import { Router } from 'express';
import { body } from 'express-validator';
import noteController from '../controllers/note.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', noteController.getAll);

router.get('/:id', noteController.getById);

router.post(
  '/',
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('content').notEmpty().withMessage('Content is required'),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
  ],
  noteController.create
);

router.put(
  '/:id',
  [
    body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('content').optional().notEmpty().withMessage('Content cannot be empty'),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
  ],
  noteController.update
);

router.delete('/:id', noteController.delete);

router.patch('/:id/pin', noteController.togglePin);

export default router;
