# Doctor Management System

This repository contains a full-stack Online Doctor Management System starter project with a React frontend and Node.js backend.

## Project Structure

- `/backend` - Node.js + Express API server
- `/frontend` - Vite React application with Tailwind CSS

## Backend Setup

1. `cd backend`
2. `npm install`
3. `npm run dev`

## Frontend Setup

1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Notes

- Backend environment variables are configured in `backend/.env`.
- Frontend API base URL is set to `http://localhost:5000/api` in `frontend/src/services/api.js`.
- Theme support is implemented with `ThemeContext` in `frontend/src/context/ThemeContext.jsx`.
- Authentication is a basic JWT-based login/register flow.
