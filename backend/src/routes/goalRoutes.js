import { Router } from 'express';
import { body } from 'express-validator';
import { getGoals, createGoal, updateGoal, deleteGoal } from '../controllers/goalController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', getGoals);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Goal title is required.'),
    body('hobby').notEmpty().withMessage('Related hobby is required.'),
    body('targetValue').isFloat({ gt: 0 }).withMessage('Target value must be greater than 0.'),
    body('currentProgress')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Current progress cannot be negative.'),
    body('deadline').notEmpty().withMessage('Deadline is required.'),
  ],
  handleValidation,
  createGoal
);

router.put('/:id', updateGoal);
router.delete('/:id', deleteGoal);

export default router;
