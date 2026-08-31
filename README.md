# Creator Roster Dashboard

**Frontend Project:** An agency CRM talent/influencer dashboard for managing, filtering, and tracking creator profiles and performance metrics.

## Folder Structure

The project has been restructured for clean isolation between the frontend codebase and the mock backend server:
```text
creator-directory/
├── frontend/               # React + Vite application
│   ├── src/                # Components, hooks, utilities, and styling
│   ├── public/             # Client assets
│   ├── index.html          # Main entry HTML template
│   ├── vite.config.js      # Vite config (proxies /api → http://localhost:4001, strips /api prefix)
│   ├── tailwind.config.js  # TailwindCSS theme and content configuration
│   └── postcss.config.js   # PostCSS plugins (Tailwind, Autoprefixer)
├── mock-server.js          # Mock Express API server (port 4001)
├── seed.json               # Seed database containing creator profiles
├── vercel.json             # Vercel deployment configuration
├── package.json            # Root scripts to orchestrate the dev servers
└── README.md               # Documentation
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [npm](https://www.npmjs.com/) (v9+)
- [React](https://react.dev/) (v19)
- [TanStack Query]

### Installation

To install all dependencies for both the root (mock server) and the frontend application in one step:

```bash
# In the root folder:
npm install && npm install --prefix frontend
```

*Note: On Windows systems with restricted execution policies, if running `npm` directly throws security policy errors in PowerShell, run using `npm.cmd`:*
```powershell
npm.cmd install && npm.cmd install --prefix frontend
```

### Running the App

To spin up both the mock API server and the Vite dev server concurrently:

```bash
npm run dev
# or
npm.cmd run dev
```

- **Mock API Server**: Running on [http://localhost:4001](http://localhost:4001)
- **Frontend Dashboard**: Accessible on [http://localhost:5173](http://localhost:5173)

> **Note:** The Vite dev server proxies all `/api/*` requests to `http://localhost:4001` and **strips the `/api` prefix** before forwarding. For example, a frontend request to `/api/creators` hits the mock server at `/creators`.

### Running Tests

The frontend includes unit tests powered by [Vitest](https://vitest.dev/) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/):

```bash
# Run tests once
npm test --prefix frontend

# Run tests in watch mode
npm run test:watch --prefix frontend
```

### Building for Production

To verify or compile a production bundle of the React app:

```bash
npm run build
# or
npm.cmd run build
```

### Deploying to Vercel

The project includes a [`vercel.json`](vercel.json) that configures Vercel to:
- Install dependencies from the `frontend/` directory
- Build the Vite app via `npm run build --prefix frontend`
- Serve the output from `frontend/dist`

> **Note:** The Vercel deployment only covers the static frontend. The mock Express server is for local development only — a real production API would need to be hosted separately.

---

## Architecture Notes

### 1. Styling with TailwindCSS
The frontend uses [TailwindCSS v3](https://tailwindcss.com/) for utility-first styling, configured via `tailwind.config.js` and processed through PostCSS with Autoprefixer. Custom design tokens (colors, spacing, etc.) are extended in the Tailwind config to match the dashboard's visual identity.

### 2. Choice of Mock API
I chose **Option A (Express mock server)** for the API layer:
- It runs as a true independent service, mimicking real-world network requests over a Vite proxy.
- Handles backend pagination, string/numeric sorting, tag filtering, and dynamic statistic calculations cleanly.
- Implements a short artificial delay (400ms) to make loading/skeleton states visible.

### 3. Query-Key Strategy
I use TanStack Query (React Query) to manage state synchronization:
```javascript
queryKey: ['creators', filters]
```
The active `filters` (composed of page, limit, niche, minFollowers, maxFollowers, search, sortBy, and order) are part of the cache key. When any filter or search query is updated in the URL:
- React Query detects a change in the query key.
- It automatically handles fetching the matching subset from the backend.
- Page transitions keep displaying previous page records smoothly during the request using `placeholderData: (previousData) => previousData`.

### 4. Cache Invalidation & Mutations
- **Optimistic Updates**: For `create`, `update`, and `delete` operations, I immediately update the local query cache for the active filters to provide a snappier interface:
  - Adding a creator prepends a temporary row and increases the count/aggregate stats.
  - Editing a creator updates the attributes and recalculates reach/engagement stats.
  - Deleting a creator filters out the row and decrements stats.
- **Error Rollback**: If a server mutation fails, the cache rolls back to the previous snapshot stored in the mutation's context.
- **Server Sync**: In all cases, `onSettled` calls `queryClient.invalidateQueries({ queryKey: ['creators'] })` to ensure the client is synced with the latest database records.

### 5. URL Parameter Synchronization
Filters, search terms, and sort orders are persisted directly in the browser URL query string.
- Sharing the dashboard link preserves the current active filters, search criteria, and pagination.
- Changing a filter (like Niche or Search) resets the active page parameter to `1` automatically, preventing empty views.

---

## Ambiguities & Assumptions
- **Followers & Engagement Rate representation**: The spec states `engagementRate` is a percentage (0-100) and `followerCount` is a number. I format follower counts dynamically in the table (e.g. `45.2K` or `1.2M`) and calculate total follower reach and average engagement rate dynamically on the server based on the filtered results.
- **Input Validation**: Required fields (Name, Niche, Email) are validated client-side in the side panel before sending requests. If a required field is empty or email format is invalid, submission is blocked and clean inline warnings are shown.

---

## Future Roadmap (With More Time)
- **Advanced Field Validations**: Add server-side validation messages and hook them to the frontend forms.
- **Bulk Selection & Actions**: Allow deleting multiple creators simultaneously or exporting selected subsets to CSV.
- **Performance Optimizations**: Implement infinite scrolling/virtualized rows for super large creator pools if client-side rendering becomes bottlenecked.
- Extending to full stack application

