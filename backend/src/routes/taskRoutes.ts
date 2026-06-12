import { Router } from 'express';
import { createTask, getTasks, updateTask, deleteTask } from '../controllers/taskController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

// Ensure all task routes are protected
router.use(protect);

// Route: GET & POST /api/v1/tasks
router.route('/')
  .get(getTasks)
  .post(createTask);

// Route: PUT & DELETE /api/v1/tasks/:id
router.route('/:id')
  .put(updateTask)
  .delete(deleteTask);

export default router;