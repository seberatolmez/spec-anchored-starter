# Frontend Standards (`ts-nextjs`)

## Boundaries & Conventions

- Keep Server Components and Client Components (`"use client"`) cleanly separated; push client boundaries down to interactive leaves.
- Validate all external inputs, form payloads, and route parameters at the boundary using explicit schemas (e.g., Zod).
- Never leak server-only environment variables or secrets into `NEXT_PUBLIC_*` or client props.

## Verification Checklist

- `pnpm typecheck` passes with zero TypeScript errors.
- `pnpm lint` passes with zero warnings/errors on touched files.
- `pnpm test` covers domain logic and critical API route handlers.
- `pnpm build` succeeds cleanly before archiving Tier 1/2 UI changes.
- For visual/interactive UI flows, verify in a real browser (console errors, network requests, mobile + desktop viewports).
