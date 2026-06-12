import { Router } from 'express';
import { getCategories, createCategory, deleteCategory } from '../controllers/categoryController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

// Ensure all category routes are protected by authentication
router.use(protect);

// Route: GET & POST /api/v1/categories
router.route('/')
  .get(getCategories)
  .post(createCategory);

// Route: DELETE /api/v1/categories/:id
router.route('/:id')
  .delete(deleteCategory);

export default router;