# Rideshare – Dehradun Ride Booking Platform

Rideshare is a full-stack ride-booking web application specifically designed for Dehradun city. It provides role-based experiences for customers, riders, and admins with real-time ride tracking, fare estimation, and Google Maps integration. All rides are restricted to Dehradun city limits only.

## Features

- 🔐 **Authentication & Authorization** – JWT-based login, bcrypt password hashing, and role-aware dashboards.
- 🗺️ **Maps & Routing** – Google Maps JavaScript, Directions, and Geocoding APIs for live routes and distance estimates.
- 🚕 **Ride Lifecycle** – Book rides, assign nearest riders, update ride states, cancel rides, and track history.
- 🔁 **Real-time Updates** – Socket.io-powered notifications for ride requests, status changes, and location broadcasts.
- 💰 **Dynamic Fare Calculation** – Configurable base fare, per-kilometer, and per-minute rates.
- 📊 **Admin Insights** – Aggregate metrics, user management, and ride summaries.
- 🧱 **Modular Architecture** – Clean separation of controllers, models, middleware, and reusable frontend components.
- 🏙️ **Dehradun City Restrictions** – All rides are restricted to Dehradun city limits with automatic validation.

## Repository Structure

```
rapido-clone/
├── backend/
│   ├── server.js
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── sockets/
│   ├── utils/
│   └── package.json
├── frontend/
│   ├── src/
│   ├── index.html
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
├── schema.sql
└── .env.example
```

## Prerequisites

- Node.js 18+
- MySQL 8+ (or hosted MySQL such as PlanetScale)
- Google Maps API key with Maps JavaScript, Directions, and Geocoding APIs enabled

## Environment Configuration

Duplicate `.env.example` into two files:

```bash
cp .env.example backend/.env
cp .env.example frontend/.env
```

Adjust values for your environment (database credentials, JWT secret, Google Maps key).

## Database Setup

```bash
mysql -u <user> -p < schema.sql
```

The backend uses Sequelize; tables will sync automatically at runtime. For production, consider disabling `sequelize.sync()` and managing migrations explicitly.

## Backend Setup

```bash
cd Ride-Share/backend
npm install
npm run dev
```

Key scripts:

- `npm run dev` – starts Express with Nodemon
- `npm start` – runs the compiled server

### Notable Backend Endpoints

- `POST /api/auth/register` – register user (customer/rider/admin)
- `POST /api/auth/login` – obtain JWT
- `POST /api/rides/book` – customer books a ride
- `POST /api/rider/accept/:rideId` – rider accepts a ride
- `POST /api/rider/status/:rideId` – rider updates ride status
- `GET /api/maps/distance` – proxy to Google Distance Matrix

## Frontend Setup

```bash
cd Ride-Share/frontend
npm install
npm run dev
```

The Vite dev server runs at `http://localhost:5173`. It proxies API requests to the backend (configure `VITE_BACKEND_URL` as needed).

### Frontend Highlights

- React Router for navigation between role dashboards
- React Hook Form for authentication and ride forms
- Zustand for ride state management
- Socket.io client for real-time updates
- Tailwind CSS for styling
- `@react-google-maps/api` for map rendering

## Running the Stack Locally

1. Start MySQL and import `schema.sql`.
2. From `backend/`, run `npm run dev`.
3. From `frontend/`, run `npm run dev`.
4. Open `http://localhost:5173` in your browser.

## Deployment Notes

- **Frontend**: Deploy to Vercel (build command `npm run build`, output `dist`).
- **Backend**: Deploy to Render or Railway. Ensure environment variables and persistent MySQL connection are configured.
- **Database**: Use PlanetScale or managed MySQL; update environment variables accordingly.
- Configure CORS and Socket.io origins to match production URLs.

## Optional Enhancements

- OTP or social login flows (Twilio, Firebase)
- In-app chat via Socket.io rooms
- Post-ride ratings and feedback
- Scheduled rides and surge pricing
- Monitoring & analytics dashboards

## Scripts & Tooling

- ESLint configurations are included for both backend and frontend.
- Update `sequelize.sync()` strategy (e.g., migrations) before production deployment.
- Use HTTPS for production API and WebSocket endpoints.

## License

MIT License. Feel free to adapt and extend for your own ride-booking experiments.

# Ride-Share
# Ride-Share
