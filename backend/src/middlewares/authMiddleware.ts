import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';

interface JwtPayload {
  id: string;
}

export const protect = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  let token;

  // 1. Check if token exists in the headers (Authorization: Bearer <token>)
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 2. Extract token
      token = req.headers.authorization.split(' ')[1];

      // 3. Verify token
      const secret = process.env.JWT_SECRET!;
      const decoded = jwt.verify(token, secret) as JwtPayload;

      // 4. Find the user in the database (excluding the password)
      const currentUser = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          bio: true,
          xpPoints: true,
          level: true,
          dailyStreak: true,
          weeklyStreak: true,
          monthlyStreak: true,
          role: true,
          isEmailVerified: true,
          createdAt: true,
          updatedAt: true,
          lastActiveAt: true
        }
      });

      if (!currentUser) {
        res.status(401).json({ status: 'error', message: 'The user belonging to this token no longer exists.' });
        return;
      }

      // 5. Attach user to the request object and proceed
      req.user = currentUser as any;
      next();
    } catch (error) {
      console.error('Auth Middleware Error:', error);
      res.status(401).json({ status: 'error', message: 'Not authorized, token failed or expired.' });
      return;
    }
  }

  if (!token) {
    res.status(401).json({ status: 'error', message: 'Not authorized, no token provided.' });
    return;
  }
};