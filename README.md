# Campus Event Management Platform 🎓

A comprehensive event management platform built for colleges and universities, featuring a web admin portal, student web interface, and mobile app.

## 🏗️ Architecture

```
┌─────────────────┐    REST API    ┌─────────────────┐
│  Next.js Web    │ ◄──────────────► │  FastAPI        │
│  Admin Portal   │                 │  Backend        │
├─────────────────┤                 │                 │
│  Next.js Web    │ ◄──────────────► │  • JWT Auth     │
│  Student Portal │                 │  • SQLAlchemy   │
├─────────────────┤                 │  • PostgreSQL   │
│  React Native   │ ◄──────────────► │  • OpenAPI      │
│  Mobile App     │                 │                 │
└─────────────────┘                 └─────────────────┘
```

## 🚀 Features

### Admin Portal (Web)
- ✅ Event creation and management
- ✅ Student registration oversight
- ✅ Attendance tracking
- ✅ Feedback collection
- ✅ Analytics and reporting
- ✅ Event popularity reports
- ✅ Student participation analytics

### Student Interface (Web & Mobile)
- ✅ Browse upcoming events
- ✅ Event registration
- ✅ QR code check-in
- ✅ Feedback submission
- ✅ Personal event history
- ✅ Push notifications (mobile)

### Backend API
- ✅ RESTful API with FastAPI
- ✅ JWT Authentication
- ✅ Role-based access control
- ✅ Database migrations
- ✅ OpenAPI documentation
- ✅ Data validation with Pydantic

## 📁 Project Structure

```
campus-event-platform/
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── models/       # SQLAlchemy models
│   │   ├── routes/       # API endpoints
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/     # Business logic
│   │   └── core/         # Config, auth, database
│   ├── migrations/       # Alembic migrations
│   └── requirements.txt
├── frontend/             # Next.js web application
│   ├── app/             # App router
│   ├── components/      # React components
│   ├── lib/            # Utilities and API calls
│   └── styles/         # Styling
├── mobile/              # React Native app
│   ├── src/
│   │   ├── components/
│   │   ├── screens/
│   │   ├── navigation/
│   │   └── services/
└── docker-compose.yml   # Development environment
```

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern, fast web framework
- **SQLAlchemy** - ORM for database operations
- **Alembic** - Database migrations
- **PostgreSQL** - Production database
- **SQLite** - Development database
- **Pydantic** - Data validation
- **JWT** - Authentication

### Frontend (Web)
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Shadcn/ui** - UI components
- **React Hook Form** - Form handling
- **React Query** - Server state management

### Mobile
- **React Native** - Cross-platform mobile development
- **Expo** - Development platform
- **React Navigation** - Navigation
- **AsyncStorage** - Local storage

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- PostgreSQL (for production)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd campus-event-platform
   ```

2. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # or `venv\Scripts\activate` on Windows
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Mobile Setup**
   ```bash
   cd mobile
   npm install
   npx expo start
   ```

### Using Docker (Recommended)

```bash
docker-compose up -d
```

This will start:
- Backend API on http://localhost:8000
- Frontend web app on http://localhost:3000
- Database on localhost:5432

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🔐 Authentication

The platform uses JWT tokens for authentication with role-based access:

- **Admin**: Full access to event management and analytics
- **Student**: Access to event browsing, registration, and personal data

## 📊 Database Schema

### Core Models
- **User**: Students and admins
- **Event**: Campus events with details
- **Registration**: Student event registrations
- **Attendance**: Check-in records
- **Feedback**: Event feedback and ratings

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📱 Mobile App Features

- **Cross-platform**: iOS and Android support
- **Offline support**: Basic functionality works offline
- **Push notifications**: Event reminders and updates
- **QR code scanning**: Quick check-in to events
- **Dark mode**: Automatic theme switching

## 🚀 Deployment

### Backend (Railway/Heroku)
```bash
# Set environment variables
export DATABASE_URL=postgresql://...
export SECRET_KEY=your-secret-key

# Deploy
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### Frontend (Vercel/Netlify)
```bash
npm run build
```

### Mobile (Expo)
```bash
npx expo build:android
npx expo build:ios
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🙋‍♂️ Support

For questions and support, please open an issue or contact the development team.

---

Built with ❤️ for the campus community