import { Router } from 'express';
import { body } from 'express-validator';
import {
  getJournals,
  createJournal,
  updateJournal,
  deleteJournal,
} from '../controllers/journalController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', getJournals);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Journal title is required.'),
    body('hobby').notEmpty().withMessage('Related hobby is required.'),
    body('description').trim().notEmpty().withMessage('Journal description is required.'),
  ],
  handleValidation,
  createJournal
);

router.put('/:id', updateJournal);
router.delete('/:id', deleteJournal);

export default router;
