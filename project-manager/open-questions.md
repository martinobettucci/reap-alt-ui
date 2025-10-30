# Open API Questions & Follow-ups

_Last updated: 2025-10-30_

## Presets Metadata
- **Preview Data**: `get-all-presets` response only returns `id`, `name`, and `source`. Confirm whether additional styling metadata (font, colors, animation previews) exists via another endpoint before investing in richer previews.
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

---
Document owner: Engineering. Raise with API/Platform team during next sync or via shared Slack channel.
