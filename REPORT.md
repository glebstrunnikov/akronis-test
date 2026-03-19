# Feature Development Report

## Planned vs Actual Time Spent

| Task                                                 | Estimated Time | Actual Time | Notes |
| ---------------------------------------------------- | -------------- | ----------- | ----- |
| Assess the requirements, write estimations           | 2h             | 3h          |       |
| Boilerplate code, routes, basic components           | 2h             | 2h          |       |
| Basic UI: layout, header, footer, cards, inputs etc  | 4h             | 3h          |       |
| API: mock setup, frontend part                       | 1h             | 5h          |       |
| Role-based access (fake)                             | 1h             | 1h          |       |
| Startup state logic, store, basic display by request | 1h             | 1h          |       |
| Polling, data deduplication, error handling          | 3h             | 3h          |       |
| Pagination/scroll                                    | 1h             | 1h          |       |
| Search                                               | 3h             | 1h          |       |
| Filters                                              | 3h             | 1h          |       |
| Language detection and switcher, i18n texts          | 2h             | 2h          |       |
| Security audit                                       | 2h             | 1h          |       |
| Responsive design insurance                          | 2h             | 3h          |       |
| Documentation                                        | 2h             | 3h          |       |
| AI bonus                                             | ?              | 3h          |       |
| **Total**                                            | **29h**        | **33h**     |       |

## Challenges Encountered

- **Filter + search + pagination interaction:** Coordinating three stateful concerns simultaneously required careful design of the query parameter model to avoid stale results on filter change and ensure page resets were applied consistently.
- **Mock backend data model:** Deciding how to structure, store, and mutate the in-memory dataset — and how to expose a controllable fetch flow that supports configurable latency, error injection, and deliberate duplicates — required upfront design work to keep the backend predictable and easy to tune without touching the frontend.
- **i18n edge cases:** Some UI strings contain dynamic values (counts, amounts, dates) that required careful use of Vue I18n's pluralization and named interpolation features rather than simple key lookups.

## Design Decisions Made

The main decisions, along with their rationale, are documented in detail in [DECISIONS.md](DECISIONS.md). In summary:

- **Mock backend architecture** — a dynamic in-memory mock was preferred over static JSON fixtures to support runtime mutations, error simulation, and realistic server-side filtering.
- **TanStack Query for server state** — separates caching, background refresh, and error lifecycle from UI state, keeping components clean.
- **Polling over WebSockets** — sufficient for the data mutation rate of this assignment; WebSockets would add connection management complexity without meaningful UX gain at this scale.
- **Pagination over infinite scroll** — avoids progressive re-render thrash caused by real-time updates accumulating across a growing list.

## What I Would Improve With One More Day

- **Switch from polling to WebSockets:** The most impactful performance improvement would be replacing the fixed-interval polling with a WebSocket-based push model. This would eliminate unnecessary requests during quiet periods, reduce latency for high-frequency updates, and make the real-time behavior feel genuinely live rather than periodically refreshed.
- **Introduce a real backend:** Replacing the client-side auth simulation with a proper backend would move role-based access control to a server-enforced security boundary, enable real session management with HttpOnly cookies, and provide auditable access logs — turning the current UX convenience into an actual security control.
- **Proxy the OpenAI call through a backend endpoint:** The current AI summarization feature embeds the API key in the client bundle (a consequence of using `VITE_` prefixed env variables). A lightweight backend proxy would hold the key server-side, eliminating the exposure entirely and making the feature safe for production deployment.

## Known Limitations and Technical Debt

- **Client-side auth only:** Role-based access is enforced entirely on the frontend. In a production system this must be moved to the server. The current implementation is an accepted simulation constraint, not a security control.
- **Fixed-interval polling:** The polling approach fires on a regular cadence regardless of backend activity. Under low-mutation conditions this results in avoidable network traffic. A push-based mechanism such as WebSockets would be a more bandwidth-efficient choice as the application scales.
- **No real persistence:** The in-memory mock resets on every page reload. A real backend with a database would be required to support persistent deal state.
- **Machine-translated locales:** Non-English translations (`de`, `es`, `ja`) were generated with AI assistance and have not been reviewed by native speakers.
- **AI API key in client bundle:** When the AI summarization feature is enabled, the OpenAI API key must be delivered to the browser to be used — which means it can always be found by inspecting network traffic or runtime memory. This is a fundamental constraint of any no-backend setup. It must be resolved via a backend proxy before any production deployment.
