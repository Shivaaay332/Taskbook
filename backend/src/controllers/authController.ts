import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import prisma from '../config/db';
import { generateToken } from '../utils/generateToken';

// ==========================================
// SIGN UP (Register new user)
// ==========================================
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name } = req.body;

    // 1. Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      res.status(400).json({ status: 'error', message: 'User with this email already exists' });
      return;
    }

    // 2. Hash the password for security
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 3. Create the user in the database
    const newUser = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
      },
    });

    // 4. Generate JWT Token
    const token = generateToken(newUser.id);

    // 5. Send response (excluding the password hash)
    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      token,
      data: {
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
    });
  } catch (error: any) {
    console.error('Register Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};

// ==========================================
// SIGN IN (Login existing user)
// ==========================================
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      res.status(401).json({ status: 'error', message: 'Invalid email or password' });
      return;
    }

    // 2. Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      res.status(401).json({ status: 'error', message: 'Invalid email or password' });
      return;
    }

    // 3. Update lastActiveAt
    await prisma.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() }
    });

    // 4. Generate JWT Token
    const token = generateToken(user.id);

    // 5. Send response
    res.status(200).json({
      status: 'success',
      message: 'Logged in successfully',
      token,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          xpPoints: user.xpPoints,
          level: user.level
        },
      },
    });
  } catch (error: any) {
    console.error('Login Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};