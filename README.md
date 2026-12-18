# Support Ticket Management System

## Stack

- Frontend: Next.js, React, Tailwind CSS
- API: Node.js and Express
- Database: MongoDB with Mongoose
- Authentication: JWT bearer tokens

The application stores users, tickets, ticket comments, and activity history in MongoDB. User registration creates a `USER`; only an `AGENT` can view all tickets, change ticket status, assign agents, and access the agent directory.

## Run locally

1. Install MongoDB Community locally and start the MongoDB service.
2. In `backend`, copy `.env.example` to `.env`. Use a unique random `JWT_SECRET` and a valid `MONGODB_URI`.
3. Install and start the API:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

4. In `frontend`, copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_API_URL=http://localhost:5000/api`.
5. Install and start Next.js:

   ```powershell
   cd ..
   npm run dev
   ```

6. Open `http://localhost:3000/register` to create a user. The API health check is `http://localhost:5000/api/health`.
   If port 3000 is already occupied, Next.js will choose another available port; development CORS accepts localhost origins on any port.

Run the frontend production build from the workspace root with `npm run build`. Run `npm run lint` for frontend linting.

## Create an agent account

Public registration intentionally does not allow choosing a role. Register the account normally, then promote it using an authorized database administrator:

```javascript
db.users.updateOne(
  { email: "agent@example.com" },
  { $set: { role: "AGENT" } }
)
```

Sign out and sign back in after changing the role so the client has a fresh user profile and JWT.

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/dashboard/stats`
- `GET /api/notifications` (recent activity on tickets visible to the signed-in user)
- `GET/POST /api/tickets` (search, status/priority/category filters, pagination)
- `GET/PATCH/DELETE /api/tickets/:id`
- `POST /api/tickets/:id/comments`
- `PATCH /api/tickets/:id/assign` (agent only)
- `GET /api/agents` (agent only)

Send authenticated requests with `Authorization: Bearer <token>`. Ticket comments and lifecycle events are stored as ticket activity records.

## Deploy

### Backend and database

Deploy the `backend` directory to a Node.js host such as Render or Railway. Create a MongoDB Atlas database and configure these backend environment variables on the host:

- `NODE_ENV=production`
- `MONGODB_URI` with the Atlas connection string
- `JWT_SECRET` with a newly generated, high-entropy secret (do not reuse the example value)
- `JWT_EXPIRES_IN=1d` (or your chosen duration)
- `CLIENT_URL` with the exact Vercel origin, for example `https://your-project.vercel.app`

Ensure Atlas network access allows the backend host to connect. Do not commit `.env` files.

### Frontend on Vercel

Import the repository into Vercel, select the **Next.js** framework, set the project root directory to `frontend`, and add this environment variable:

- `NEXT_PUBLIC_API_URL=https://your-backend-host/api`

The frontend directory must be committed as normal files in this repository, not only as a Git submodule pointer. Never set the production API URL to `localhost`; Vercel users' browsers cannot reach a backend running on your computer. The API must be publicly reachable over HTTPS and its `CLIENT_URL` must include the deployed Vercel origin. Redeploy after changing environment variables.

The frontend can build without a deployed API, but authentication and ticket data require the public backend and MongoDB Atlas configuration described above.
