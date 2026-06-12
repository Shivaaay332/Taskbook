import { Request, Response } from 'express';
import prisma from '../config/db';

// ==========================================
// GET ALL CATEGORIES (Default + User's Custom)
// ==========================================
export const getCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    // Fetch categories that are either default OR belong to this specific user
    const categories = await prisma.category.findMany({
      where: {
        OR: [
          { isDefault: true },
          { userId: userId }
        ]
      },
      orderBy: { createdAt: 'asc' }
    });

    res.status(200).json({
      status: 'success',
      data: { categories }
    });
  } catch (error: any) {
    console.error('Get Categories Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};

// ==========================================
// CREATE CUSTOM CATEGORY
// ==========================================
export const createCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { name, color, icon } = req.body;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    if (!name) {
      res.status(400).json({ status: 'error', message: 'Category name is required' });
      return;
    }

    // Check if user already has a category with this name
    const existingCategory = await prisma.category.findUnique({
      where: {
        name_userId: {
          name,
          userId
        }
      }
    });

    if (existingCategory) {
      res.status(400).json({ status: 'error', message: 'Category with this name already exists' });
      return;
    }

    const newCategory = await prisma.category.create({
      data: {
        name,
        color: color || '#808080',
        icon,
        isDefault: false,
        userId
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Category created successfully',
      data: { category: newCategory }
    });
  } catch (error: any) {
    console.error('Create Category Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};

// ==========================================
// DELETE CUSTOM CATEGORY
// ==========================================
export const deleteCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    // Find the category and ensure it belongs to the user
    const category = await prisma.category.findUnique({ where: { id } });

    if (!category) {
      res.status(404).json({ status: 'error', message: 'Category not found' });
      return;
    }

    if (category.isDefault || category.userId !== userId) {
      res.status(403).json({ status: 'error', message: 'Cannot delete default or unauthorized categories' });
      return;
    }

    await prisma.category.delete({ where: { id } });

    res.status(200).json({
      status: 'success',
      message: 'Category deleted successfully'
    });
  } catch (error: any) {
    console.error('Delete Category Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};