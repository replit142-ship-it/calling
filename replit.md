# Callflow

Callflow is an English-first SaaS dashboard for building AI receptionist agents. The current MVP shell includes an overview dashboard, agent builder, call history, credit billing, integrations, and settings surfaces.

## Run locally

- `npm run dev` starts the Express/Vite development server on port 5000.
- `npm run build` creates the production frontend bundle.
- `npm run start` serves the production bundle.
- `npm run sync:github -- "Describe the change"` syncs the current source tree to the configured GitHub repository through the GitHub REST API.
- Add `--dry-run` to preview the files without creating a GitHub commit.

## Environment

- `GITHUB_TOKEN` is stored as a Replit Secret and is only checked server-side for connection status.
- The GitHub sync command reads `GITHUB_TOKEN` server-side and never prints it. The token needs repository Contents read/write permission.
- The default sync target is `replit142-ship-it/calling` on branch `main`; `GITHUB_REPO_OWNER`, `GITHUB_REPO_NAME`, and `GITHUB_BRANCH` can override it.
- Real phone calls, voice AI, and payments require provider integrations and their own server-side secrets. No provider credentials are exposed in the frontend.

## User preferences

- Prefer an international, English-first product experience.
- Keep provider integrations behind replaceable server-side adapters.
- Never expose API keys in frontend code.