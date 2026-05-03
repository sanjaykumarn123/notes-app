# Notes App

A simple notes app with login and signup, built using Node.js, Express, and PostgreSQL.

## What it does

- Sign up and log in
- Create, view, edit, and delete your notes
- Each user sees only their own notes

## Tech Used

- Node.js + Express (backend)
- PostgreSQL (database)
- HTML, CSS, JavaScript (frontend)
- JWT for authentication
- bcryptjs for password hashing

## How to run locally

1. Install dependencies
npm install

2. Create a `.env` file and add:
DATABASE_URL=your_postgres_connection_string
JWT_SECRET=any_random_string

3. Start the server
npm run dev

4. Open `http://localhost:5000` in your browser

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/signup | Register |
| POST | /api/auth/login | Login |
| GET | /api/notes | Get all notes |
| POST | /api/notes | Create a note |
| PUT | /api/notes/:id | Update a note |
| DELETE | /api/notes/:id | Delete a note |