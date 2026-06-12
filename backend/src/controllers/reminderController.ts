import { Request, Response } from 'express';
import prisma from '../config/db';

export const createReminder = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { taskId, triggerTime, type } = req.body;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    // Verify task belongs to user
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task || task.userId !== userId) {
      res.status(404).json({ status: 'error', message: 'Task not found' });
      return;
    }

    const reminder = await prisma.reminder.create({
      data: {
        taskId,
        userId,
        triggerTime: new Date(triggerTime),
        type: type || 'BROWSER',
        status: 'PENDING'
      }
    });

    res.status(201).json({
      status: 'success',
      data: { reminder }
    });
  } catch (error: any) {
    console.error('Create Reminder Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};

export const getReminders = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    const reminders = await prisma.reminder.findMany({
      where: { userId, status: 'PENDING' },
      include: {
        task: { select: { title: true, priority: true } }
      },
      orderBy: { triggerTime: 'asc' }
    });

    res.status(200).json({
      status: 'success',
      data: { reminders }
    });
  } catch (error: any) {
    console.error('Get Reminders Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};

export const deleteReminder = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    const reminder = await prisma.reminder.findUnique({ where: { id } });

    if (!reminder || reminder.userId !== userId) {
      res.status(404).json({ status: 'error', message: 'Reminder not found' });
      return;
    }

    await prisma.reminder.delete({ where: { id } });

    res.status(200).json({
      status: 'success',
      message: 'Reminder deleted successfully'
    });
  } catch (error: any) {
    console.error('Delete Reminder Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};