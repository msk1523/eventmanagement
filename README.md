Campus Event Management System

This is a comprehensive event management platform designed specifically for educational institutions. The system allows administrators to create, manage, and monitor campus events while providing students with an easy way to discover and register for events.

Project Overview

The system consists of three main components working together to provide a complete event management solution. The backend handles all the business logic and data management, the web application provides administrators with tools to manage events, and the mobile application gives students convenient access to events on their devices.

Project Wireframe

An image of the project's wireframe is attached in this repository with the filename: Wireframe-Web_APP-and-Mobile_APP.png. Go through it for better understanding.

Backend System

The backend is built using FastAPI, a modern Python web framework that provides excellent performance and automatic API documentation. The system uses SQLite as the database, which makes it easy to set up and deploy without requiring a separate database server.

Key features of the backend include user authentication and authorization, event management with different statuses like draft and published, registration tracking, and comprehensive API endpoints for all operations. The system supports different user roles including administrators and students, with appropriate access controls for each role.

The backend includes proper data validation, error handling, and security measures. All API endpoints are documented and can be tested using the built-in Swagger documentation that FastAPI provides automatically.

Web Application

The web application is built using Next.js and provides administrators with a complete interface for managing the event management system. Administrators can create new events, edit existing events, view registration statistics, and manage user accounts.

The interface is designed to be intuitive and efficient, allowing administrators to quickly perform common tasks. The system includes features like event status management, where events can be set to draft status during planning and then published when ready for student registration.

The web application also includes reporting features that allow administrators to see which events are popular, track student participation, and generate reports for institutional planning purposes.

Mobile Application

The mobile application is built using Flutter and provides students with easy access to campus events. Students can browse available events, view detailed information about each event, and register for events they want to attend.

The mobile app includes features like digital tickets for registered events, which students can show at event entrances. The app also provides notifications about upcoming events and registration deadlines.

Students can view their registration history and manage their event participation through the mobile application. The interface is designed to be user-friendly and accessible on various mobile devices.

Installation and Setup

To get the system running, you'll need to set up each component separately. The backend needs Python and the required packages, the web application needs Node.js, and the mobile application needs Flutter development environment.

Backend Setup

First, navigate to the backend directory and create a virtual environment. This helps keep the project dependencies separate from your system Python installation. Activate the virtual environment and install the required packages using pip.

The system uses SQLite, so no additional database setup is required. The database file will be created automatically when you first run the application. You can initialize the database with some sample data if needed.

Here are the commands to set up and run the backend:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The backend server will run on localhost port 8000 by default. You can access the API documentation at http://localhost:8000/docs to test the endpoints.

Web Application Setup

Navigate to the frontend directory and install the required Node.js packages using npm. The application uses Next.js, which provides server-side rendering and other modern web development features.

Here are the commands to set up and run the web application:

```bash
cd frontend
npm install
npm run dev
```

The web application will be available in your browser at http://localhost:3000. You can access the admin interface and start creating events.

Mobile Application Setup

Navigate to the flutter_mobile directory and install the Flutter dependencies using flutter pub get. Make sure you have Flutter installed and properly configured on your system.

Here are the commands to set up and run the mobile application:

```bash
cd flutter_mobile
flutter pub get
flutter run
```

You can run the mobile application on an emulator or physical device. The app will connect to the backend API to fetch event data and handle user authentication. Make sure the backend is running before starting the mobile app.

Configuration

The system uses environment variables for configuration. Make sure to set the appropriate API URLs in the frontend and mobile applications so they can communicate with the backend.

For the mobile application, you may need to update the API base URL to match your backend server address, especially if you're running on a physical device or emulator that needs to access the backend over the network.

Database Management

The system uses SQLite for data storage, which means all data is stored in a single file. This makes backup and migration simple. The database schema is managed using Alembic migrations, which allow you to update the database structure as the application evolves.

You can create an admin user using the provided script, which will give you access to the administrative features of the web application.

Security Considerations

The system includes proper authentication using JWT tokens, which provide secure access to protected resources. Passwords are hashed using bcrypt, which is a secure password hashing algorithm.

The system implements role-based access control, ensuring that only administrators can access administrative features while students can only access student-specific functionality.

API Documentation

The backend provides comprehensive API documentation through Swagger UI, which is automatically generated from the FastAPI code. You can access this documentation when the backend is running to understand all available endpoints and their parameters.

The API follows RESTful conventions and includes proper HTTP status codes and error messages. All endpoints include appropriate validation and error handling.

AI Conversation

The AI converstion with perplexity is mentioned in AIConversation.md file.

Development Notes

The system is designed to be easily extensible. New features can be added by extending the existing models and API endpoints. The modular structure makes it easy to maintain and update individual components.

The codebase follows standard practices for each technology stack, making it easy for developers familiar with these technologies to contribute to the project.

Troubleshooting

Common issues include network connectivity problems between the mobile app and backend, especially when running on physical devices. Make sure the API URL is correctly configured and that the backend is accessible from the mobile device.

Database issues are rare with SQLite, but if you encounter problems, you can delete the database file and restart the application to create a fresh database.

For web application issues, check the browser console for error messages and ensure that the backend is running and accessible.

Support and Maintenance

The system is designed to be self-contained and easy to maintain. Regular backups of the SQLite database file are recommended to prevent data loss.

Updates to the system can be performed by updating the code and restarting the services. The modular design makes it easy to update individual components without affecting the others.

The system includes comprehensive logging and error handling, which helps with troubleshooting and monitoring system health.