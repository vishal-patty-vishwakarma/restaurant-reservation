# Restaurant Reservation Management System

A full-stack web application for managing restaurant table reservations, built with React, Node.js, Express, and MongoDB.

## Features

- **Customer**: Register, log in, create reservations, view own reservations, cancel reservations
- **Admin**: View all reservations, filter by date, update/cancel/delete any reservation, manage restaurant tables
- **Smart table assignment**: System auto-assigns the best-fitting available table
- **Double-booking prevention**: No two confirmed reservations can overlap on the same table, date, and time slot

## Tech Stack

- **Frontend**: React (Vite), vanilla CSS, React Router, Axios
- **Backend**: Node.js, Express, Mongoose, JWT (jsonwebtoken), bcryptjs
- **Database**: MongoDB

## Setup Instructions

### Prerequisites

- Node.js (v18+)
- MongoDB (local instance or MongoDB Atlas URI)

### 1. Clone the repository

```bash
git clone <repo-url>
cd restaurant-reservation
```

### 2. Backend

```bash
cd backend
cp .env.example .env   # Edit .env with your MongoDB URI and JWT secret
npm install
npm run seed            # Creates admin account + tables
npm run dev             # Starts on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev             # Starts on http://localhost:5173
```

The frontend expects the backend at `http://localhost:5000/api`. Set the `VITE_API_URL` environment variable to change this.

### Seeded Accounts

| Role     | Email                 | Password    |
|----------|-----------------------|-------------|
| Admin    | admin@restaurant.com  | admin123    |
| Customer | john@example.com      | password123 |

## API Endpoints

### Authentication
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | User | Get current user |

### Reservations (Customer)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/reservations/mine` | Customer | View own reservations |
| POST | `/api/reservations` | Customer | Create reservation |
| PATCH | `/api/reservations/:id/cancel` | Customer | Cancel own reservation |

### Reservations (Admin)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/reservations` | Admin | View all (optional `?date=YYYY-MM-DD`) |
| PATCH | `/api/reservations/:id` | Admin | Update any reservation |
| DELETE | `/api/reservations/:id` | Admin | Delete any reservation |

### Tables
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/tables/available` | User | Available tables (`?date=&timeSlot=&guests=`) |
| GET | `/api/tables` | Admin | View all tables |
| POST | `/api/tables` | Admin | Add table |
| DELETE | `/api/tables/:id` | Admin | Remove table |

## Reservation & Availability Logic

### Time Slots
The day is divided into six fixed, non-overlapping windows:
- Lunch: `11:00-12:30`, `12:30-14:00`, `14:00-15:30`
- Dinner: `18:00-19:30`, `19:30-21:00`, `21:00-22:30`

### Booking Flow
1. Customer provides date, time slot, and guest count
2. System finds all tables with capacity >= requested guests
3. System queries confirmed reservations for the same date + slot and excludes any tables that are already booked
4. The first available table (by ascending table number) is automatically assigned
5. If no table is available, a 409 Conflict response is returned

### Conflict Prevention
- A compound index on `(table, date, timeSlot, status)` ensures efficient querying
- The booking logic is atomic per request — no race conditions for standard usage
- Past dates are rejected at creation time

## Role-Based Access Control

### Backend
- JWT tokens contain the user's `id` and `role` (`customer` or `admin`)
- `authenticate` middleware verifies the token and attaches `req.user`
- `authorize('admin')` middleware restricts routes to admin users
- Customer routes use `req.user._id` to scope data to the authenticated user

### Frontend
- `AuthContext` stores the user object and token after login
- Protected routes redirect unauthenticated users to `/login`
- Role-based redirect: customers go to `/customer`, admins go to `/admin`
- Admin dashboard has tabs for reservations and table management

## Assumptions

- Single restaurant location
- Tables are seeded with fixed numbers and capacities
- Time slots are predefined and non-overlapping
- No payment processing, notifications, or real-time updates
- No guest (unauthenticated) reservations — users must register

## Known Limitations

- No pagination for large numbers of reservations
- No email/SMS notifications
- Admin cannot reassign a table during reservation update
- No booking duration customization (fixed 90-minute slots)
- No waiting list / queue for fully booked slots

## Areas for Improvement

- Add pagination and sorting for reservation lists
- Add email confirmation on booking and cancellation
- Implement a waiting list when slots are full
- Allow admin to set custom time slots or per-table availability
- Add date-range filtering and export (CSV/PDF)
- Write automated tests (unit, integration, E2E)
- Add rate limiting and request validation with a library like Joi/Zod
- Replace basic CSS with a component library (Mantine, Chakra, MUI)
- Add loading skeletons for better UX
- Containerize with Docker for easier deployment
