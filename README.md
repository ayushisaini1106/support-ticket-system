# Support Ticket Management System

## Stack

- Frontend: Next.js, React, Tailwind CSS
- API: Node.js and Express
- Database: MongoDB with Mongoose
- Authentication: JWT bearer tokens

The application stores users, tickets, ticket comments, and activity history in MongoDB. Public user registration always creates a `USER`. `AGENT` accounts are provisioned through a private backend secret; agents can view and assign tickets, update ticket status, and access the agent directory.

## Run locally

1. Install MongoDB Community locally and start the MongoDB service.
2. In `backend`, copy `.env.example` to `.env`. Set a unique random `JWT_SECRET`, valid `MONGODB_URI`, and a separate `AGENT_CREATION_SECRET` of at least 32 characters.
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

Public registration intentionally does not allow choosing a role. Configure `AGENT_CREATION_SECRET` on the backend, then use `POST /api/auth/agents` with the same value in the `x-agent-creation-secret` header. Keep the secret out of the frontend and source control. To promote an existing account, send its email only; to create an account, send name, email, and password. Passwords are hashed by the existing `User` model.

Example PowerShell request to promote an existing USER account:

```powershell
$env:AGENT_CREATION_SECRET = Read-Host "Agent creation secret"
$body = @{ email = "existing-user@example.com" } | ConvertTo-Json

Invoke-RestMethod `
  -Method Post `
  -Uri "http://localhost:5000/api/auth/agents" `
  -Headers @{ "x-agent-creation-secret" = $env:AGENT_CREATION_SECRET } `
  -ContentType "application/json" `
  -Body $body
```

Sign out and sign back in after promotion so the client receives the `AGENT` role. New agents use the regular login form.

## API overview

- `POST /api/auth/register` (USER only), `POST /api/auth/agents` (private provisioning secret), `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/dashboard/stats` (agent stats use assigned tickets and count open unassigned tickets as pending)
- `GET /api/notifications` (recent activity on tickets visible to the signed-in user)
- `GET/POST /api/tickets` (search, status/priority/category filters, pagination; agents may filter with `scope=all`, `scope=assigned`, or `scope=unassigned`)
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
- `AGENT_CREATION_SECRET` with a separate high-entropy secret of at least 32 characters
- `CLIENT_URL` with the exact Vercel origin, for example `https://your-project.vercel.app`

Ensure Atlas network access allows the backend host to connect. Do not commit `.env` files.

### Frontend on Vercel

Import the repository into Vercel, select the **Next.js** framework, set the project root directory to `frontend`, and add this environment variable:

- `NEXT_PUBLIC_API_URL=https://your-backend-host/api`

The frontend directory must be committed as normal files in this repository, not only as a Git submodule pointer. Never set the production API URL to `localhost`; Vercel users' browsers cannot reach a backend running on your computer. The API must be publicly reachable over HTTPS and its `CLIENT_URL` must include the deployed Vercel origin. Redeploy after changing environment variables.

The frontend can build without a deployed API, but authentication and ticket data require the public backend and MongoDB Atlas configuration described above.
