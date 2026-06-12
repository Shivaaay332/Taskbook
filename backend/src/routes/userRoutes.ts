import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/userController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

// Apply the 'protect' middleware to all routes in this file
// Iska matlab in routes ko access karne ke liye token zaroori hai
router.use(protect);

// Route: GET /api/v1/users/me
router.get('/me', getProfile);

// Route: PUT /api/v1/users/me
router.put('/me', updateProfile);

export default router;