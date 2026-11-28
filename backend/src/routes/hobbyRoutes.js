import { Router } from 'express';
import { body } from 'express-validator';
import {
  getHobbies,
  getHobbyById,
  createHobby,
  updateHobby,
  deleteHobby,
} from '../controllers/hobbyController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { HOBBY_CATEGORY_LIST } from '../models/Hobby.js';

const router = Router();

router.use(protect);

router.get('/', getHobbies);
router.get('/:id', getHobbyById);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Hobby name is required.'),
    body('category').isIn(HOBBY_CATEGORY_LIST).withMessage('Please select a valid category.'),
    body('status').optional().isIn(['Active', 'Paused']).withMessage('Invalid status.'),
  ],
  handleValidation,
  createHobby
);

router.put(
  '/:id',
  [
    body('name').optional().trim().notEmpty().withMessage('Hobby name cannot be empty.'),
    body('category')
      .optional()
      .isIn(HOBBY_CATEGORY_LIST)
      .withMessage('Please select a valid category.'),
    body('status').optional().isIn(['Active', 'Paused']).withMessage('Invalid status.'),
  ],
  handleValidation,
  updateHobby
);

router.delete('/:id', deleteHobby);

export default router;
