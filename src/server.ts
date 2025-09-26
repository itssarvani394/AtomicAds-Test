import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { ReminderScheduler } from './services/reminder/ReminderScheduler';
import { AuthMiddleware } from './middleware/auth';
import { AlertController } from './controllers/AlertController';
import { AnalyticsController } from './controllers/AnalyticsController';
import { UserController } from './controllers/UserController';
import { TeamController } from './controllers/TeamController';
import { AuthController } from './controllers/AuthController';

// Load environment variables
dotenv.config();

const app = express();
const prisma = new PrismaClient();
const port = process.env.PORT || 3001;

// Initialize middleware
const authMiddleware = new AuthMiddleware(prisma);
const reminderScheduler = new ReminderScheduler(prisma);

// Initialize controllers
const alertController = new AlertController(prisma);
const analyticsController = new AnalyticsController(prisma);
const userController = new UserController(prisma);
const teamController = new TeamController(prisma);
const authController = new AuthController(prisma);

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Alerting Platform API is running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
const apiRouter = express.Router();

// Authentication routes
apiRouter.post('/auth/login', authController.login.bind(authController));
apiRouter.post('/auth/register', authController.register.bind(authController));

// Alert routes
apiRouter.post('/alerts', 
  authMiddleware.authenticate,
  authMiddleware.requireAdmin,
  alertController.createAlert.bind(alertController)
);

apiRouter.get('/alerts', 
  authMiddleware.authenticate,
  authMiddleware.requireAdmin,
  alertController.listAlerts.bind(alertController)
);

apiRouter.get('/alerts/:id', 
  authMiddleware.authenticate,
  alertController.getAlertDetails.bind(alertController)
);

apiRouter.put('/alerts/:id', 
  authMiddleware.authenticate,
  authMiddleware.requireAdmin,
  alertController.updateAlert.bind(alertController)
);

apiRouter.patch('/alerts/:id/archive', 
  authMiddleware.authenticate,
  authMiddleware.requireAdmin,
  alertController.archiveAlert.bind(alertController)
);

// User alert routes
apiRouter.get('/user/alerts', 
  authMiddleware.authenticate,
  authMiddleware.requireUser,
  alertController.getUserAlerts.bind(alertController)
);

apiRouter.post('/user/alerts/snooze', 
  authMiddleware.authenticate,
  authMiddleware.requireUser,
  alertController.snoozeAlert.bind(alertController)
);

apiRouter.post('/user/alerts/mark-read', 
  authMiddleware.authenticate,
  authMiddleware.requireUser,
  alertController.markAlertRead.bind(alertController)
);

// Analytics routes
apiRouter.get('/analytics', 
  authMiddleware.authenticate,
  authMiddleware.requireAdmin,
  analyticsController.getSystemAnalytics.bind(analyticsController)
);

apiRouter.get('/analytics/alerts/:id', 
  authMiddleware.authenticate,
  authMiddleware.requireAdmin,
  analyticsController.getAlertAnalytics.bind(analyticsController)
);

apiRouter.get('/analytics/user', 
  authMiddleware.authenticate,
  authMiddleware.requireUser,
  analyticsController.getUserAnalytics.bind(analyticsController)
);

// User routes
apiRouter.post('/users', 
  authMiddleware.authenticate,
  authMiddleware.requireAdmin,
  userController.createUser.bind(userController)
);

apiRouter.get('/users', 
  authMiddleware.authenticate,
  authMiddleware.requireAdmin,
  userController.listUsers.bind(userController)
);

apiRouter.get('/users/:id', 
  authMiddleware.authenticate,
  authMiddleware.requireAdmin,
  userController.getUserDetails.bind(userController)
);

// Team routes
apiRouter.post('/teams', 
  authMiddleware.authenticate,
  authMiddleware.requireAdmin,
  teamController.createTeam.bind(teamController)
);

apiRouter.get('/teams', 
  authMiddleware.authenticate,
  authMiddleware.requireAdmin,
  teamController.listTeams.bind(teamController)
);

apiRouter.get('/teams/:id', 
  authMiddleware.authenticate,
  authMiddleware.requireAdmin,
  teamController.getTeamDetails.bind(teamController)
);

// Mount API routes
app.use('/api', apiRouter);

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('Database connected successfully');

    // Start reminder scheduler
    reminderScheduler.startScheduler();
    console.log('Reminder scheduler started');

    // Start server
    app.listen(port, () => {
      console.log(`🚀 Alerting Platform API running on port ${port}`);
      console.log(`📊 Health check: http://localhost:${port}/health`);
      console.log(`🔗 API endpoints: http://localhost:${port}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  
  // Stop reminder scheduler
  reminderScheduler.stopAllJobs();
  
  // Close database connection
  await prisma.$disconnect();
  
  console.log('✅ Server shut down successfully');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down server...');
  
  // Stop reminder scheduler
  reminderScheduler.stopAllJobs();
  
  // Close database connection
  await prisma.$disconnect();
  
  console.log('✅ Server shut down successfully');
  process.exit(0);
});

startServer();

