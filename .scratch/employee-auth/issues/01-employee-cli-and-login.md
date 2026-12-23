# 01: Employee CLI and sign-in

**What to build:** An operator creates an Employee with a CLI command, and that Employee signs in over HTTP and gets a Session cookie. This ticket also lays the shared groundwork the later tickets need: JSON request bodies with a 1 KB limit, `400`/`413` answers for bad bodies, the `COOKIE_SECURE` setting, and an injectable clock. See `.scratch/employee-auth/spec.md` (user stories 1–23, 37–41).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

## Acceptance criteria

### Groundwork

- [ ] The app parses JSON request bodies only, with a 1 KB limit.
- [ ] Malformed JSON gets `400 { error: 'Bad Request' }`; a body over 1 KB gets `413 { error: 'Payload Too Large' }`; other errors still get `500 { error: 'Internal Server Error' }`.
- [ ] `COOKIE_SECURE` accepts `true` or `false`, defaults to `true` when unset or empty, and any other value makes config loading throw.
- [ ] App dependencies take `cookieSecure` and `now`; the server passes the configured value and the system clock.
- [ ] The test app helper accepts optional `now` and `cookieSecure` overrides, defaulting to the system clock and `false`.
- [ ] New dependencies: `zod`, `cookie-parser`, and `@types/cookie-parser` (dev).

### Employee and Session storage

- [ ] An Employee table with `id`, unique lowercase `username`, `passwordHash`, `createdAt`, in the employees feature, re-exported by the schema aggregator (ADR 0001).
- [ ] A Session table with `id`, `employeeId` referencing Employee, unique `tokenHash`, `createdAt`, `expiresAt`, in the auth feature, re-exported by the schema aggregator.
- [ ] A drizzle-kit migration creates both tables; the server does not migrate on start-up.
- [ ] Passwords are stored only as `scrypt` hashes with a random salt per password; tokens are stored only as SHA-256 hashes.

### CLI

- [ ] `npm run employee:create -- --username <name>` reads the password from a hidden prompt, with no confirmation prompt, and creates the Employee in the configured database.
- [ ] The Username is lowercased and must then be 3–32 characters from `[a-z0-9._-]`.
- [ ] The password must be 6–12 Unicode code points; it is not trimmed or normalized.
- [ ] A missing or invalid Username, a taken Username (in any letter case), or an invalid password prints a message to stderr and exits with code 1; no Employee is created.
- [ ] When the tables do not exist, the command prints "Run `npm run db:migrate` first" to stderr and exits with code 1.
- [ ] The command logic is a function that takes the database, the arguments, a password reader and an error stream, and returns an exit code; a thin entry point wires it to the process and the terminal.

### Sign-in

- [ ] `POST /auth/login` is public and takes `{ username, password }`.
- [ ] A missing, empty or non-string field, a `username` over 32 code points or a `password` over 12 code points gets `400 { error: 'Bad Request', details }`.
- [ ] The Username is matched in any letter case.
- [ ] Unknown Username gets `401 { error: 'Unknown username' }`; wrong password gets `401 { error: 'Wrong password' }`.
- [ ] Success gets `200 { employee: { id, username } }` and a `session` cookie with `HttpOnly`, `SameSite=Strict`, `Path=/`, `Max-Age` of seven days, and `Secure` only when `cookieSecure` is true.
- [ ] The new Session expires seven days after `now`.
- [ ] On success, the Session named by the request's cookie (if any) is deleted, and all expired Sessions are deleted. Other Sessions of the Employee stay.
- [ ] A failed sign-in deletes no Session.
- [ ] An Employee can hold several Sessions at once.

## Tests

- [ ] HTTP seam (test app helper + Supertest, like the health check tests): every sign-in criterion above, the `400`/`413` body errors, and the cookie attributes with `cookieSecure` true and false.
- [ ] Session replacement is checked through sign-in only, with what this ticket exposes: sign in twice on one cookie jar and assert both sign-ins succeed and each sets a new token. The check that the old Session no longer works lands in ticket 02, which adds an authenticated endpoint.
- [ ] CLI seam: call the command function with an injected password reader and a captured error stream; assert exit codes and stderr for each failure, and that a created Employee can sign in over HTTP.
- [ ] HTTP tests create Employees through the CLI command function, not by inserting rows.
- [ ] Config tests cover `COOKIE_SECURE`; error handler tests cover `400` and `413`.
- [ ] All five project checks pass.

## Manual HTTP check

1. `npm run db:generate` (commit the generated migration), then `npm run db:migrate`.
2. `npm run employee:create -- --username Alice` and type a 6–12 character password at the hidden prompt. Confirm the password is not echoed.
3. Start the server with `COOKIE_SECURE=false npm run dev`.
4. `curl -i -X POST localhost:3000/auth/login -H 'Content-Type: application/json' -d '{"username":"alice","password":"<password>"}'` → `200` with `Set-Cookie: session=…; HttpOnly; SameSite=Strict`.
5. Repeat with a wrong password → `401 Wrong password`; with Username `bob` → `401 Unknown username`.
6. `curl -i -X POST localhost:3000/auth/login -H 'Content-Type: application/json' -d '{bad'` → `400`.
7. Run `employee:create` again with Username `ALICE` → stderr message, exit code 1 (`echo $?`).
