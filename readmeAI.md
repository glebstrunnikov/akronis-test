# AI Feature – Deal Summarization

## What problem it solves

Deal descriptions in the portal might be dense, long-form business texts — multi-paragraph contract summaries, procurement narratives, and compliance details. Reading through them to get a quick sense of a deal requires significant time and attention. This is especially true for admin users scanning many deals in succession.

The **Summarize with AI** feature condenses any deal's full description into 2–3 concise sentences on demand, letting the user understand the key points of a deal in seconds without reading the entire text.

---

## Why it improves UX

- **On-demand, not intrusive** — the summary is only generated when the user explicitly requests it. Deals without it are unaffected; the page layout and existing information are unchanged.
- **Zero wait on page load** — there is no AI call on initial render. The deal details page loads exactly as fast as before.
- **Progressive disclosure** — the summary appears above the full description once ready, so the user can read the short version and choose whether to read the full text.
- **Graceful degradation** — if the feature is disabled (no `VITE_AI_ENABLED=true`), no button is shown and the page is completely unaffected. If the key is missing or the API call fails, a dismissible warning banner is shown and the deal details remain fully readable.
- **Localized** — all UI strings for the feature (button label, loading state, disclaimer, error messages) are translated into all four supported locales (English, German, Spanish, Japanese).

---

## Implementation approach

**AI-based** using the OpenAI Chat Completions API (`gpt-4o-mini`).

A rule-based approach (keyword extraction, sentence scoring) was considered but rejected: the deal descriptions are long, formally written, and highly variable in structure, making statistical summarization fragile and unreliable. An LLM handles this class of text generation well out of the box.

### Key implementation details

| Aspect                  | Detail                                                                                                                                                                                                                  |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Model                   | `gpt-4o-mini` — cost-efficient, fast, sufficient quality for short summaries                                                                                                                                            |
| Trigger                 | User-initiated via a "Summarize with AI" button on the Deal Details page                                                                                                                                                |
| HTTP client             | Native `fetch` via `src/api/openai.ts` — no additional SDK dependencies                                                                                                                                                 |
| Async lifecycle         | Wrapped in TanStack Query's `useQuery` with `enabled: false` and `staleTime: Infinity` — triggered manually on button click via `refetch()`, result cached for the lifetime of the session keyed by description content |
| Feature flag            | `VITE_AI_ENABLED=true` in `.env` — the entire feature is absent from the UI when this is not set                                                                                                                        |
| On/off guard            | `AI_READY` is exported from `openai.ts` and checked before rendering the button, so it is never shown if the key is missing                                                                                             |
| Error surfacing         | Failures set `store.aiError = true` in Pinia; the header banner picks this up and auto-dismisses after 5 seconds (or can be closed manually)                                                                            |
| Content Security Policy | `https://api.openai.com` is explicitly allowlisted in the `connect-src` directive in `index.html`                                                                                                                       |

### Data flow

```
User clicks "Summarize with AI"
  → useQuery.refetch()
    → summarizeDeal() in src/api/openai.ts
      → POST https://api.openai.com/v1/chat/completions
        → response.choices[0].message.content
          → cached by TanStack Query (key: description content)
            → rendered in summary box above description
```

### Environment setup

```
# .env
VITE_AI_ENABLED=true
VITE_OPENAI_API_KEY=sk-...
```

Both variables must be present for the button to appear. If `VITE_AI_ENABLED` is `true` but the key is missing, a dismissible yellow warning banner is shown in the header and the button is hidden.

---

## Limitations

**API key exposure.** The most significant limitation. Because this is a frontend-only application, `VITE_OPENAI_API_KEY` is embedded in the compiled JavaScript bundle and is visible to anyone who inspects it. In a production system, the call to OpenAI must be proxied through a backend endpoint that holds the key server-side. The comment in `src/api/openai.ts` documents this explicitly. This implementation is appropriate for a demo or internal tool with trusted users only.

**No caching of summaries** is no longer a limitation — summaries are cached by TanStack Query keyed on the description content. Navigating away and returning restores the cached result instantly, and a changed description is automatically a cache miss, triggering a fresh request.

**Context window is the full description.** No chunking or truncation is applied before sending. For the current mock descriptions this is well within `gpt-4o-mini`'s context limits, but very long real-world descriptions could approach token limits and should be truncated or chunked in a production implementation.

**No streaming.** The response is awaited in full before rendering. For a summary of 2–3 sentences this is imperceptible, but a streaming implementation would feel more responsive for longer outputs.
