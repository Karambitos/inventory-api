# 03: Sign-out

**What to build:** A signed-in Employee signs out. The API deletes the Session from the database and clears the cookie, so neither this browser nor a copy of the cookie can use the Session again. The Employee's other Sessions keep working. See `.scratch/employee-auth/spec.md` (user stories 29–32) and ADR 0002.

**Blocked by:** 02 (Authentication by default)

**Status:** ready-for-agent

## Acceptance criteria

- [ ] `POST /auth/logout` requires a valid Session; without one it gets `401 { error: 'Unauthorized' }` from the authentication middleware.
- [ ] With a valid Session it deletes that Session, clears the `session` cookie with the same name, path and attributes as when it was set, and answers `204` with no body.
- [ ] After sign-out, the same token gets `401` on any authenticated endpoint.
- [ ] Other Sessions of the same Employee keep working.

## Tests

- [ ] HTTP seam (test app helper + Supertest), with Employees created through the CLI command function:
  - [ ] Sign-out after sign-in gets `204` and a clearing `Set-Cookie`.
  - [ ] `/auth/me` with the signed-out token gets `401`.
  - [ ] A second Session of the same Employee still gets `200` on `/auth/me`.
  - [ ] Sign-out without a cookie, and with the already signed-out token, gets `401`.
- [ ] All five project checks pass.

## Manual HTTP check

1. Start the server with `COOKIE_SECURE=false npm run dev`, with an Employee created as in ticket 01.
2. Sign in twice into separate jars: `jar1.txt` and `jar2.txt` (see ticket 02, step 5).
3. `cp jar1.txt jar1-copy.txt`.
4. `curl -i -b jar1.txt -c jar1.txt -X POST localhost:3000/auth/logout` → `204` with a clearing `Set-Cookie`.
5. `curl -i -b jar1-copy.txt localhost:3000/auth/me` → `401`: the copied cookie no longer works.
6. `curl -i -b jar2.txt localhost:3000/auth/me` → `200`: the other Session still works.
