# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep route-specific React components under `src/components`; use `src/api/client.ts` for every API URL and fetch; display loading, empty, success, and accessible error states for each capability.
- Logic tier decision: Keep Express route handlers thin and put validation and aggregation behavior in explicit functions in `src/services/octofitService.ts`; return deliberate 4xx responses for invalid input instead of passing casts or unhandled errors to middleware.
- Data tier decision: Define required fields and references in Mongoose schemas under `src/models`; keep stable demo fixtures in `src/scripts/seed.ts` using upserts and reconcile demo membership without deleting unrelated records.
- Activity tracking approach: Validate `userId` and `teamId` as ObjectIds before lookup, confirm both referenced records exist, reject malformed or missing input with 400/404, and create an activity with computed positive points and the current date.
- Team management approach: Require `name` and `mascot` in the team model and service, default `members` to an empty array, accept existing user IDs, and preserve submitted name and mascot in create/list responses.
- Leaderboard approach: Aggregate `points` from activities by team, sort descending, include teams with a usable name, and assign a 1-based rank in the returned leaderboard.
- Workout suggestions approach: Find the seeded user by email, use recent activity types and/or the user's fitness goal to choose matching workouts, return a reason tied to that evidence, and return a deliberate 404 for an unknown email.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Covers Mongoose required fields and relationships plus stable, idempotent seed data.
  - Current baseline: 4 failures cover missing User, Team, Activity, and Workout validation; the seed/idempotency test passes.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Covers activity/team create and list behavior, deliberate invalid-input responses, leaderboard aggregation, and workout matching.
  - Current baseline: 4 failures cover the placeholder activity/team service errors (`501`), empty leaderboard, and placeholder workout suggestions.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Covers route rendering plus loading, empty, success, and accessible API-error states for all four capabilities.
  - Current baseline: all 15 tests fail because capability cards remain at the “Implementation pending” placeholder.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Run after the data and API contracts pass; a clean result confirms Express/Mongoose/TypeScript code is type-safe.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Run after the presentation contract passes; a clean result confirms React/TypeScript and Vite production builds.

Implementation order:

1. Complete Mongoose schemas and run the data-tier test.
2. Complete the seed script and confirm it remains idempotent without removing unrelated data.
3. Implement team and activity services, then API routes; rerun the API test after each capability.
4. Implement leaderboard and workout suggestion services and rerun the API test.
5. Implement frontend loading, empty, success, and error states and rerun the frontend test.
6. Run both build commands and resolve only errors introduced by the implementation.
