# Global Gateway Tourism Application

This is a full-stack web application designed for a tourism company. It features a modern React (Vite) frontend styled with Tailwind CSS, and a Node.js/Express backend connected to a MySQL database using Sequelize.

## Project Structure

- `/backend`: Node.js, Express, Sequelize API
- `/frontend`: React.js, Vite, Tailwind CSS Frontend

## Database Setup

1. Make sure you have **MySQL** running locally or remotely.
2. Create the database and tables using the provided SQL schema in your SQL client:
   ```sql
   CREATE DATABASE IF NOT EXISTS global_gateway_tourism;
   USE global_gateway_tourism;
   -- Execute the rest of the provided schema
   ```

## Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the `.env.example` file to `.env` and configure your database credentials.
   ```bash
   cp .env.example .env
   ```
4. Start the server (Dev Mode):
   ```bash
   npm run dev
   ```

## Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

## Key Features

- **Authentication:** JWT-based login and registration.
- **Role-based Access:** Admin vs Customer logic.
- **REST APIs:** Full CRUD for Users, Tours, Destinations, Bookings, Payments, and Reviews.
- **UI:** A beautiful Tailwind CSS modern SaaS interface with Dashboard, landing page, and login.
