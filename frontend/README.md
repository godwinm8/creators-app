# Creators.app – Frontend

The frontend application for Creators.app, built using React.js and JavaScript with Vite.

## Features

- Email and mobile authentication interfaces.
- OTP verification flow.
- User profile creation.
- Creator website preview.
- Website appearance customization.
- Booking dashboard.
- Availability and pricing configuration.
- Booking setup persistence through backend APIs.
- Responsive application interfaces.

## Technology Stack

- React.js
- JavaScript (ES6+)
- Vite
- HTML5
- CSS3
- React Hooks
- Lucide React
- REST API integration

## Folder Structure

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   └── bookings/
│   │       ├── BookingSidebar.jsx
│   │       └── BookingSidebar.css
│   ├── pages/
│   │   ├── Auth/
│   │   ├── Bookings/
│   │   ├── Home/
│   │   └── Landing/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

The application runs at the local Vite development URL, usually `http://localhost:5173`.

## Backend Configuration

The frontend communicates with the backend through REST APIs.

Local backend URL:

```text
https://creators-app-w7sc.onrender.com
```

For deployment, configure the frontend API base URL to point to the production backend.

## Production Build

```bash
npm run build
```

## Code Quality

Check for unused files, dependencies, and exports:

```bash
npx knip
```

## Related Documentation

See the [main project README](../README.md) and [backend documentation](../backend/README.md).