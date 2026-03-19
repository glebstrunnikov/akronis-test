# Partner Portal – Deal Management Dashboard

The project is a management interface for viewing and exploring deals. It is built around a mock API backend layer and sends simulated requests through TanStack Query to a dynamically updated in-memory dataset. On the UI side, it is a Vue 3 application that uses Pinia for state management and Vue I18n for internationalization. Data is refreshed via polling. Pagination is used to demonstrate handling of larger datasets. Filters are configured on the frontend but are actually applied by the simulated backend. Additional details and the rationale behind the most important architectural decisions are provided in [DECISIONS.md](DECISIONS.md).

---

## Setup

**Requirements:** Node.js `^20.19.0` or `>=22.12.0`

```sh
npm install
npm run dev
```

| Command           | Description                                    |
| ----------------- | ---------------------------------------------- |
| `npm run dev`     | Start Vite dev server with hot reload          |
| `npm run build`   | Type-check, compile, and minify for production |
| `npm run preview` | Preview the production build                   |
| `npm run lint`    | Run oxlint + ESLint with auto-fix              |
| `npm run format`  | Format source files with Prettier              |

Open the app and pick a user from the login screen. Select **Admin** to view all deals, or a partner account to see only their assigned deals.

### AI Summarization (optional)

Create a `.env` file in the project root to enable the AI-powered deal summarization feature:

```
VITE_AI_ENABLED=true
VITE_OPENAI_API_KEY=sk-...
```

If `VITE_AI_ENABLED` is omitted or set to anything other than `true`, the feature is completely absent from the UI with no other effect on the application.

---

## Tech Stack

| Layer                  | Technology                                |
| ---------------------- | ----------------------------------------- |
| Framework              | Vue 3 (Composition API, `<script setup>`) |
| Build tool             | Vite 7                                    |
| State management       | Pinia                                     |
| Server state / caching | TanStack Query v5                         |
| Routing                | Vue Router 5                              |
| Styling                | Tailwind CSS v4                           |
| i18n                   | Vue I18n v11                              |
| Date handling          | date-fns v4                               |
| Utilities              | VueUse                                    |
| Linting                | oxlint + ESLint + Prettier                |
| Mock data generation   | @faker-js/faker                           |

---

## Architecture

### Folder Structure

```
src/
  api/              # Mock backend + frontend API layer
  assets/           # Global styles
  components/       # Shared UI components
  composables/      # Reusable Vue composables
  i18n/             # i18n configuration and locale files
  layouts/          # Page layout wrappers
  mock-data/        # Seed data for the mock backend
  pages/            # Route-level page components
  router/           # Vue Router configuration
  store/            # Pinia store (UI + auth state)
  types/            # TypeScript types
  util/             # Pure utility functions
```

### Mock API

The API layer is split into two files:

- **`deals-backend.ts`** — the in-memory mock backend. It generates a dataset of ~200 deals on startup using `@faker-js/faker`, then mutates it on a timer: adding new deals, deleting old ones, and occasionally injecting deliberate duplicates. It also simulates realistic network conditions including random latency, slow responses (~5% of requests take 10 s), and random server errors (~8% error rate). All filtering, sorting, and pagination are applied here, mimicking a real server-side API. Parameters can be tuned in `deals-backend.config.ts`.

- **`deals-frontend.ts`** — the frontend API layer. It wraps the backend calls in TanStack Query composables (`useDeals`, `useDealById`), applies an 8-second request timeout, handles error state updates in the Pinia store, and runs deduplication on the returned data.

### State Management

Pinia holds only true UI state: the authenticated user and the last request error information. All server state (deal data, loading flags, error statuses) lives in TanStack Query's cache. This separation keeps components clean — they read reactive query results directly without manual loading/error boilerplate.

---

## Real-Time Updates

Polling with a **10-second interval** is used to keep data fresh. The interval is paused when the browser tab is hidden (`refetchIntervalInBackground: false`) to avoid unnecessary requests.

A WebSocket approach was considered but rejected for this scope: it would introduce connection management, reconnection, and state-resynchronization complexity without meaningfully improving the user experience at this data mutation rate. See [DECISIONS.md](DECISIONS.md) for the full rationale.

---

## Caching

TanStack Query handles all caching automatically.

- **What is cached:** every unique combination of filter, search, and pagination parameters is stored as a separate cache entry keyed by `['deals', params]`.
- **Where caching is applied:** at the TanStack Query layer inside `deals-frontend.ts`, transparently to the rest of the app.
- **Cache invalidation:** the 10-second polling interval marks entries as stale and re-fetches them in the background. The manual "Refresh" button invalidates the current query key immediately, forcing a synchronous re-fetch. Stale data remains visible during background re-fetches so there is no flash of empty content.
- **Trade-offs:** each distinct filter combination is cached independently, so navigating back to a previously used filter set is instant. The downside is that cache entries multiply with filter diversity; for this dataset size that is negligible, but it would require a more aggressive eviction strategy at scale.

---

## Pagination

Pagination was chosen over infinite scroll. With real-time updates, an infinite-scroll approach would cause all accumulated cards to re-render on every poll cycle as the dataset shifts — making the UI increasingly unusable on later pages. Pagination isolates each page as a discrete request, so a background update only affects the currently visible page.

---

## Deduplication

Duplicates can be introduced by the mock backend deliberately or arise from pagination overlaps and race conditions between polling and navigation. Deduplication is applied after every API fetch inside `deals-frontend.ts`:

1. All returned deals are iterated and inserted into a `Map<id, Deal>`.
2. When a collision is detected, the entry with the **later `updatedAt` timestamp** is kept.
3. The deduplicated array is returned to TanStack Query for caching and rendering.

This guarantees that the same deal ID never appears twice in the UI, and that the most current version of a deal is always displayed.

---

## Responsive Design

Three breakpoints are supported:

| Breakpoint | Width    | Layout                                                                             |
| ---------- | -------- | ---------------------------------------------------------------------------------- |
| Mobile     | ~360 px  | Single-column card list; filters collapse into a toggleable panel                  |
| Tablet     | ~768 px  | Single-column card list; filter panel remains accessible                           |
| Desktop    | ~1280 px | Single-column card list with increased horizontal padding and max-width constraint |

Deal cards are always displayed in a single vertical column. Responsive adjustments are applied to spacing, padding, and panel visibility using Tailwind CSS utility classes (`sm:`, `md:`, `lg:`). No custom CSS media queries are used.

---

## Internationalization (i18n)

Vue I18n v11 in **Composition API mode** (`legacy: false`) is used. Four locales are bundled:

| Code | Language |
| ---- | -------- |
| `en` | English  |
| `de` | German   |
| `es` | Spanish  |
| `ja` | Japanese |

All user-visible strings are externalized into JSON files under `src/i18n/locales/`. The active locale is resolved in the following priority order:

1. A `locale` cookie (set on first visit or manual switch).
2. The browser's `navigator.language` value, if it matches a supported locale.
3. Fallback: `en`.

The language switcher in the header updates the Vue I18n locale reactively and writes the choice to the cookie so it persists across sessions. The `fallbackLocale` is set to `en`, so any missing translation key gracefully falls back to the English string rather than displaying a raw key.

Non-English translations were produced with AI assistance.

---

## Role-Based Access

Two roles are simulated:

- **Admin** (`role: 'admin'`) — sees all deals in the dataset.
- **Partner** (`role: 'user'`) — sees only deals assigned to their user ID.

The authenticated user's ID is stored in Pinia after login and passed as a parameter to the mock backend on every request. The backend determines access by checking whether the ID matches the known admin user ID: if it does, all deals are returned; otherwise only deals assigned to that user ID are returned. Routes and UI elements that require authentication are guarded by Vue Router navigation guards; unauthenticated users are redirected to `/login`.

> **Note:** as documented in [DECISIONS.md](DECISIONS.md), this is a frontend-only simulation. In a production system, access control must be enforced server-side. The client-side check here is a UX convenience, not a security boundary.

---

## Security

### Top 5 Frontend Security Risks and Mitigations

**1. Cross-Site Scripting (XSS)**

All deal data displayed in the UI is rendered through Vue's template engine, which HTML-escapes interpolated values by default (`{{ value }}`). Raw HTML rendering (`v-html`) is not used anywhere in the codebase. User-supplied search and filter input is never injected into the DOM as markup.

**2. Sensitive Data Leakage**

No sensitive data (user credentials, tokens, role information) is written to `localStorage` or `sessionStorage`, both of which are accessible to any JavaScript running on the page and therefore vulnerable to XSS-based exfiltration. The simulated session is held only in Pinia (in-memory), and the locale preference uses a plain non-sensitive cookie. `console.log` statements are not present in production code paths that would expose user data.

**3. Token / Session Storage Issues**

There is no real token in this simulation. In a production replacement, the session token should be stored in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie issued by the server — making it inaccessible to JavaScript entirely. This is explicitly noted in [DECISIONS.md](DECISIONS.md).

**4. Improper Error Handling**

API errors are caught at the TanStack Query layer. Raw error objects and stack traces are never rendered into the UI. The user sees a localized, user-friendly error message and a retry button. Error type (`server_error` vs `timeout`) is stored in Pinia to allow differentiated messaging without leaking internal details.

**5. Dependency Vulnerabilities**

The project uses a minimal, well-maintained dependency set. Dependency versions are pinned with caret ranges and should be regularly audited with `npm audit`.

**6. API Key Exposure (AI feature)**

In a frontend-only application, any secret that the browser needs to use must be delivered to the browser — which means it can always be found by inspecting the network traffic, the bundle, or runtime memory. There is no client-side mechanism that can prevent this; obfuscation or encoding only adds trivial friction. The only real solution is to never send the key to the client at all: in a production deployment, calls to OpenAI must be proxied through a backend endpoint that holds the key server-side. This is an accepted limitation of this demo. It is documented in [`readmeAI.md`](readmeAI.md) and in `src/api/openai.ts`.

---

## API Error Handling

The frontend handles two failure scenarios:

| Scenario                          | Behavior                                                                   |
| --------------------------------- | -------------------------------------------------------------------------- |
| Server error (simulated HTTP 500) | Error banner shown with retry button; previous cached data remains visible |
| Request timeout (> 8 s)           | Distinct timeout message shown; TanStack Query retries on next poll cycle  |

Errors do not clear the existing deal list. Users can continue reading the last successful response while the background poll attempts recovery.

---

## AI Usage

### Development tooling

AI tools (GitHub Copilot) were used during development for:

- Accelerating boilerplate and repetitive code (component scaffolding, type definitions).
- Generating non-English locale translations (`de.json`, `es.json`, `ja.json`).
- Drafting documentation prose, which was then reviewed and edited.

All architectural decisions, logic implementation, and review were performed by the author. AI-generated code was not accepted without understanding and verification.

### Runtime AI feature — Deal Summarization

The application includes an optional AI-powered feature that generates a concise summary of a deal's description on demand, using the OpenAI Chat Completions API. It is fully documented in [`readmeAI.md`](readmeAI.md), including the problem it solves, why it improves UX, the implementation approach, and its limitations.
