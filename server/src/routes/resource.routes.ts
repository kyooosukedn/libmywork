import { Router } from 'express';
import { body } from 'express-validator';
import resourceController from '../controllers/resource.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', resourceController.getAll);

router.get('/:id', resourceController.getById);

router.post(
  '/',
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('type').isIn(['DOCUMENT', 'LINK', 'VIDEO', 'CODE', 'FILE']).withMessage('Invalid type'),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
  ],
  resourceController.create
);

router.put(
  '/:id',
  [
    body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('description').optional().notEmpty().withMessage('Description cannot be empty'),
    body('type').optional().isIn(['DOCUMENT', 'LINK', 'VIDEO', 'CODE', 'FILE']).withMessage('Invalid type'),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
  ],
  resourceController.update
);

router.delete('/:id', resourceController.delete);

router.patch('/:id/favorite', resourceController.toggleFavorite);

router.patch('/:id/archive', resourceController.toggleArchive);

export default router;
