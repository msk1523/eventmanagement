Campus Event Management System

This is a comprehensive event management platform designed specifically for educational institutions. Through this platform (Web App for teachers and admin and Mobile App for students) the college event management will be very effective!

Project Overview

The system consists of three main components working together to provide a complete event management solution. The backend handles all the business logic and data management, the web application provides administrators with tools to manage events, and the mobile application gives students convenient access to events on their devices.

Note - For backend=> direct to 'backend' folder

For WebApp => direct to 'frontend' folder

For Mobile Application => direct to 'flutter_mobile' folder (Please connect through an simulator or external emulator)



Trial Accounts

WebApp - (Email) mskmss1516@gmail.com
        (password) 11112222
        
Mobile App(Flutter) - (Email) msk15@gmail.com
                      (password) 33334444

Project Wireframe

An image of the project's wireframe is attached in this repository with the filename: Wireframe-Web_APP-and-Mobile_APP.png. Go through it for better understanding.

Backend System

The backend is done using FastAPI, a python web framework as it is an excellent solution for the structure we've planned. I've also used SQLite for the DB, as it is easier to setop and deploy without the need of a seperate DB server.

The backend has the following key features such as authentication and authorization, event mangement endpoints for smooth working of the application as required (check the wireframe for reference). It also has two different access features - student and admin. Students can register for an event and get tickets for the event they've registered for. They also get the list of all the events they've registered. 
Admin has the access to add/create, manage and see the number of participants for each event. They can also get a detailed analytics for the event.


<img width="1865" height="961" alt="image" src="https://github.com/user-attachments/assets/0363362e-e636-422e-b929-5a31a2d3a949" />
Swagger API testing endpoint


Web Application

The WebApp is developed using Next.js and gives administrators interface for managing the events. Admins can create new events, edit events, view registrations, and manage accounts.

The following are the screenshots of the Web Application
<img width="1891" height="863" alt="image" src="https://github.com/user-attachments/assets/c50ee809-68de-437b-b3cf-56af63611ee5" />
Landing page

<img width="1918" height="866" alt="image" src="https://github.com/user-attachments/assets/19697185-aca1-4d30-9fd3-cfd89885ae71" />
Login Page

<img width="1896" height="870" alt="image" src="https://github.com/user-attachments/assets/10830044-40a3-402e-86a5-412aafeb1f64" />
Registration page

<img width="1896" height="864" alt="image" src="https://github.com/user-attachments/assets/856d7670-76b0-4935-95f1-a46ca4e6474b" />
<img width="1867" height="850" alt="image" src="https://github.com/user-attachments/assets/10c3ea22-5343-4a31-a914-b6a757ead347" />
Dashboard page

<img width="1886" height="861" alt="image" src="https://github.com/user-attachments/assets/fd227b84-56b0-43fd-91a7-00274bde4bb5" />
Create Events page

<img width="1882" height="857" alt="image" src="https://github.com/user-attachments/assets/d30fbd3f-f0ba-4090-9983-30abd17ed07b" />
Manage events page

<img width="1849" height="858" alt="image" src="https://github.com/user-attachments/assets/5a32a44f-c961-4f8a-bd9c-a44a935707bb" />
Edit events page

<img width="1897" height="871" alt="image" src="https://github.com/user-attachments/assets/d5f8e157-32ab-4e94-8e46-e03b6480adf7" />
User Management page

<img width="1871" height="859" alt="image" src="https://github.com/user-attachments/assets/bacbb578-e97f-48af-bfbf-060149165dbb" />
Event Reports and Analytics

Mobile Application

The mobile application is done using Flutter and gives students easy acess to college events. Students can check for available events, view information about eac and every event, and register for events they want to participate in.

The mobile app also has features like digital tickets for events registered by the user and students can show at the start of their respective events.

![WhatsApp Image 2025-09-11 at 16 48 36_3ed84999](https://github.com/user-attachments/assets/f000d8a4-1e50-44fe-a0e9-cb08069562f1)
Login Page

![WhatsApp Image 2025-09-11 at 16 48 37_1d84c4c7](https://github.com/user-attachments/assets/c03e0d74-d09d-4602-bc62-bc5277e9a9b7)
Registration page

![WhatsApp Image 2025-09-11 at 16 48 36_7aa69f5a](https://github.com/user-attachments/assets/43affada-4854-48e0-8f0e-e50f20e5182d)
Home pahe

![WhatsApp Image 2025-09-11 at 16 48 36_28b290db](https://github.com/user-attachments/assets/717919f2-feec-4b75-962e-176ea5151987)
Events page

![WhatsApp Image 2025-09-11 at 16 48 37_cc040d77](https://github.com/user-attachments/assets/7f1e37d7-0b9a-4744-afb0-f41be5e7cba6)
My events page

![WhatsApp Image 2025-09-11 at 16 48 37_7e46ba50](https://github.com/user-attachments/assets/d9d14485-137a-4f73-b1a8-d95ed0cacd42)
Digital ticket for each registered event


Installation and Setup

To run the project, you'll need to set up each part separately. The backend uses Python and the related packages, the web application uses Node packages, and the mobile application uses Flutter environment.

Backend Setup

First, go/navigate  to the 'backend' directory in the project and create a virtual environment(venv). Activate the venv and install required packages using 
```bash
pip install
```.

The project uses SQLite, so no extra external DB setup is needed. The DB file will be generated automatically when we first run the application.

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

Go to the 'frontend' directory and install the node packages using npm. The application uses Next.js, it provides server-side rendering and other webapp features.

Here are the commands to set up and run the web application:

```bash
cd frontend
npm install
npm run dev
```

The web application will be available in your browser at http://localhost:3000. You can access the admin portal and start creating, monitoring and managing events.

Mobile Application Setup

Go to the 'flutter_mobile' directory and install the dependencies using flutter pub get. Make sure you have Flutter installed on your system.

Here are the commands to set up and run the mobile application:

```bash
cd flutter_mobile
flutter pub get
flutter run
```

You can run the mobile application on an simulator or external emulator device. The app will connect to the backend API to get event data and handle user auth. Make sure the backend is running before starting the mobile app.
