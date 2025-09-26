# AtomicAds Alerting & Notification Platform

A comprehensive alerting and notification system built with clean OOP design, featuring admin configurability, user control, and extensible architecture.


## Demo

https://github.com/user-attachments/assets/e1d5c60d-0f55-415b-a7b8-87c478f9166e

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

## 🏗️ Project Structure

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

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **TypeScript** - Type safety and development experience
- **Express.js** - Web framework
- **Prisma** - Database ORM
- **PostgreSQL** - Primary database
- **JWT** - Authentication
- **Cron** - Reminder scheduling

### Frontend
- **React** - UI framework
- **TypeScript** - Type safety
- **Material-UI** - Component library
- **Axios** - HTTP client
- **React Router** - Navigation

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### 1. Clone and Install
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
```bash
# Start PostgreSQL (using Docker for convenience)
docker run --name atomic-ads-postgres \
  -e POSTGRES_DB=atomic_ads_alerts \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -d postgres:13
```

### 3. Environment Configuration
```bash
# Copy the example environment file
cp env.example .env

# Edit .env with your database credentials
DATABASE_URL="postgresql://postgres:password@localhost:5432/atomic_ads_alerts?schema=public"
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="7d"
PORT=3002
NODE_ENV="development"
FRONTEND_URL="http://localhost:3000"
```

### 4. Database Setup
```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed the database with sample data
npm run db:seed
```

### 5. Start the Application
```bash
# Start both backend and frontend concurrently
npm run dev
```

### 6. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3002/api
- **Health Check**: http://localhost:3002/health

## 🔐 Demo Credentials

### Admin User
- **Email**: admin@atomicads.com
- **Password**: admin123

### Regular User
- **Email**: user@atomicads.com
- **Password**: user123

## 🎯 OOP Design Patterns

### Strategy Pattern - Notification Channels
```typescript
interface INotificationChannel {
  deliver(notification: INotification, alert: IAlert, user: IUser): Promise<boolean>;
  canDeliver(deliveryType: DeliveryType): boolean;
}
```

### Observer Pattern - Alert Subscriptions
```typescript
interface IAlertObserver {
  update(alert: IAlert): void;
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
```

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

### User Endpoints
- `GET /api/user/alerts` - Get user's alerts
- `POST /api/user/alerts/snooze` - Snooze alert
- `POST /api/user/alerts/mark-read` - Mark alert as read/unread

## 🔄 Reminder System

The system implements a sophisticated reminder mechanism:
1. **Scheduling**: Alerts are scheduled with configurable frequency (default: 2 hours)
2. **Persistence**: Reminders continue until snoozed or expired
3. **Snooze Logic**: Snoozed alerts resume next day if still active
4. **Expiry**: Alerts automatically stop when expired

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

## 🧪 Testing

```bash
# Run backend tests
npm test

# Run frontend tests
cd client
npm test
```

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
PORT=3002
FRONTEND_URL="https://your-domain.com"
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

---

**Built with ❤️ using modern web technologies and clean architecture principles.**
