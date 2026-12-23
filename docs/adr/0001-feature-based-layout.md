# Feature-based source layout

Code is grouped by feature under `src/features/<feature>/` (router, schema, tests side by side), not by technical layer (`routes/`, `models/`, `services/`). We chose this so that a change to one capability of the inventory API, such as products or employees, stays inside one folder. Only cross-feature infrastructure lives outside it: `src/db/`, `src/http/`, `src/test/`, `src/config.ts` and `src/app.ts`.

## Consequences

- Each feature that owns tables defines them in its own `<feature>.schema.ts`, and `src/db/schema.ts` re-exports it so that the Drizzle client and drizzle-kit see every table.
- Tests sit next to the code they cover, as `*.test.ts`; shared test helpers live in `src/test/`.
