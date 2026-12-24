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
2. In Render, select **New > Blueprint** and connect this GitHub repository.
3. Confirm the API service is named `smart-study-planner-api` and the static client is named `smart-study-planner-client`.
4. Set `MONGO_URI` for the API service to the MongoDB Atlas connection string.
5. Set `JWT_SECRET` to a new strong random value. Rotate the old secret if it has ever been shared.
6. `CLIENT_URL` is configured as `https://smart-study-planner-oawg.onrender.com`.
7. `VITE_API_URL` is configured as `https://smart-study-planner-api-jz7n.onrender.com`.
8. Deploy the Blueprint, wait for MongoDB connection success, and open `/api/health`.
9. In Atlas, add `0.0.0.0/0` temporarily for testing or add Render's outbound IP range if your account supports it.
10. Redeploy the static client with **Clear build cache & deploy** because Vite bakes `VITE_*` values into the bundle.

Example environment values:

- API: `VITE_API_URL=https://smart-study-planner-api-jz7n.onrender.com`
- API CORS: `CLIENT_URL=https://smart-study-planner-oawg.onrender.com`
- Frontend: `VITE_API_URL=https://smart-study-planner-api-jz7n.onrender.com`

Do not include a trailing slash in `VITE_API_URL` or `CLIENT_URL`.

## Postman testing

1. Import `postman/Smart-Study-Planner.postman_collection.json`.
2. Confirm the `baseUrl` variable is `https://smart-study-planner-api-jz7n.onrender.com`.
3. Run **Health**, **Register**, and **Login**.
4. The Login test script automatically saves the returned JWT in the `token` collection variable.
5. Run **Create Session**, **Get Sessions**, **Update Session**, and **Delete Session**.
6. The Create Session test script automatically saves `_id` in `sessionId`.
