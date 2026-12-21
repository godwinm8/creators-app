# Creators.app – Backend

The backend REST API for Creators.app, developed using Node.js, Express.js, and MongoDB.

## Features

### Authentication
- Email-based login.
- Mobile OTP verification.
- User profile creation.
- Password hashing using bcryptjs.
- JWT token generation.
- Authentication middleware for protected endpoints.

### User Management
- MongoDB user storage.
- Profile completion tracking.
- User-specific booking setup status.

### Booking Management
- Retrieve booking setup completion status.
- Update booking setup completion status.
- User-specific data access through JWT authentication.
- Persistent setup state across sessions.

### File Handling
- File upload middleware using Multer.
- Local upload directory for development.

## Technology Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token
- bcryptjs
- Multer
- dotenv
- Resend

## Folder Structure

```text
backend/
├── config/
│   └── db.js
├── middleware/
│   ├── authMiddleware.js
│   └── upload.js
├── models/
│   └── User.js
├── routes/
│   ├── authRoutes.js
│   └── bookingRoutes.js
├── uploads/
├── package.json
└── server.js
```

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file in the backend root:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
```

Keep all credentials private and exclude `.env` from version control.

## Start the Server

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

The local backend server runs on:

```text
https://creators-app-w7sc.onrender.com
```

## API Reference

### Authentication Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Authenticate using email |
| POST | `/api/auth/verify-otp` | Verify mobile OTP |
| POST | `/api/auth/create-profile` | Create user profile |

### Booking Routes

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/bookings/setup-status` | Required | Get booking setup status |
| PATCH | `/api/bookings/setup-complete` | Required | Mark booking setup complete |

### Authentication

Protected endpoints require the following header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## Database

MongoDB is used as the primary database.

The User model includes profile information, profile completion status, and booking setup completion status.

The `bookingSetupCompleted` field allows the application to distinguish between new users and returning users.

## Production Considerations

- Configure production MongoDB credentials.
- Use a secure JWT secret.
- Integrate a production SMS OTP provider.
- Configure HTTPS and production CORS.
- Use cloud storage for uploaded files.
- Implement secure token handling.
- Configure production environment variables.

## Related Documentation

See the [main project README](../README.md) and [frontend documentation](../frontend/README.md).