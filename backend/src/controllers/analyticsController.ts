import { Request, Response } from 'express';
import prisma from '../config/db';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    // 1. Get task counts
    const totalTasks = await prisma.task.count({ where: { userId } });
    const completedTasks = await prisma.task.count({ where: { userId, status: 'COMPLETED' } });
    const pendingTasks = await prisma.task.count({ where: { userId, status: 'PENDING' } });
    
    // Calculate overdue tasks (Pending tasks where dueDate is in the past)
    const overdueTasks = await prisma.task.count({
      where: {
        userId,
        status: 'PENDING',
        dueDate: { lt: new Date() }
      }
    });

    // 2. Calculate Productivity Score (0 to 100)
    let productivityScore = 0;
    if (totalTasks > 0) {
      productivityScore = Math.round((completedTasks / totalTasks) * 100);
    }

    // 3. Get Recent Activity Logs (Last 10 actions)
    const recentActivity = await prisma.activityLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    res.status(200).json({
      status: 'success',
      data: {
        stats: {
          totalTasks,
          completedTasks,
          pendingTasks,
          overdueTasks,
          productivityScore
        },
        recentActivity
      }
    });
  } catch (error: any) {
    console.error('Dashboard Stats Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};