# Agent Onboarding

This repository ships with extensive API documentation under the `docs/` directory.
Before working on the application UI, make sure you understand the API surface that
the UI needs to expose.

## How to self-orient
- Start with `docs/introduction.md` for the platform overview.
- Read `docs/authentication.md` and `docs/quickstart.md` to confirm access requirements and baseline flows.
- Dive into the endpoint guides in `docs/api-*.md`, where each file name matches the action it documents (for example, `docs/api-get-all-presets.md`).
- Explore end-to-end request and response walkthroughs in `docs/examples/`, which mirror the endpoint file names (for example, `docs/examples/example-get-all-presets.md`).
- Keep notes on required parameters, error handling, authentication, and any rate limits the UI must respect.
- When adding or updating UI features, cross-check that every API interaction traces back to the documented behavior.

## Working guidelines
- Treat the Markdown docs as the source of truth—ask the user only when documentation is unclear or incomplete.
- Surface undocumented gaps or inconsistencies you discover while implementing features.
- Align component naming, user-facing labels, and validation messages with terminology used in the docs.
- Add follow-up documentation updates whenever UI changes require API documentation adjustments.
- Maintain `project-manager/tasks.md` as the central project log: record pending, upcoming, and completed tasks; update the status on every change; and note the next steps in your development workflow.
- When creating or updating plans (tasks, milestones, or strategy documents), format them as checkbox lists so progress is trackable at a glance.
- Read `project-manager/general-objectives.md` before planning work to keep feature decisions aligned with the product goals.
- Follow the conventions in `project-manager/styling-guide.md` so Tailwind and Lucide usage stays consistent across the UI.
- Use nvm with the `.nvmrc` in this repo and call the helper scripts under `scripts/` (`scripts/install.sh`, `scripts/build.sh`, `scripts/run.sh`) instead of direct npm commands so every workflow runs under Node.js 22.
