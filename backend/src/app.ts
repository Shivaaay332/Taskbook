import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

// Import Routes
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import categoryRoutes from './routes/categoryRoutes';
import taskRoutes from './routes/taskRoutes';
import notificationRoutes from './routes/notificationRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import reminderRoutes from './routes/reminderRoutes';

// Initialize Express application
const app: Application = express();

// ==========================================
// MIDDLEWARES
// ==========================================
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true })); 
app.use(helmet()); 
app.use(morgan('dev')); 

// ==========================================
// MOUNT ROUTES
// ==========================================
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/reminders', reminderRoutes);


// ==========================================
// HEALTH CHECK ROUTE
// ==========================================
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'Taskbook API is running smoothly! 🚀',
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    status: 'error',
    message: err.message || 'Internal Server Error',
  });
});

export default app;