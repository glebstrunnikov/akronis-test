# Architecture choice

1. API and filtering

When defining the API architecture, I started from the fact that building a real full-fledged backend was outside the scope of this assignment. Because of that, I needed to introduce a mock backend layer that could imitate server behavior closely enough for the frontend to be implemented and evaluated in a realistic way. Using static JSON fixtures was rejected as they don't support runtime mutations or error simulation, so I decided to use a dynamic in-memory backend mock.

I have divided the API-related code into 2 parts. First, `deals-backend.ts`, is a mock API layer that generates a dataset of deals, randomly mutates it over time, deletes existing items, adds new ones, and returns data in response to frontend requests; there's also a `deals-backend.config.ts` file to tweak the generation parameters and observe how the app handles unexpected events like timeouts or server errors. Second, `deals-frontend.ts` mimics the frontend API layer of a real-life project as closely as possible: it accepts filter and page params from the UI components, runs the API requests, and deduplicates entries based on their `updatedAt` property.

The filtering logic has been intentionally moved to the "backend" to show the separation of concerns: there's no need for large chunks of data to be passed around, it would damage both the bandwidth and the frontend performance in case of too large data arrays.

2. Auth simulation

Since this project does not include a real backend, there is no real HTTP request/response cycle and therefore no actual server-side validation of request headers or server-issued HttpOnly cookies. So auth was implemented as a simulated access model at the application layer: the frontend passes user context to the mock API module through function arguments, and the module returns data accordingly.

In this setup, the only state that can realistically be checked is the client-side state managed by the application itself. The project also intentionally does not persist simulated authentication data in localStorage, because values stored there remain accessible to JavaScript and may be exposed in the event of an XSS vulnerability; in production, this concern would normally be handled by a backend through server-issued HttpOnly cookies or another secure session mechanism.

3. Polling

Polling was chosen over a WebSocket-based approach mostly due to being a reliable and simple solution, which was explicitly permitted by the requirements and seemed more appropriate for the scale of the assignment. Although WebSockets can provide lower-latency updates, they also introduce additional complexity around connection management, reconnection, missed events, and state resynchronization. Polling was sufficient to keep the UI reasonably fresh and leave more time for refining the rest of the features and verifying the application for bugs and edge cases.

4. Pagination

Pagination over infinite scroll seemed a better solution given the real-time update requirement. When a user scrolls down for a sufficient amount of pages, each refetch with changed data (e.g. new deal appearing) would make all the accumulated cards rerender, which effectively kills performance and makes working with later deals practically impossible.

5. AI feature: deal summarization

For the deal summarization feature, an LLM-based approach (OpenAI `gpt-4o-mini`) was chosen. The deal descriptions are long, formally written, and highly variable in structure — an LLM handles this class of text generation reliably out of the box, and `gpt-4o-mini` is the most cost-efficient actively maintained OpenAI model that is sufficient for short-form summaries.

# State management choice

TanStack Query was chosen to manage all server state — fetching, caching, background refresh, and error/loading states — while Pinia owns UI state: the current user session, active locale, and application-level flags. TanStack Query handles the full data lifecycle automatically: responses are cached by query identity, stale data is refreshed in the background without blocking the UI, and manual refresh simply invalidates the cache to force an immediate re-fetch. This separation means components never manage fetch lifecycles directly. Vue I18n was the natural choice for internationalization as the officially supported Vue ecosystem library with full Composition API support.

# Scalability approach

The two most impactful changes for scaling this application would be switching from polling to WebSockets to eliminate unnecessary requests and enable true push-based updates, and introducing a real backend to replace the client-side auth simulation with server-enforced access control, proper session management, and auditable security boundaries.

# Bottlenecks and risks

Polling fires on a fixed interval regardless of whether data has changed, wasting bandwidth under low-activity conditions. Role-based access control is enforced entirely on the client side and is therefore trivially bypassable; this is an accepted limitation of a frontend-only simulation that a real backend would resolve. The OpenAI API key is embedded in the client bundle when the AI feature is enabled (Vite inlines all `VITE_` env variables at build time); in a production system this must be resolved by proxying the request through a backend endpoint.
