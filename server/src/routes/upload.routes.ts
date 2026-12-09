import { Router } from 'express';
import uploadController from '../controllers/upload.controller';
import { authenticate } from '../middleware/auth.middleware';
import { uploadSingle, uploadMultiple } from '../middleware/upload.middleware';

const router = Router();

router.use(authenticate);

// Upload single file
router.post('/single', uploadSingle, uploadController.uploadFile);

// Upload multiple files
router.post('/multiple', uploadMultiple, uploadController.uploadMultipleFiles);

// Delete file
router.delete('/:filename', uploadController.deleteFile);

export default router;
