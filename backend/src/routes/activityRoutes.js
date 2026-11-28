import { Router } from 'express';
import { body } from 'express-validator';
import {
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity,
} from '../controllers/activityController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', getActivities);

router.post(
  '/',
  [
    body('hobby').notEmpty().withMessage('Hobby selection is required.'),
    body('date').optional().isISO8601().withMessage('Invalid activity date.'),
  ],
  handleValidation,
  createActivity
);

router.put('/:id', updateActivity);
router.delete('/:id', deleteActivity);

export default router;
