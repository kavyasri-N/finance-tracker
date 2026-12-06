# Personal & Household Finance Tracker

A full-stack web application to track personal and shared household finances — expenses, budgets, savings goals, and spending analytics — built with the MERN stack.

## Features

- **Authentication** — secure signup/login with JWT and hashed passwords
- **Dashboard** — monthly income/expense overview, trend chart, category breakdown
- **Expenses** — add, edit, delete expenses with categorized line items
- **Budgets** — set monthly category budgets with near-limit and exceeded alerts
- **Groups** — shared expense groups for households/trips, invite by phone or link, member management
- **Notifications** — unified system for invites, budget alerts, and group activity
- **Savings Goals** — set targets, track progress visually
- **Reports & Analytics** — custom date-range reports with category and trend charts
- **Profile & Settings** — manage account details and password

## Tech Stack

- **Frontend:** React, React Router, Recharts, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Auth:** JWT, bcrypt

## Project Structure

finance-tracker/
├── backend/      # Express API, MongoDB models, routes, controllers
└── frontend/     # React app

## Running Locally

### Backend
cd backend
npm install

Create a .env file in backend/ with:
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5001

Then start the server:
node server.js

### Frontend
cd frontend
npm install
npm start

The app will run at http://localhost:3000, connecting to the backend at http://localhost:5001.

## Author

Kavya Sri Nallamothu