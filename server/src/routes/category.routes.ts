import { Router } from 'express';
import { body } from 'express-validator';
import categoryController from '../controllers/category.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', categoryController.getAll);

router.get('/:id', categoryController.getById);

router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('color').notEmpty().withMessage('Color is required'),
  ],
  categoryController.create
);

router.put(
  '/:id',
  [
    body('name').optional().notEmpty().withMessage('Name cannot be empty'),
    body('color').optional().notEmpty().withMessage('Color cannot be empty'),
  ],
  categoryController.update
);

router.delete('/:id', categoryController.delete);

router.patch('/:id/move', categoryController.move);

export default router;
