# Workspace Booking System

A full-stack workspace booking system that allows users to book meeting rooms by the hour with features like conflict prevention, dynamic pricing, cancellation policies, and admin analytics.

## Tech Stack

- **Backend**: Node.js + TypeScript, Express, MongoDB
- **Frontend**: React + TypeScript, Vite
- **Database**: MongoDB

## Project Structure

```
.
├── backend/          # Node.js + TypeScript backend
│   ├── src/
│   │   ├── config/   # Database configuration
│   │   ├── models/   # MongoDB models
│   │   ├── services/ # Business logic
│   │   ├── controllers/ # HTTP controllers
│   │   ├── routes/   # API routes
│   │   └── scripts/  # Seed scripts
│   └── package.json
├── frontend/         # React + TypeScript frontend
│   ├── src/
│   │   ├── api/      # API client
│   │   ├── pages/    # React pages
│   │   └── App.tsx
│   └── package.json
├── README.md
└── ARCHITECTURE.md
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas connection string)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the `backend` directory:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/workspace-booking
   NODE_ENV=development
   ```

   For MongoDB Atlas, use:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/workspace-booking
   ```

4. Seed the database with sample rooms:
   ```bash
   npm run seed
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

   The backend API will be available at `http://localhost:3000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the `frontend` directory (optional, defaults to localhost):
   ```env
   VITE_API_URL=http://localhost:3000/api
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:5173`

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### 1. Get All Rooms
```http
GET /api/rooms
```

**Response:**
```json
[
  {
    "id": "101",
    "name": "Cabin 1",
    "baseHourlyRate": 500,
    "capacity": 4
  }
]
```

#### 2. Create Booking
```http
POST /api/bookings
Content-Type: application/json
```

**Request Body:**
```json
{
  "roomId": "101",
  "userName": "Priya",
  "startTime": "2025-11-20T10:00:00.000Z",
  "endTime": "2025-11-20T12:30:00.000Z"
}
```

**Success Response (201):**
```json
{
  "bookingId": "b123",
  "roomId": "101",
  "userName": "Priya",
  "totalPrice": 975,
  "status": "CONFIRMED"
}
```

**Conflict Response (409):**
```json
{
  "error": "Room already booked from 10:30 AM to 11:30 AM"
}
```

**Validation Error (400):**
```json
{
  "error": "Start time must be before end time"
}
```

#### 3. Cancel Booking
```http
POST /api/bookings/:id/cancel
```

**Success Response (200):**
```json
{
  "message": "Booking cancelled successfully",
  "bookingId": "b123",
  "status": "CANCELLED"
}
```

**Error Response (400):**
```json
{
  "error": "Cancellation is only allowed more than 2 hours before the booking start time"
}
```

#### 4. Get All Bookings
```http
GET /api/bookings
```

**Response:**
```json
[
  {
    "bookingId": "b123",
    "roomId": "101",
    "userName": "Priya",
    "startTime": "2025-11-20T10:00:00.000Z",
    "endTime": "2025-11-20T12:30:00.000Z",
    "totalPrice": 975,
    "status": "CONFIRMED"
  }
]
```

#### 5. Get Analytics
```http
GET /api/analytics?from=2025-11-01&to=2025-11-30
```

**Response:**
```json
[
  {
    "roomId": "101",
    "roomName": "Cabin 1",
    "totalHours": 15.5,
    "totalRevenue": 5250
  }
]
```

## Features

### Booking Rules
- Maximum booking duration: 12 hours
- Conflict prevention: No overlapping bookings for the same room
- End time = start time is allowed (no conflict)
- Cannot book in the past

### Dynamic Pricing
- **Peak Hours**: 10 AM - 1 PM, 4 PM - 7 PM, Monday - Friday
  - Rate: 1.5× base hourly rate
- **Off-Peak Hours**: All other times
  - Rate: Base hourly rate
- Pricing is calculated per hour slot (partial hours count as full hour slots)

**Example:**
- Booking: 10:30 AM - 12:30 PM on a weekday
- Hour slots: 10:00-11:00 (peak), 11:00-12:00 (peak), 12:00-13:00 (peak)
- Total: 3 hour slots × (base rate × 1.5)

### Cancellation Policy
- Cancellation allowed only if > 2 hours before booking start time
- Cancelled bookings are excluded from analytics

### Analytics
- Shows total hours and revenue per room
- Includes only CONFIRMED bookings
- Filterable by date range

## Deployment

### Backend Deployment on Render

1. **Create a new Web Service** on Render:
   - Connect your GitHub repository

2. **Configure the service:**
   - **Name**: `workspace-booking-backend` (or any name you prefer)
   - **Root Directory**: `backend` ⚠️ **Important: Set this to `backend`**
   - **Environment**: `Node`
   - **Build Command**: `npm install --include=dev && npm run build`
   - **Start Command**: `npm start`

3. **Set Environment Variables:**
   - `MONGODB_URI`: Your MongoDB connection string (e.g., `mongodb+srv://username:password@cluster.mongodb.net/workspace-booking`)
   - `NODE_ENV`: `production` (Set this only after initial build, or don't set it during build)
   - `PORT`: Leave blank (Render automatically assigns this)
   - `FRONTEND_URL`: (Optional) Your Vercel frontend URL (e.g., `https://your-app.vercel.app`) - helps with CORS in production
   
   ⚠️ **Important**: If you set `NODE_ENV=production` before the build, npm might skip devDependencies. Either:
   - Don't set `NODE_ENV` during build (set it only after deployment works), OR
   - Use the build command with `--include=dev` flag as shown above

4. **Deploy**: Click "Create Web Service"

   After deployment, your backend URL will be: `https://workspace-booking-backend.onrender.com`
   Your API will be available at: `https://workspace-booking-backend.onrender.com/api`

### Frontend Deployment on Render (Vercel)







1. **Import project** on Vercel:
   - Connect your GitHub repository

2. **Configure:**
   - **Root Directory**: `frontend`
   - Build settings are auto-detected

3. **Set Environment Variable:**
   - `VITE_API_URL`: Your deployed backend URL **with `/api` at the end**
   - Example: `https://craftmyplate-6wp5.onrender.com/api`
   - ⚠️ **Important**: The URL must end with `/api` (the client will auto-add it if missing, but best to include it)

### Deployment URLs

After deployment, update the following:

- Frontend `.env` or environment variable: `VITE_API_URL` should point to your deployed backend
- Backend CORS: Ensure frontend URL is allowed in CORS settings (currently allows all origins for development)

## Testing the System

1. **View Rooms**: Navigate to the home page to see available rooms
2. **Create Booking**: Use the "Book Room" page to create a new booking
3. **View Bookings**: Check the "Admin" page to see all bookings
4. **Cancel Booking**: Click "Cancel" on a booking (if > 2 hours before start)
5. **View Analytics**: Use the date range picker in the Admin page to view analytics


```

## Notes

- Timezone: All times are handled in Asia/Kolkata timezone for pricing and conflict checking
- Rounding: Partial hours are charged as full hour slots
- Conflict Detection: Uses MongoDB queries to check for overlapping confirmed bookings


