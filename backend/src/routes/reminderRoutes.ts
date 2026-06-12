import { Router } from 'express';
import { createReminder, getReminders, deleteReminder } from '../controllers/reminderController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.use(protect);

router.route('/')
  .post(createReminder)
  .get(getReminders);

router.route('/:id')
  .delete(deleteReminder);

export default router;