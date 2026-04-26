# Client Lead Management System (Mini CRM)

A full-stack Mini CRM that helps businesses capture website leads, track status, add follow-up notes, and manage everything from a secure admin dashboard.

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB (Mongoose)
- Auth: JWT-based admin authentication

## Implemented Features

- Secure admin register/login
- Lead listing with name, email, source, status
- Lead status updates: new -> contacted -> converted
- Follow-up notes per lead
- Public endpoint for website contact form submissions
- Protected admin endpoints for lead management

## Project Structure

- client/: React admin panel
- server/: Express API + MongoDB models

## MongoDB Setup

1. Open server/.env.example and copy values into a new file named server/.env.
2. Set MONGO_URI to your MongoDB connection string.
3. Set a strong JWT_SECRET value.
4. Keep CLIENT_URL as http://localhost:5173 unless you change frontend host.

Example MONGO_URI format:

mongodb+srv://username:password@cluster.mongodb.net/mini_crm?retryWrites=true&w=majority

## Run Locally

### 1) Start backend

- Open terminal in server/
- Run: npm run dev

Server runs on http://localhost:5000

### 2) Start frontend

- Open terminal in client/
- Copy client/.env.example to client/.env (optional if using default API URL)
- Run: npm run dev

Frontend runs on http://localhost:5173

## Seed Demo Data

After you set MONGO_URI in server/.env, you can quickly insert demo leads and a demo admin account.

1. Open terminal in server/
2. Run: npm run seed

By default, the seed script creates this admin login:

- Email: admin@mini-crm.local
- Password: Admin@12345

You can override demo admin credentials in server/.env using:

- DEMO_ADMIN_NAME
- DEMO_ADMIN_EMAIL
- DEMO_ADMIN_PASSWORD

## API Endpoints

### Auth

- POST /api/auth/register
- POST /api/auth/login

### Leads

- POST /api/leads/public (public website form submission)
- GET /api/leads (protected)
- POST /api/leads (protected)
- PATCH /api/leads/:id/status (protected)
- POST /api/leads/:id/notes (protected)

## Website Contact Form Integration

If you already have a website contact form, submit it to:

POST http://localhost:5000/api/leads/public

Body JSON:

{
  "name": "John Doe",
  "email": "john@example.com",
  "source": "Website Contact Form"
}
