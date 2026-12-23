# 02: Authentication by default

**What to build:** Every endpoint except `GET /health` and `POST /auth/login` requires a valid Session. A signed-in Employee can ask the API who they are. A request without a valid Session, including one to an unknown path, gets `401`, and a broken or expired cookie is cleared. See `.scratch/employee-auth/spec.md` (user stories 24–28, 33–36) and ADR 0002.

**Blocked by:** 01 (Employee CLI and sign-in)

**Status:** ready-for-agent

## Acceptance criteria

- [ ] The app mounts the health router and the sign-in route, then the authentication middleware, then every other router, then the not-found and error handlers.
- [ ] `GET /health` and `POST /auth/login` work without a Session.
- [ ] A request with no `session` cookie to any other path, known or unknown, gets `401 { error: 'Unauthorized' }` and no cookie change.
- [ ] A cookie whose token matches no Session gets `401 { error: 'Unauthorized' }` and a response that clears the cookie.
- [ ] A cookie of an expired Session (`now >= expiresAt`) gets `401 { error: 'Unauthorized' }`, clears the cookie, and deletes that Session row.
- [ ] A Session is never extended: requests do not change `expiresAt` or the cookie.
- [ ] With a valid Session, later handlers can read the current Employee and Session.
- [ ] `GET /auth/me` with a valid Session gets `200 { employee: { id, username } }`.
- [ ] With a valid Session, an unknown path gets `404 { error: 'Not Found' }`.
- [ ] Clearing the cookie uses the same name, path and attributes as setting it.

## Tests

- [ ] HTTP seam (test app helper + Supertest), with Employees created through the CLI command function:
  - [ ] `/health` and sign-in stay public.
  - [ ] `/auth/me` and an unknown path without a cookie get `401`.
  - [ ] `/auth/me` after sign-in gets `200` with the Employee.
  - [ ] A forged cookie gets `401` and a clearing `Set-Cookie`.
  - [ ] With a controllable `now`: just before seven days the Session works; at exactly seven days and after, it gets `401` and a clearing `Set-Cookie`.
  - [ ] Session replacement from ticket 01: after a second sign-in on the same cookie, the first token gets `401` on `/auth/me`, while a Session from a separate sign-in still works.
  - [ ] A failed sign-in keeps the current Session working.
- [ ] All five project checks pass.

## Manual HTTP check

1. Start the server with `COOKIE_SECURE=false npm run dev`, with an Employee created as in ticket 01.
2. `curl -i localhost:3000/auth/me` → `401`.
3. `curl -i localhost:3000/no-such-path` → `401`.
4. `curl -i localhost:3000/health` → `200`.
5. Sign in with `curl -c jar.txt -X POST localhost:3000/auth/login -H 'Content-Type: application/json' -d '{"username":"alice","password":"<password>"}'`.
6. `curl -i -b jar.txt localhost:3000/auth/me` → `200 { employee }`.
7. `curl -i -b jar.txt localhost:3000/no-such-path` → `404`.
8. `curl -i -H 'Cookie: session=forged' localhost:3000/auth/me` → `401` with a clearing `Set-Cookie`.
