# Campus Events Mobile App

A React Native mobile application for students to browse, register for, and manage campus events.

## Features

### 🎓 **Student-Focused Features**
- **Event Discovery**: Browse all campus events with search and filtering
- **Event Registration**: Register for events with detailed forms
- **Digital Tickets**: QR code tickets for registered events
- **My Events**: Manage your registered events and tickets
- **Student Profile**: Complete profile management
- **Real-time Updates**: Live event information and registration status

### 📱 **Mobile Experience**
- **Native Performance**: Built with React Native and Expo
- **Offline Support**: Basic functionality works offline
- **Push Notifications**: Event reminders and updates
- **Responsive Design**: Optimized for all screen sizes
- **Dark Mode Ready**: Modern UI with beautiful gradients

### 🎫 **Digital Ticketing**
- **QR Code Generation**: Unique tickets for each registration
- **Secure Verification**: Tamper-proof ticket data
- **Offline Tickets**: View tickets without internet
- **Event Details**: Complete event information on tickets

## Prerequisites

- Node.js (v16 or later)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (for iOS development) or Android Studio (for Android development)

## Installation

1. **Navigate to mobile directory**:
   ```bash
   cd mobile
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Install additional packages** (if not already included):
   ```bash
   # QR Code generation
   npm install react-native-qrcode-svg react-native-svg
   
   # Vector icons
   npm install react-native-vector-icons
   ```

4. **Configure environment**:
   Create a `.env` file in the mobile directory:
   ```env
   EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1
   ```

5. **Start the development server**:
   ```bash
   npm start
   ```

## Running the App

### Using Expo Go (Recommended for Development)

1. Install Expo Go on your device from the App Store (iOS) or Google Play Store (Android)
2. Run `npm start` in the mobile directory
3. Scan the QR code with your device camera (iOS) or Expo Go app (Android)

### Using iOS Simulator

```bash
npm run ios
```

### Using Android Emulator

```bash
npm run android
```

## Project Structure

```
mobile/
├── App.tsx                 # Main app component
├── app.json               # Expo configuration
├── package.json           # Dependencies and scripts
├── src/
│   ├── contexts/          # React contexts (Auth, Notifications)
│   │   ├── AuthContext.tsx
│   │   └── NotificationContext.tsx
│   ├── navigation/        # Navigation configuration
│   │   ├── Navigation.tsx
│   │   ├── AuthNavigator.tsx
│   │   ├── MainNavigator.tsx
│   │   ├── EventsNavigator.tsx
│   │   └── RegistrationsNavigator.tsx
│   ├── screens/          # App screens
│   │   ├── auth/         # Authentication screens
│   │   │   ├── WelcomeScreen.tsx
│   │   │   ├── LoginScreen.tsx
│   │   │   └── RegisterScreen.tsx
│   │   ├── events/       # Event-related screens
│   │   │   ├── EventsListScreen.tsx
│   │   │   └── EventDetailsScreen.tsx
│   │   ├── home/         # Home/dashboard screens
│   │   │   └── HomeScreen.tsx
│   │   ├── profile/      # Profile management
│   │   │   └── ProfileScreen.tsx
│   │   └── registrations/ # Registration management
│   │       └── MyEventsScreen.tsx
│   ├── services/         # API services
│   │   └── api.ts
│   └── types/           # TypeScript type definitions
│       └── index.ts
```

## Key Screens

### 🏠 **Home Screen**
- Personalized greeting and quick stats
- Upcoming registered events
- Event discovery section
- Quick action buttons

### 📅 **Events List**
- Beautiful event cards with gradients
- Search and filter functionality
- Event type categorization
- Registration status indicators

### 📝 **Event Details**
- Complete event information
- Registration form with validation
- Contact information
- Registration management

### 🎫 **My Events**
- List of registered events
- Digital ticket viewer with QR codes
- Registration status tracking
- Event cancellation

### 👤 **Profile**
- Personal information management
- Academic details
- Password change
- Account settings

## API Integration

The app connects to the FastAPI backend:

- **Base URL**: Configured via environment variables
- **Authentication**: JWT tokens stored securely
- **Error Handling**: Comprehensive error management
- **Offline Support**: Basic caching for offline functionality

### Key Endpoints Used:
- `POST /auth/login` - Student authentication
- `POST /auth/register` - Student registration
- `GET /events/` - Browse events
- `GET /events/{id}` - Event details
- `POST /registrations/` - Register for events
- `GET /registrations/my-registrations` - User's registrations
- `GET /users/me` - User profile
- `PUT /users/me` - Update profile

## State Management

- **React Query**: Server state management and caching
- **React Context**: Authentication and global state
- **React Hook Form**: Form state and validation
- **Zod**: Schema validation

## Security Features

- **Secure Storage**: Expo SecureStore for tokens
- **JWT Authentication**: Secure API access
- **Form Validation**: Client-side and server-side validation
- **QR Code Security**: Tamper-proof ticket generation

## Styling

- **React Native StyleSheet**: Platform-specific styling
- **Linear Gradients**: Beautiful visual effects
- **Expo Vector Icons**: Consistent iconography
- **Responsive Design**: Works on all screen sizes

## Building for Production

### Android APK
```bash
npm run build:android
```

### iOS IPA
```bash
npm run build:ios
```

### Publishing to Stores
```bash
# Build and submit to app stores
npm run publish
```

## Configuration

### Expo Configuration (`app.json`)
```json
{
  "expo": {
    "name": "Campus Events",
    "slug": "campus-events-mobile",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#667eea"
    },
    "platforms": ["ios", "android"],
    "extra": {
      "apiUrl": "http://localhost:8000/api/v1"
    }
  }
}
```

## Troubleshooting

### Common Issues

1. **Metro bundler issues**:
   ```bash
   npx expo start --clear
   ```

2. **iOS simulator not opening**:
   ```bash
   npx expo run:ios
   ```

3. **Android build issues**:
   ```bash
   npx expo run:android --clear
   ```

4. **Dependencies issues**:
   ```bash
   rm -rf node_modules
   npm install
   ```

### API Connection Issues
- Ensure backend is running on `http://localhost:8000`
- Check network connectivity
- Verify API URL in environment configuration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on both iOS and Android
5. Submit a pull request

## Student App Features Summary

### ✅ **Completed Features**
- 🔐 Student authentication (login/register)
- 📱 Beautiful native UI with gradients
- 📅 Event browsing with search and filters
- 📝 Event registration with detailed forms
- 🎫 Digital tickets with QR codes
- 📊 Personal dashboard with stats
- 👤 Complete profile management
- 🔄 Real-time data sync
- 📱 Responsive design for all devices

### 🚀 **Student Workflow**
1. **Register/Login** → Student creates account or signs in
2. **Browse Events** → Discover events with search and filters
3. **View Details** → See complete event information
4. **Register** → Fill registration form with additional details
5. **Get Ticket** → Receive digital QR code ticket
6. **Manage Events** → View all registered events and tickets
7. **Profile** → Update personal and academic information

This mobile app provides a complete solution for students to engage with campus events! 🎓📱