import { Request, Response } from 'express';
import prisma from '../config/db';

// ==========================================
// GET ALL NOTIFICATIONS FOR USER
// ==========================================
export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50 // Fetch only the latest 50 notifications for performance
    });

    const unreadCount = await prisma.notification.count({
      where: { userId, isRead: false }
    });

    res.status(200).json({
      status: 'success',
      data: { 
        notifications,
        unreadCount
      }
    });
  } catch (error: any) {
    console.error('Get Notifications Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};

// ==========================================
// MARK NOTIFICATION AS READ
// ==========================================
export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    const notification = await prisma.notification.findUnique({ where: { id } });

    if (!notification || notification.userId !== userId) {
      res.status(404).json({ status: 'error', message: 'Notification not found' });
      return;
    }

    const updatedNotification = await prisma.notification.update({
      where: { id },
      data: { isRead: true }
    });

    res.status(200).json({
      status: 'success',
      data: { notification: updatedNotification }
    });
  } catch (error: any) {
    console.error('Mark Notification Read Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};

// ==========================================
// MARK ALL NOTIFICATIONS AS READ
// ==========================================
export const markAllAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Not authorized' });
      return;
    }

    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true }
    });

    res.status(200).json({
      status: 'success',
      message: 'All notifications marked as read'
    });
  } catch (error: any) {
    console.error('Mark All Read Error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};