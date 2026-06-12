import { Request, Response } from 'express';
import prisma from '../config/db';
import { TaskStatus } from '@prisma/client';

// ==========================================
// CREATE A NEW TASK
// ==========================================
export const createTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { title, description, priority, dueDate, notes, categoryId, attachments } = req.body;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    if (!title || !categoryId) {
      res.status(400).json({ status: 'error', message: 'Title and Category ID are required' });
      return;
    }

    // Verify if category exists and is accessible by user
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        OR: [{ isDefault: true }, { userId: userId }]
      }
    });

    if (!category) {
      res.status(404).json({ status: 'error', message: 'Invalid Category' });
      return;
    }

    const newTask = await prisma.task.create({
      data: {
        title,
        description,
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        notes,
        attachments: attachments || [],
        categoryId,
        userId
      },
      include: {
        category: true // Return category details along with the new task
      }
    });

    // Log Activity (Gamification/Analytics tracking)
    await prisma.activityLog.create({
      data: {
        userId,
        action: 'TASK_CREATED',
        entityType: 'TASK',
        entityId: newTask.id
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Task created successfully',
      data: { task: newTask }
    });
  } catch (error: any) {
    console.error('Create Task Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};

// ==========================================
// GET ALL TASKS FOR USER (With Basic Filters)
// ==========================================
export const getTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { status, priority, categoryId } = req.query;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    // Build dynamic filter object based on query parameters
    const filter: any = { userId };
    
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (categoryId) filter.categoryId = categoryId;

    const tasks = await prisma.task.findMany({
      where: filter,
      include: {
        category: true
      },
      orderBy: { dueDate: 'asc' } // Sort by upcoming due dates
    });

    res.status(200).json({
      status: 'success',
      results: tasks.length,
      data: { tasks }
    });
  } catch (error: any) {
    console.error('Get Tasks Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};

// ==========================================
// UPDATE A TASK (Edit or Complete)
// ==========================================
export const updateTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { title, description, priority, status, dueDate, notes, categoryId, attachments } = req.body;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    // Ensure task belongs to user
    const existingTask = await prisma.task.findUnique({ where: { id } });

    if (!existingTask || existingTask.userId !== userId) {
      res.status(404).json({ status: 'error', message: 'Task not found' });
      return;
    }

    // Determine if task is being completed right now
    const isBeingCompleted = status === TaskStatus.COMPLETED && existingTask.status !== TaskStatus.COMPLETED;
    const completedAtValue = isBeingCompleted ? new Date() : (status === TaskStatus.PENDING ? null : existingTask.completedAt);

    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        title: title !== undefined ? title : existingTask.title,
        description: description !== undefined ? description : existingTask.description,
        priority: priority !== undefined ? priority : existingTask.priority,
        status: status !== undefined ? status : existingTask.status,
        dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : existingTask.dueDate,
        notes: notes !== undefined ? notes : existingTask.notes,
        categoryId: categoryId !== undefined ? categoryId : existingTask.categoryId,
        attachments: attachments !== undefined ? attachments : existingTask.attachments,
        completedAt: completedAtValue
      },
      include: { category: true }
    });

    // If task was completed, give user some XP (Basic Gamification)
    if (isBeingCompleted) {
      await prisma.user.update({
        where: { id: userId },
        data: { xpPoints: { increment: 10 } } // +10 XP per task
      });
      
      await prisma.activityLog.create({
        data: { userId, action: 'TASK_COMPLETED', entityType: 'TASK', entityId: updatedTask.id }
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Task updated successfully',
      data: { task: updatedTask }
    });
  } catch (error: any) {
    console.error('Update Task Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};

// ==========================================
// DELETE A TASK
// ==========================================
export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    const task = await prisma.task.findUnique({ where: { id } });

    if (!task || task.userId !== userId) {
      res.status(404).json({ status: 'error', message: 'Task not found' });
      return;
    }

    await prisma.task.delete({ where: { id } });

    // Log Activity
    await prisma.activityLog.create({
      data: { userId, action: 'TASK_DELETED', entityType: 'TASK', entityId: id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Task deleted successfully'
    });
  } catch (error: any) {
    console.error('Delete Task Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};