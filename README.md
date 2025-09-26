# AtomicAds Alerting & Notification Platform

A comprehensive alerting and notification system built with clean OOP design, featuring admin configurability, user control, and extensible architecture.

## 🚀 Features

### Admin Features
- **Create Alerts**: Unlimited alerts with title, message, severity, and delivery type
- **Visibility Management**: Target entire organization, specific teams, or individual users
- **Alert Management**: Update, archive, and track alert status
- **Analytics Dashboard**: System-wide metrics and performance insights
- **User & Team Management**: Create and manage users and teams

### User Features
- **Receive Notifications**: Get relevant alerts based on visibility rules
- **Snooze Alerts**: Snooze alerts for the day (resumes next day if still active)
- **Read/Unread Management**: Mark alerts as read or unread
- **Dashboard**: View active alerts and system status

### Technical Features
- **Clean OOP Design**: Strategy, Observer, and State patterns
- **Extensible Architecture**: Easy to add new notification channels
- **Reminder System**: Configurable reminder frequency (default: 2 hours)
- **Real-time Updates**: Modern React frontend with Material-UI
- **Type Safety**: Full TypeScript implementation

## 🏗️ Architecture

### Backend (Node.js + TypeScript + Prisma + PostgreSQL)
```
src/
├── controllers/          # API controllers
├── models/              # Data access layer
├── services/           # Business logic
│   ├── notification/   # Strategy pattern for channels
│   ├── alert/         # Observer and State patterns
│   └── reminder/      # Reminder scheduling
├── middleware/         # Auth and validation
├── types/             # TypeScript interfaces
└── scripts/           # Database seeding
```

### Frontend (React + TypeScript + Material-UI)
```
client/src/
├── components/         # Reusable components
├── pages/             # Page components
├── contexts/          # React contexts
├── services/          # API service layer
└── types/            # TypeScript interfaces
```

## 🛠️ Setup Instructions

### Prerequisites
- **Docker** (v20.10 or higher) and **Docker Compose** (v2.0 or higher)
- OR Node.js (v16 or higher) + PostgreSQL (v12 or higher) for local development

## 🐳 Docker Setup (Recommended)

### Quick Start with Docker
```bash
# 1. Clone the repository
git clone <repository-url>
cd atomic-ads-alerting-platform

# 2. Build and start all services
npm run docker:build
npm run docker:up

# 3. Access the application
# Frontend: http://localhost:3000
# Backend: http://localhost:3001
```

### Docker Commands
```bash
# Build all services
npm run docker:build

# Start all services
npm run docker:up

# Stop all services
npm run docker:down

# View logs
npm run docker:logs

# Check status
docker-compose ps

# Clean up everything
npm run docker:clean
```

### PowerShell Scripts (Windows)
```powershell
# Use the PowerShell helper script
.\docker-scripts.ps1 up      # Start all services
.\docker-scripts.ps1 logs    # View logs
.\docker-scripts.ps1 status  # Check status
.\docker-scripts.ps1 clean   # Clean up
```

## 💻 Local Development Setup

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd atomic-ads-alerting-platform

# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 2. Database Setup

#### Option A: Using Docker (Recommended)
```bash
# Start PostgreSQL with Docker
docker run --name atomic-ads-postgres \
  -e POSTGRES_DB=atomic_ads_alerts \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -d postgres:13
```

#### Option B: Local PostgreSQL Installation
1. Install PostgreSQL on your system
2. Create a database named `atomic_ads_alerts`
3. Note your connection details

### 3. Environment Configuration

```bash
# Copy the example environment file
cp env.example .env

# Edit .env with your database credentials
DATABASE_URL="postgresql://postgres:password@localhost:5432/atomic_ads_alerts?schema=public"
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV="development"
FRONTEND_URL="http://localhost:3000"
```

### 4. Database Migration and Seeding

```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed the database with sample data
npm run db:seed
```

### 5. Start the Application

#### Development Mode (Both Backend and Frontend)
```bash
# Start both backend and frontend concurrently
npm run dev
```

#### Manual Start
```bash
# Terminal 1: Start backend
npm run dev:server

# Terminal 2: Start frontend
npm run dev:client
```

### 6. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001/api
- **Health Check**: http://localhost:3001/health
- **Database Studio**: `npm run db:studio`

## 🔐 Demo Credentials

### Admin User
- **Email**: admin@atomicads.com
- **Password**: admin123
- **Access**: Full admin features

### Regular User
- **Email**: user@atomicads.com
- **Password**: user123
- **Access**: User dashboard and alerts

## 📊 Database Schema

### Core Tables
- **users**: User accounts and roles
- **teams**: Team/group management
- **alerts**: Alert definitions
- **alert_targets**: Alert visibility rules
- **notifications**: Notification delivery tracking
- **user_alert_preferences**: User-specific alert states

### Key Relationships
- Users belong to Teams (optional)
- Alerts target Users, Teams, or Organization
- Notifications track delivery to Users
- UserAlertPreferences track read/snooze states

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Admin Endpoints
- `POST /api/alerts` - Create alert
- `GET /api/alerts` - List all alerts
- `PUT /api/alerts/:id` - Update alert
- `PATCH /api/alerts/:id/archive` - Archive alert
- `GET /api/analytics` - System analytics
- `POST /api/users` - Create user
- `GET /api/users` - List users
- `POST /api/teams` - Create team
- `GET /api/teams` - List teams

### User Endpoints
- `GET /api/user/alerts` - Get user's alerts
- `POST /api/user/alerts/snooze` - Snooze alert
- `POST /api/user/alerts/mark-read` - Mark alert as read/unread
- `GET /api/analytics/user` - User analytics

## 🎯 OOP Design Patterns

### Strategy Pattern - Notification Channels
```typescript
interface INotificationChannel {
  deliver(notification: INotification, alert: IAlert, user: IUser): Promise<boolean>;
  canDeliver(deliveryType: DeliveryType): boolean;
}

class InAppNotificationChannel implements INotificationChannel { ... }
class EmailNotificationChannel implements INotificationChannel { ... }
class SmsNotificationChannel implements INotificationChannel { ... }
```

### Observer Pattern - Alert Subscriptions
```typescript
interface IAlertObserver {
  update(alert: IAlert): void;
}

class AlertSubject implements IAlertSubject {
  subscribe(observer: IAlertObserver): void;
  notify(alert: IAlert): void;
}
```

### State Pattern - Alert States
```typescript
interface IAlertState {
  canSnooze(): boolean;
  canRead(): boolean;
  canExpire(): boolean;
  getStatus(): NotificationStatus;
}

class PendingAlertState implements IAlertState { ... }
class SnoozedAlertState implements IAlertState { ... }
```

## 🔄 Reminder System

The system implements a sophisticated reminder mechanism:

1. **Scheduling**: Alerts are scheduled with configurable frequency (default: 2 hours)
2. **Persistence**: Reminders continue until snoozed or expired
3. **Snooze Logic**: Snoozed alerts resume next day if still active
4. **Expiry**: Alerts automatically stop when expired

### Reminder Flow
```
Alert Created → Schedule Reminders → Check Status → Deliver → Repeat
     ↓              ↓                    ↓           ↓
  Target Users → Every 2 Hours → Not Snoozed? → Send Notification
```

## 🚀 Extensibility

### Adding New Notification Channels
1. Implement `INotificationChannel` interface
2. Add to `NotificationService`
3. Update `DeliveryType` enum
4. No changes needed to existing code

### Adding New Alert States
1. Implement `IAlertState` interface
2. Add state transition logic
3. Update state factory methods

### Adding New Reminder Frequencies
1. Update `reminderFrequency` validation
2. Modify cron expression generation
3. Update UI options

## 🧪 Testing

### Backend Testing
```bash
# Run backend tests
npm test

# Run with coverage
npm run test:coverage
```

### Frontend Testing
```bash
cd client
npm test
```

## 📈 Performance Considerations

- **Database Indexing**: Optimized queries with proper indexes
- **Caching**: Redis integration ready (not implemented in MVP)
- **Rate Limiting**: API rate limiting middleware
- **Pagination**: Large dataset handling
- **Background Jobs**: Reminder processing in background

## 🔒 Security Features

- **JWT Authentication**: Secure token-based auth
- **Role-based Access**: Admin vs User permissions
- **Input Validation**: Comprehensive request validation
- **CORS Protection**: Configured for production
- **Helmet Security**: Security headers middleware

## 🚀 Deployment

### Production Environment Variables
```env
DATABASE_URL="postgresql://user:password@host:5432/db"
JWT_SECRET="production-secret-key"
NODE_ENV="production"
PORT=3001
FRONTEND_URL="https://your-domain.com"
```

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d
```

### Manual Deployment
```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🔮 Future Enhancements

- **Email & SMS Integration**: Real notification delivery
- **Push Notifications**: Browser and mobile push
- **Advanced Analytics**: Machine learning insights
- **Custom Reminder Frequencies**: User-configurable
- **Alert Templates**: Predefined alert types
- **Bulk Operations**: Mass alert management
- **API Webhooks**: External system integration
- **Mobile App**: React Native implementation

---

**Built with ❤️ using modern web technologies and clean architecture principles.**
