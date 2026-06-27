# MERN Store Rating App

This repository contains a full-stack MERN application with a MySQL database for store ratings.

## Features
- User roles: System Administrator, Normal User, Store Owner
- Authentication with JWT
- Store ratings from 1 to 5
- Role-based dashboards and access control
- Store search and filtering
- Password update and logout

## Setup
1. Copy `backend/.env.example` to `backend/.env` and set MySQL credentials.
2. From the project root, run:
   - `cd backend && npm install`
   - `cd ../frontend && npm install`
3. Start the backend and frontend:
   - `cd backend && npm run dev`
   - `cd frontend && npm run dev`

## Scripts
- `backend`: Express API
- `frontend`: React app with Vite

## MySQL
Use `mysql` or a GUI client to create a database and update `backend/.env`.

## Notes
- The backend uses Sequelize for MySQL models.
- The frontend uses React with role-based protected routes.
