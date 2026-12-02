# SkillForge

### Play Smart. Think Fast. Dominate.

SkillForge is a competitive gaming quiz platform. Players challenge eight knowledge arenas, earn XP, unlock achievements, improve their player level, and compete on global, weekly, and monthly leaderboards.

## Features

- Responsive dark gaming interface with animated neon details and reduced-motion support.
- Registration/login with bcrypt password hashing and JWTs in HTTP-only cookies.
- Eight categories, three difficulty tiers, 10-question rounds, previous/next navigation, question map, and 15-minute server-expiring attempts.
- Answer keys and explanations are excluded from quiz delivery; scoring and XP are calculated on the server.
- MongoDB-backed quiz history, player progression, achievements, leaderboard, profile, and dashboard analytics.
- Seed catalogue: 24 category/difficulty quizzes with 10 questions each (240 unique prompts).
- Zod request validation, Helmet, CORS allow-list, and API/auth rate limiting.

## Technology

**Frontend:** React 18, Vite, TypeScript, Tailwind CSS, React Router, Axios, Framer Motion, Lucide, Recharts, React Hot Toast.  
**Backend:** Node.js, Express, TypeScript, MongoDB Atlas/Mongoose, JWT, bcrypt, Zod, Helmet, Express Rate Limit, Cookie Parser.

## Project architecture

- `frontend/src/pages`, `components`, `context`, `services`, `types`, `utils` — player UI, auth state, and API integration.
- `backend/src/config`, `models`, `middleware`, `validators`, `utils`, `seed`, `server.ts` — persistence, API, validation, progression, and repeat-safe data setup.
- Root npm workspaces coordinate frontend and backend scripts.

## Requirements and installation

1. Install Node.js 20 or newer and npm.
2. Create a MongoDB Atlas cluster (or use a compatible local MongoDB instance). Allow the development machine in Atlas Network Access and create a database user with database read/write access.
3. Copy `.env.example` to `.env` in the project root.
4. Set `MONGODB_URI` to the connection string for the `skillforge_db` database, and set `JWT_SECRET` to a unique random value of at least 32 characters. Never commit `.env`.
5. From the project root, run `npm install`.
6. Run `npm run seed` to validate and upsert the initial 240-question catalogue. The seed command requires a reachable MongoDB instance.
7. Run `npm run dev`. The Vite app is served on `http://localhost:5173`; the API listens on `http://localhost:5000`.

### Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | Backend port (default `5000`) |
| `NODE_ENV` | Set to `production` for secure production cookies |
| `MONGODB_URI` | MongoDB Atlas/local connection; database name is `skillforge_db` |
| `JWT_SECRET` | Random signing secret (minimum 32 characters) |
| `FRONTEND_URL` | Exact allowed frontend origin for credentialed CORS |
| `VITE_API_URL` | Frontend API base URL, normally `http://localhost:5000/api` |

## Useful commands

- `npm run dev` — run both development servers.
- `npm run build` — build backend TypeScript and the frontend production bundle.
- `npm run seed` — validate and upsert 24 quizzes / 240 unique prompts.
- `npm run lint` — run strict TypeScript checks in both workspaces.
- `npm test` — execute backend and frontend automated tests.

## Security and scoring notes

Question retrieval serializes only question ID, prompt, options, category, and difficulty. Correct answer indices and explanations are schema-hidden and explicitly selected only by the submission handler. Attempts belong to their authenticated player, expire after 15 minutes, and transition once from active to submitted. Results are only available to their owner. Frontend values are never used as score or XP authority. In production, serve both origins over HTTPS, configure Atlas network access narrowly, and set `FRONTEND_URL` to the deployed origin.

## Testing and production build

The automated checks cover health/protected API smoke behavior, XP/level boundaries, achievements, seed dimensions and uniqueness, and the frontend category catalogue. Run `npm test`, `npm run lint`, and `npm run build` before deployment. Database integration paths (signup, quiz persistence and seed) need an available MongoDB service and are not represented as passing by the isolated unit/smoke tests.

## Deployment

### Deploy the frontend and API together on Vercel

This repository includes a Vercel catch-all API function at `api/[...path].ts` and `vercel.json`. In the Vercel project settings:

1. Set **Root Directory** to the repository root (`.`), not `frontend`.
2. Set **Build and Output Settings** to use the checked-in `vercel.json` (`npm run build`, output directory `dist`). The frontend build emits to the repository-level `dist/` folder to match the existing Vercel output setting.
3. Configure these Vercel environment variables for Production (and Preview if used):
	- `MONGODB_URI`: the Atlas URI for `skillforge_db`.
	- `JWT_SECRET`: a fresh random secret with at least 32 characters.
	- `FRONTEND_URL`: the production origin, for example `https://skillforge-five-black.vercel.app` (comma-separated origins are supported). A trailing slash and legacy `http` scheme are normalized for this Vercel host.
	- `VITE_API_URL`: `/api` to use the same-origin Vercel function, or `https://<your-render-service>.onrender.com/api` to use a separately hosted Express API. The client adds `/api` if an external service origin is provided without it.
	- `NODE_ENV`: `production`.
4. Redeploy after saving the project settings and environment variables.

The Vercel API function reuses its MongoDB connection between warm requests and the Express server does not open a separate listener in serverless mode. Check `/api/health` on the deployed origin; it should return JSON with `database: "connected"`. MongoDB Atlas Network Access must allow connections from the Vercel runtime (for a quick deployment test, Atlas can allow `0.0.0.0/0`; for stronger isolation, use your provider's supported static-egress setup). Production session cookies use `SameSite=None; Secure` to support a frontend and API on separate Vercel/Render sites.

### Other deployment hosts

Set production secrets in the hosting provider, use an Atlas production database and HTTPS, run `npm run build`, serve the frontend bundle from the repository-level `dist/` directory through a static host/CDN, and run the compiled backend with `npm --workspace backend run start`. Configure the static host to fall back to `index.html` for React Router paths. Set `FRONTEND_URL` to the exact deployed frontend origin and `VITE_API_URL` to the public API origin before building the frontend.

## Screenshots

Add screenshots after launching against a configured database.
