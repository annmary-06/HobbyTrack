import { Router } from 'express';
import { body } from 'express-validator';
import {
  updateProfile,
  updatePreferences,
  changePassword,
  deleteAccount,
} from '../controllers/profileController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.put(
  '/',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters.'),
    body('email').trim().isEmail().withMessage('Please enter a valid email address.'),
  ],
  handleValidation,
  updateProfile
);

router.put('/preferences', updatePreferences);

router.put(
  '/password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters.'),
  ],
  handleValidation,
  changePassword
);

router.delete('/', deleteAccount);

export default router;
