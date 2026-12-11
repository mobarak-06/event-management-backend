# 🚀 Event Management Scalable Backend

A RESTful API for managing events, ticket bookings, and user authentication. This application is built with **Node.js, Express.js, TypeScript, and PostgreSQL**, following scalable backend architecture and secure development practices.

---

## 🌐 Live Deployment

**Live API:** `https://event-management-scalable-backend.vercel.app`

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript Runtime |
| Express.js 5 | Backend Framework |
| TypeScript | Type Safety |
| PostgreSQL | Relational Database |
| node-postgres (pg) | Database Connection |
| JWT | Authentication |
| bcrypt | Password Hashing |
| Zod | Data Validation (if implemented) |
| Vercel | Deployment |

## ✨ Key Features

- User Registration and Login
- Secure Password Hashing with bcrypt
- JWT-Based Authentication
- Role-Based Access Control (RBAC)
- Organizer and Attendee Roles
- Create, Read, Update, and Delete Events
- Search Events by Title and Description
- Event Ticket Booking
- Booking Cancellation
- Automatic Seat Availability Management
- Booking Ownership Verification
- Database Transactions
- Centralized Error Handling
- SQL Injection Prevention Using Parameterized Queries

## 📁 Project Structure

```text
Event-Management-Scalable-Backend/
│
├── src/
│   ├── config/
│   ├── errors/
│   ├── middlewares/
│   ├── modules/
│   │   ├── auth/
│   │   ├── event/
│   │   └── booking/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js (22.x or later)
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd Event-Management-Scalable-Backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory and configure the following variables:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

### 5. Run the Development Server

```bash
npm run dev
```

The development server will run at:

```text
http://localhost:5000
```

### 6. Build the Project

```bash
npm run build
```

### 7. Start the Production Server

```bash
npm start
```

## 🔐 Environment Variables

The project requires the following environment variables:

| Variable | Description |
|---|---|
| `PORT` | Server port |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key for JWT |
| `JWT_EXPIRES_IN` | JWT expiration time |

An example configuration is provided in `.env.example`.

**Security Best Practices:**

- Never upload your actual `.env` file to GitHub.
- Keep database credentials and JWT secrets private.
- Use `.env.example` to document required environment variables.

## 👥 Authentication & Authorization

The application uses JSON Web Tokens (JWT) to authenticate users and protect private routes.

### User Roles

| Role | Permissions |
|---|---|
| Organizer | Create events, update owned events, and delete owned events |
| Attendee | Browse events, book tickets, view own bookings, and cancel bookings |

### Authorization Header

Protected endpoints require a JWT token:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also supports the raw token format as required by the assignment.

## 📡 API Documentation

**Base URL:**

```text
/api/v1
```

### 1. Authentication APIs

| HTTP Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new user |
| POST | `/auth/login` | Public | Login and receive JWT |

### 2. Event Management APIs

| HTTP Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/events` | Organizer | Create a new event |
| GET | `/events` | Public | Retrieve all events |
| GET | `/events/:id` | Public | Retrieve a single event |
| PATCH | `/events/:id` | Organizer | Update an owned event |
| DELETE | `/events/:id` | Organizer | Delete an owned event |

### 3. Booking Management APIs

| HTTP Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/bookings` | Attendee | Book event tickets |
| GET | `/bookings` | Attendee | Retrieve own bookings |
| PATCH | `/bookings/:id/cancel` | Attendee | Cancel an owned booking |

## 📝 API Request Examples

### Register User

**Endpoint:** `POST /api/v1/auth/register`

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

### Login User

**Endpoint:** `POST /api/v1/auth/login`

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Create Event

**Endpoint:** `POST /api/v1/events`

**Access:** Organizer

**Request Body:**

```json
{
  "title": "Tech Conference 2027",
  "description": "A technology conference",
  "category": "Technology",
  "date": "2027-01-15T08:30:00.000Z",
  "location": "Dhaka, Bangladesh",
  "total_seats": 100,
  "price": 1500
}
```

### Create Booking

**Endpoint:** `POST /api/v1/bookings`

**Access:** Attendee

**Request Body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

### Cancel Booking

**Endpoint:** `PATCH /api/v1/bookings/:id/cancel`

**Access:** Attendee

No request body is required.

## 📋 Business Rules

- Only organizers can create events.
- Organizers can update and delete only their own events.
- Organizers cannot book their own events.
- Only attendees can book event tickets.
- Users cannot book events that have already passed.
- Booking requires sufficient available seats.
- Available seats decrease automatically after a successful booking.
- Cancelling a booking restores the available seats.
- Already cancelled bookings cannot be cancelled again.
- Events with confirmed bookings cannot be deleted.
- Event updates must maintain valid seat availability.
- Users can only access their own bookings.

## ⚠️ HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |

## 🎥 Technical Interview Video

The technical interview video demonstrates the authentication, authorization, and database security concepts used in this project.

## 🚀 Deployment

The application is deployed on Vercel.

To deploy the application:

```bash
vercel --prod
```

Make sure all required environment variables are configured in your Vercel project settings.

## 👨‍💻 Author

**Full Stack Web Developer**

---

<p align="center">
  <b>Event Management Scalable Backend</b>
  <br />
  Built with Node.js, Express.js, TypeScript & PostgreSQL
  <br /><br />
  ⭐ Thank you for visiting this repository!
</p>
