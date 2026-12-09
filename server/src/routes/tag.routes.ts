import { Router } from 'express';
import { body } from 'express-validator';
import tagController from '../controllers/tag.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', tagController.getAll);

router.get('/popular', tagController.getPopular);

router.get('/recent', tagController.getRecent);

router.get('/:id', tagController.getById);

router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('color').notEmpty().withMessage('Color is required'),
  ],
  tagController.create
);

router.put(
  '/:id',
  [
    body('name').optional().notEmpty().withMessage('Name cannot be empty'),
    body('color').optional().notEmpty().withMessage('Color cannot be empty'),
  ],
  tagController.update
);

router.delete('/:id', tagController.delete);

export default router;
