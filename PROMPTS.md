# PROMPTS.md

# SeatSure – Smart Event Booking and Reservation System

## 1. Project Overview

SeatSure is a web-based event booking and reservation system developed as part of the Snovasys Fresher Hiring Challenge 2026.

The application allows users to:
- Register and log in securely.
- Browse available events.
- View event details and seat availability.
- Temporarily hold seats.
- Confirm bookings.
- Cancel reservations.
- View their booking history.

**Technology Stack:**
- Frontend: React.js, Vite, CSS
- Backend: Node.js, Express.js
- Database: PostgreSQL (Neon)
- Authentication: JWT and bcrypt
- API Communication: Axios
- Frontend Deployment: Vercel
- Backend Deployment: Render
- Version Control: Git and GitHub

## 2. AI Tools Used

ChatGPT was used as an AI-assisted development and debugging tool.

It helped with:
- Project architecture and folder structure.
- Backend API development.
- Database schema design.
- React component development.
- Debugging frontend and backend errors.
- Database transaction implementation.
- Deployment configuration.
- Testing and documentation.

## 3. Prompts Used During Development

### Prompt 1: Project Planning

"Help me build a Smart Event Booking and Reservation System using React, Node.js, Express.js, and PostgreSQL. Explain the architecture and guide me step by step."

**Outcome:** Created the project structure and identified the frontend, backend, database, and API requirements.

### Prompt 2: Database Design

"Design a PostgreSQL database schema for users, events, and bookings. Include booking statuses, seat capacity, temporary holds, and idempotency keys."

**Outcome:** Created the database tables with primary keys, foreign keys, constraints, and booking-related fields.

### Prompt 3: Authentication

"Implement user registration and login using Express.js, bcrypt, JWT, and PostgreSQL."

**Outcome:** Implemented password hashing, user registration, login, and JWT authentication middleware.

### Prompt 4: Event Management

"Create APIs to add events, retrieve all events, and retrieve individual event details. Calculate available seats using confirmed bookings and active holds."

**Outcome:** Implemented event creation and event retrieval APIs with seat availability calculations.

### Prompt 5: Seat Reservation

"Implement a temporary seat reservation system using PostgreSQL transactions and row-level locking to prevent two users from booking more seats than the event capacity."

**Outcome:** Implemented transactional seat holding using `SELECT ... FOR UPDATE`, capacity validation, and temporary holds.

### Prompt 6: Idempotent Booking Confirmation

"Implement booking confirmation using an idempotency key so that repeated requests do not create duplicate confirmations."

**Outcome:** Added idempotency-key validation and confirmation logic.

### Prompt 7: Booking Cancellation

"Create APIs for cancelling bookings and retrieving the authenticated user's booking history. Ensure users can access only their own bookings."

**Outcome:** Implemented cancellation and authenticated booking-history functionality.

### Prompt 8: Frontend Development

"Build a professional React frontend for SeatSure with a homepage, event cards, login, registration, event details, and My Bookings pages."

**Outcome:** Developed the main React pages and reusable components.

## 4. AI Mistakes and Corrections

During development, some AI-generated code and configuration required debugging.

### Issue 1: Missing Axios Dependency

**Problem:** The frontend displayed an error because Axios was not installed.

**Correction:** Installed Axios using:

`npm install axios`

### Issue 2: Missing API Export

**Problem:** Some frontend components imported the API service, but the API file did not correctly provide a default export.

**Correction:** Added `export default api;` to the API service file.

### Issue 3: React Router Context Error

**Problem:** Navigation components did not work correctly when they were rendered outside the React Router context.

**Correction:** Wrapped the application routes with `BrowserRouter` and configured the required routes.

### Issue 4: Missing Frontend Dependencies

**Problem:** The application reported missing dependencies, including `react-router-dom` and `lucide-react`.

**Correction:** Installed the required packages and verified the imports.

### Issue 5: My Bookings Data Mismatch

**Problem:** The My Bookings page expected different property names from those returned by the backend API.

**Correction:** Updated the frontend to use the actual backend response fields, including `booking_id`, `event_title`, `venue`, `event_date`, `seats`, and `status`.

### Issue 6: Blank Frontend Page

**Problem:** The frontend displayed a blank page during development.

**Correction:** Checked imports, API exports, dependencies, and React Router configuration. Fixed the identified issues and tested the application again.

### Issue 7: Production API Configuration

**Problem:** The frontend initially used the local backend URL, which would not work after deployment.

**Correction:** Updated the Axios base URL to use the Vite environment variable `VITE_API_URL`, with the localhost URL as a development fallback.

### Issue 8: Database Table Already Exists

**Problem:** Running the complete database schema again caused an error because the `users` table already existed.

**Correction:** Checked the existing database tables before executing further SQL commands and avoided recreating existing tables.

## 5. Testing and Validation

The following tests were performed during development:

| Test | Result |
|---|---|
| Database connection | Successful locally |
| User registration | Tested locally |
| User login | Tested locally |
| Event creation | Tested locally |
| Temporary seat hold | Tested locally |
| Booking confirmation | Tested locally |
| Booking cancellation | Tested locally |
| My Bookings API | Tested locally |
| Concurrent seat reservation | Successful locally |
| Production events API | Verified |
| Frontend production build | Successful |
| Render backend deployment | Successful |
| Vercel frontend deployment | Successful |

### Concurrent Booking Test

A concurrency test was performed against an event with 10 available seats.

Two simultaneous requests attempted to hold 6 seats each.

- First request: Accepted with HTTP 201.
- Second request: Rejected with HTTP 409 because sufficient seats were no longer available.

This demonstrated that the backend's transactional row-locking approach prevented overselling in this test.

## 6. Deployment

**Frontend:** https://seatsure-event-booking.vercel.app/

**Backend:** https://seatsure-backend-xjh9.onrender.com

**GitHub Repository:** https://github.com/danduboyinagurulakshmi/seatsure-event-booking

**Database:** PostgreSQL hosted on Neon.

## 7. Learning and Improvements

Through this project, I learned:

- Full-stack application development.
- REST API development using Express.js.
- PostgreSQL database design and transactions.
- JWT-based authentication.
- Password hashing and security.
- Concurrency handling and prevention of overselling.
- Idempotent API operations.
- Debugging React and Node.js applications.
- Environment variable configuration.
- GitHub version control and cloud deployment.

## 8. Conclusion

ChatGPT was used as a development assistant for planning, implementation, debugging, and learning. AI-generated suggestions were reviewed, tested, and corrected during development.

The final implementation was tested locally and deployed using Vercel, Render, and Neon. The project helped improve my practical understanding of full-stack development, database transactions, and reliable event booking systems.
