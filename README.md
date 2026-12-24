# Smart Study Planner

Full-stack MERN study planning application with JWT authentication and MongoDB persistence.

## Features

- User registration and login
- Protected study-session CRUD APIs
- Subject, topic, date, duration, reminder, and status fields
- Responsive React dashboard
- Completed-session progress tracking
- MongoDB Atlas and Render deployment configuration

## Local setup

1. Create `server/.env` from `server/.env.example`.
2. Add the MongoDB Atlas connection string to `MONGO_URI`.
3. Set a strong random value for `JWT_SECRET`.
4. Start the backend:
   `cd server && npm install && npm start`
5. Create `client/.env` from `client/.env.example`.
6. Start the frontend:
   `cd client && npm install && npm run dev`

The frontend runs at `http://localhost:5173` and the API at `http://localhost:5000`.

## MongoDB Atlas

Create a database user, allow the backend host IP (or `0.0.0.0/0` only for development), and copy the standard connection string into `MONGO_URI`.

## API testing

Import `postman/Smart-Study-Planner.postman_collection.json` into Postman. Set `baseUrl` to `http://localhost:5000` or the deployed API URL. Run Register, then Login; Login stores the returned JWT in `token`.

## Render deployment

1. Push the project to GitHub.
2. Create a Render Blueprint from `render.yaml`.
3. Set `MONGO_URI` and `CLIENT_URL` for the API service.
4. Set `VITE_API_URL` for the static client service to the deployed API URL.
5. Redeploy the static client after setting `VITE_API_URL`.
