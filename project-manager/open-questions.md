# Open API Questions & Follow-ups

_Last updated: 2025-10-31_

## Presets Metadata
- **Preview Data**: `get-all-presets` response only returns `id`, `name`, and `source`. Confirm whether additional styling metadata (e.g., `primaryColor`, `accentColor`, `fontFamily`, `subtitleCase`, `animationPreset`, preview thumbnail URL) exists via another endpoint before investing in richer previews.
- **Search Parameters**: Document whether server-side filtering supports `search` query; current implementation assumes it does. Validate or adjust to client-side filtering only.

## Project Status History
- **Timeline Endpoint**: Need endpoint or response field exposing historical status events (created, processing milestones, completion). Current UI shows placeholder timeline derived from timestamps.
- **Failure Details**: Determine if `get-project-details` or `get-project-status` includes diagnostic messages for `failed` states to surface in detail view.

## Rate Limit Considerations
- **Header Consistency**: Verify that all endpoints return `X-RateLimit-*` headers. If inconsistent, adjust header parsing to handle missing values gracefully.
- **Retry Guidance**: Confirm recommended backoff strategy post-429 so polling utilities match API expectations.

## Upload Lifecycle
- **Verification Timing**: Clarify when `status` transitions from `upload` to `verified`, and whether a webhook or polling interval is recommended for uploads.

## Authentication Validation
- **Lightweight Ping**: Identify preferred endpoint for validating API keys (currently considering `get-all-presets?pageSize=1`). Ensure it is low-cost and permitted during onboarding.

## Documentation & Example Gaps
- [x] **`enableEmojis` naming** — Platform confirmed the canonical field is `enableEmojis`; `enableEmojies` remains as a legacy alias. UI now reads/writes both keys until the docs are updated.
- [x] **`clipDurations` schema** — Responses standardise on array tuples (e.g., `[60, 90]`). We’ll keep accepting `{min,max}` objects for safety, but presentation uses the tuple format.
- [x] **Project asset URLs** — Only the `urls.*` map is guaranteed going forward; top-level `sourceVideo`/`videoFile` stay deprecated. UI now treats `urls` as source of truth and falls back gracefully.
- [x] **`source` value casing** — API returns title-cased values (`Upload`, `Youtube`, etc.) today and will add lower-case aliases later. UI surfaces the provided label for now and will adopt the alias once it ships.
- [x] **Status detail blocks** — Extra objects on `get-project-status` were aspirational; no additional fields planned this quarter. Timeline UI sticks to the primary status only.
- [x] **Uploads status aggregates** — Totals won’t ship; clients should derive counts. Uploads table continues to compute badges locally.
- [x] **Clip captions URL** — `clipWithCaptionsUrl` is optional and only present when captions render. UI treats it as an add-on download rather than mandatory field.
- [x] **Preset error keys** — Error payload keys (`401`, `429`, `500`) move to docs’ error section; success responses never include them. Toast messaging now keys off HTTP status instead.
- [x] **Example query params** — Example snippets will be corrected to require `projectId`. UI already enforces the proper parameter signature.

## Questions response from the architect
- `docs/exemples/exemple*.md` contains real live data from the API so you must assume in case of discrepancy that doc is wrong but exemple is right.
- omitted placeholders means that they could be responded if the object is in that state. The exemple have just failed to collect real live data for these cases.
- you must considers Query Parameters as input to the API get, instead of thinking that some params are missing.

---
Document owner: Engineering. Raise with API/Platform team during next sync or via shared Slack channel.
