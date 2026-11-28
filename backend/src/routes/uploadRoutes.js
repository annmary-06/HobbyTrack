import { Router } from 'express';
import { handleImageUpload } from '../controllers/uploadController.js';
import { protect } from '../middleware/auth.js';
import { uploadSingleImage } from '../middleware/upload.js';

const router = Router();

router.post('/', protect, uploadSingleImage, handleImageUpload);

export default router;
