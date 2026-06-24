# Copilot Instructions for Rideshare – Dehradun

## Project Overview
- Full-stack ride-booking app for Dehradun city, with role-based dashboards (customer, rider, admin).
- Backend: Node.js/Express, Sequelize (MySQL), Socket.io for real-time updates, Razorpay for UPI payments.
- Frontend: React (Vite), Zustand for state, Tailwind CSS, Google Maps API, Socket.io client.

## Key Architectural Patterns
- **Service Boundaries:**
  - `/backend/controllers/` – business logic for rides, users, payments, etc.
  - `/backend/routes/` – REST API endpoints, mapped by role and feature.
  - `/backend/models/` – Sequelize models for `User`, `Ride`, `Transaction`.
  - `/frontend/src/pages/` – role dashboards; `CustomerDashboard.jsx` and `RiderDashboard.jsx` are main entry points.
  - `/frontend/src/components/` – reusable UI (MapView, RideHistory, etc).
- **Real-time:** Socket.io events for ride requests, status, and location updates.
- **Payments:**
  - UPI (Razorpay) and cash supported. Payment status tracked in `Ride` and `Transaction` models.
  - Frontend calls `/api/payment/create-order` and `/api/payment/verify` for UPI; cash is handled as a status update.

## Developer Workflows
- **Backend:**
  - Start: `npm run dev` (nodemon)
  - DB setup: Import `schema.sql` and configure `.env`.
  - Key endpoints: `/api/rides/book`, `/api/rider/accept/:rideId`, `/api/payment/*`.
- **Frontend:**
  - Start: `npm run dev` (Vite)
  - API proxy: `/api` proxied to backend (see `vite.config.js`).
  - Payment UI: See `src/payment.js` and dashboard pages.
- **Testing SMTP:** Run `node test-smtp.js` to verify email config.

## Project-Specific Conventions
- **Dehradun-only rides:** All location validation uses `cityValidator.js` (both backend and frontend).
- **Role-based routing:** React Router and `ProtectedRoute.jsx` enforce dashboard access.
- **Ride state:** Managed via Zustand (`useRideStore.js`) and Socket.io events.
- **Payment method:**
  - Customer selects UPI or cash before payment.
  - UPI triggers Razorpay flow; cash marks transaction as pending/success.
- **Environment variables:**
  - Backend: `.env` for DB, JWT, SMTP, Razorpay, Google Maps.
  - Frontend: `.env` for Vite-exposed keys (Google Maps, backend URL).

## Integration Points
- **Google Maps:** Used for geocoding, distance, and route APIs (see `mapController.js`).
- **Razorpay:** Integrated via backend (`utils/razorpay.js`, `paymentController.js`) and frontend (`src/payment.js`).
- **Socket.io:** Real-time ride and location updates (see `sockets/socket.js`).

## Examples
- To add a payment option, update both backend (`paymentController.js`, `Transaction.js`) and frontend (`src/payment.js`, dashboard pages).
- To restrict rides to Dehradun, use `validateDehradunRide()` in booking logic.
- To debug role issues (e.g., rider vs customer), check localStorage and backend user roles.

## References
- See `README.md` for setup, environment, and deployment details.
- Key files: `backend/controllers/paymentController.js`, `frontend/src/payment.js`, `backend/models/Transaction.js`, `frontend/src/pages/CustomerDashboard.jsx`, `frontend/src/pages/RiderDashboard.jsx`.

---
For unclear or missing conventions, ask the user for clarification or examples.