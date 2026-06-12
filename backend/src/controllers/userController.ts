import { Request, Response } from 'express';
import prisma from '../config/db';

// ==========================================
// GET CURRENT USER PROFILE
// ==========================================
export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    // req.user is already populated by our 'protect' middleware
    const user = req.user;

    if (!user) {
      res.status(404).json({ status: 'error', message: 'User not found' });
      return;
    }

    res.status(200).json({
      status: 'success',
      data: {
        user
      }
    });
  } catch (error: any) {
    console.error('Get Profile Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};

// ==========================================
// UPDATE USER PROFILE
// ==========================================
export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { name, bio } = req.body;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    // Update user in database
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name: name !== undefined ? name : undefined,
        bio: bio !== undefined ? bio : undefined,
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        bio: true,
        xpPoints: true,
        level: true,
        role: true,
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: {
        user: updatedUser
      }
    });
  } catch (error: any) {
    console.error('Update Profile Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};