# Creators.app – Creator Platform

A modern creator platform designed to help creators build their online presence, manage bookings, configure availability, and connect with brands through a streamlined experience.

## Overview

Creators.app is a full-stack web application built with React.js, Node.js, Express.js, and MongoDB.

The application provides authentication, creator profile creation, website preview, and booking management functionality.

## Key Features

### Authentication & User Management
- Email-based user login.
- Mobile number verification using OTP.
- User registration and profile creation.
- Password-based authentication.
- JWT-based authentication and protected APIs.
- User-specific booking setup persistence.

### Creator Website Preview
- Creator website preview experience.
- Website appearance customization.
- Preview navigation and onboarding flow.

### Booking Management
- Booking dashboard.
- Booking setup introduction.
- Availability and pricing configuration.
- Persistent booking setup status.
- Returning users can access their dashboard without repeating completed setup.

### Dashboard
- Home and bookings navigation.
- Booking notifications.
- Call reminder interface.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| File Uploads | Multer |
| Email | Resend |
| Version Control | Git, GitHub |

## Project Structure

```text
creators_app/
├── README.md
├── .gitignore
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── upload.js
│   ├── models/
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── bookingRoutes.js
│   ├── uploads/
│   ├── package.json
│   └── server.js
└── frontend/
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   │   └── bookings/
    │   ├── pages/
    │   │   ├── Auth/
    │   │   ├── Bookings/
    │   │   ├── Home/
    │   │   └── Landing/
    │   ├── App.jsx
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```

## Getting Started

### Prerequisites

- Node.js and npm.
- MongoDB database.
- Git.

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd creators_app
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd backend
npm install
```

### 4. Configure backend environment variables

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
```

Never commit environment files or expose credentials.

### 5. Start the backend

From the backend directory:

```bash
npm run dev
```

### 6. Start the frontend

From the frontend directory:

```bash
npm run dev
```

Open the Vite development URL:

```text
http://localhost:5173
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Email login |
| POST | `/api/auth/verify-otp` | Verify mobile OTP |
| POST | `/api/auth/create-profile` | Create user profile |
| GET | `/api/bookings/setup-status` | Retrieve booking setup status |
| PATCH | `/api/bookings/setup-complete` | Update booking setup status |

Protected booking endpoints require JWT authentication.

## Production Build

From the frontend directory:

```bash
npm run build
```

The optimized production output is generated in the `dist` directory.

## Documentation

- [Frontend Documentation](frontend/README.md)
- [Backend Documentation](backend/README.md)

## Production Considerations

Before public production deployment:

- Configure production environment variables.
- Use a production MongoDB connection.
- Configure production CORS and HTTPS.
- Integrate a production SMS OTP provider.
- Use secure token storage.
- Configure cloud storage for uploaded files.

## Author

Developed as a Full Stack Developer assignment.

**Project:** Creators.app