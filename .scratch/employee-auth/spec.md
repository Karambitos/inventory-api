# Spec: Employee authentication

Status: ready-for-agent

## Problem Statement

Anyone who can reach the Inventory API can call it. Nothing tells the API which Employee makes a request, and nothing stops a person who is not warehouse staff. Every new endpoint added to the API would be public too, unless its author remembers to protect it.

## Solution

Employees sign in with a Username and password and get a Session. The Session lasts seven days from sign-in and is never extended. The browser carries the Session in an HttpOnly cookie, so a future same-origin frontend works without handling tokens in JavaScript. Signing out ends the Session at once.

Every endpoint requires a Session by default. Only the health check and sign-in are public. There is no HTTP registration: an operator creates Employees with a CLI command.

The API is a learning project. The security measures it deliberately leaves out are recorded in ADR 0003.

## User Stories

### Creating Employees

1. As an operator, I want to create an Employee with a CLI command, so that new warehouse staff can sign in.
2. As an operator, I want to type the password at a hidden prompt, so that it does not appear on screen or in my shell history.
3. As an operator, I want the command to reject a Username that is already taken, so that every Username identifies one Employee.
4. As an operator, I want the command to treat `Alice` and `alice` as the same Username, so that Employees do not have to remember letter case.
5. As an operator, I want the command to reject a Username that is not 3 to 32 characters of lowercase letters, digits, `.`, `_` or `-` (after lowercasing), so that Usernames stay simple to type.
6. As an operator, I want the command to reject a password shorter than 6 or longer than 12 Unicode code points, so that the password policy is enforced.
7. As an operator, I want the command to keep the password exactly as typed, with no trimming or normalization, so that the Employee signs in with exactly what was set.
8. As an operator, I want a clear error and a non-zero exit code when the command fails, so that I know the Employee was not created.
9. As an operator, I want the command to tell me to run the migrations when the database has no tables yet, so that I know how to fix the setup.
10. As an operator, I want the command to use the same database as the server, so that the created Employee can sign in to the running API.

### Signing in

11. As an Employee, I want to sign in with my Username and password, so that I can use the API.
12. As an Employee, I want to sign in with my Username in any letter case, so that a capital letter does not lock me out.
13. As an Employee, I want a successful sign-in to return my id and Username, so that the frontend can show who is signed in.
14. As an Employee, I want a successful sign-in to set a Session cookie, so that my next requests are authenticated without extra work.
15. As an Employee, I want the Session cookie to be unreadable by JavaScript, so that a script injected into the frontend cannot steal it.
16. As an Employee, I want the Session cookie to be sent only to the same site, so that other sites cannot make requests on my behalf.
17. As an Employee, I want to be told `Unknown username` when no Employee has that Username, so that I know I mistyped it.
18. As an Employee, I want to be told `Wrong password` when the password does not match, so that I know to retype it.
19. As an Employee, I want a `400` answer when I leave out the Username or password, so that the frontend can show a validation message.
20. As an Employee, I want a `400` answer when the Username or password is longer than its maximum, so that oversized values are rejected early.
21. As an Employee, I want to sign in on several devices at once, so that each device has its own Session.
22. As an Employee who is already signed in on this device, I want a new sign-in to replace the Session of this device, so that the old Session cannot be used again.
23. As an Employee who is already signed in, I want a failed sign-in to keep my current Session, so that a typo does not sign me out.

### Using the API

24. As an Employee, I want to ask the API who I am, so that the frontend can restore my identity after a page reload.
25. As an Employee, I want my Session to stop working seven days after sign-in, so that a lost device does not stay signed in for ever.
26. As an Employee, I want my Session not to be extended by activity, so that the end of the Session is predictable.
27. As an Employee whose Session has ended, I want a `401` answer and a cleared cookie, so that the frontend knows to show the sign-in screen.
28. As an Employee with a cookie for an unknown Session, I want a `401` answer and a cleared cookie, so that a broken cookie does not stay in the browser.

### Signing out

29. As an Employee, I want to sign out, so that nobody can use my Session on this device.
30. As an Employee, I want signing out to end the Session on the server, so that a copy of the cookie stops working too.
31. As an Employee, I want signing out to clear the cookie, so that the browser no longer sends it.
32. As an Employee, I want signing out on one device to keep my other Sessions, so that my other devices stay signed in.

### Protecting the API

33. As a warehouse manager, I want every endpoint except the health check and sign-in to require a Session, so that only Employees can use the API.
34. As a developer, I want a new endpoint to require a Session unless I deliberately make it public, so that I cannot forget to protect it.
35. As a warehouse manager, I want a request without a Session to an unknown path to get `401`, not `404`, so that outsiders cannot discover which endpoints exist.
36. As an operations engineer, I want the health check to stay public, so that monitoring works without credentials.
37. As an operations engineer, I want to switch off the `Secure` cookie attribute for local development over plain HTTP, so that sign-in works on my machine.
38. As an operations engineer, I want an invalid `COOKIE_SECURE` value to stop the server at start-up, so that a typo does not silently weaken the cookie.
39. As an API client, I want a `400` answer for malformed JSON, so that I can tell a bad request from a server failure.
40. As an operations engineer, I want request bodies larger than 1 KB rejected with `413`, so that oversized input cannot load the server.
41. As a security reviewer, I want the database to hold only hashes of passwords and session tokens, so that a leaked database copy gives no usable credentials.

## Implementation Decisions

### Modules

- **Employees feature** (new). Owns the Employee table, the Username and password rules, password hashing, and the CLI command that creates an Employee. Its schema is re-exported by the database schema aggregator, as ADR 0001 requires.
- **Auth feature** (new). Owns the Session table, the auth router (sign-in, current Employee, sign-out) and the authentication middleware.
- **App** (modified). Adds the JSON body parser with a 1 KB limit and the cookie parser. Mounts the health router and the sign-in route, then the authentication middleware, then every other router, then the not-found and error handlers. Because the authentication middleware runs before the not-found handler, an unauthenticated request to an unknown path gets `401`.
- **Error handler** (modified). Maps body-parser errors: `entity.parse.failed` → `400 { error: 'Bad Request' }`, `entity.too.large` → `413 { error: 'Payload Too Large' }`. Other errors stay `500 { error: 'Internal Server Error' }`.
- **Config** (modified). Adds `cookieSecure`, read from `COOKIE_SECURE`. Accepted values are `true` and `false`; any other non-empty value throws, the same way an invalid `PORT` does. Default: `true`.
- **App dependencies** (modified). Gain `cookieSecure: boolean` and `now: () => Date`. The server passes the configured value and the system clock.
- **Test app helper** (modified). Accepts optional `now` and `cookieSecure` overrides; defaults are the system clock and `false`.

### Schema

- **Employee**: `id` (integer primary key), `username` (text, unique, stored in lowercase), `passwordHash` (text), `createdAt` (timestamp).
- **Session**: `id` (integer primary key), `employeeId` (references Employee), `tokenHash` (text, unique), `createdAt` (timestamp), `expiresAt` (timestamp).
- Migrations are generated with drizzle-kit and applied with the existing migration command. The server does not migrate on start-up.

### Credentials and tokens

- Username rule (on creation only): lowercased, then 3 to 32 characters from `[a-z0-9._-]`.
- Password rule (on creation only): 6 to 12 Unicode code points (count code points, not UTF-16 units), no composition rules, no trimming, no Unicode normalization.
- Passwords are hashed with `scrypt` from `node:crypto`, with a random salt per password; hashes are compared with `timingSafeEqual`. The stored value carries the salt and parameters needed to verify it.
- Session token: 32 random bytes from `node:crypto`, encoded as base64url. The cookie carries the token; the database stores only its SHA-256 hash.
- A Session is valid while `now < expiresAt`, where `expiresAt` is `createdAt` plus seven days. It is never extended.

### Cookie

- Name `session`; attributes `HttpOnly`, `SameSite=Strict`, `Path=/`, `Max-Age` of seven days, and `Secure` when `cookieSecure` is true.
- Clearing the cookie uses the same name, path and attributes.

### API contract

- `POST /auth/login` (public). Body `{ username, password }`.
  - Both fields must be non-empty strings, `username` at most 32 code points and `password` at most 12 code points; otherwise `400 { error: 'Bad Request', details }`. No format or minimum-length check at sign-in.
  - `username` is lowercased before lookup.
  - Unknown Username: `401 { error: 'Unknown username' }`.
  - Wrong password: `401 { error: 'Wrong password' }`.
  - Success: if the request carries a cookie of an existing Session, that Session is deleted; a new Session is created; all expired Sessions are deleted; response `200 { employee: { id, username } }` with the Session cookie.
  - A failed sign-in changes no Session.
- `GET /auth/me` (authenticated). `200 { employee: { id, username } }`.
- `POST /auth/logout` (authenticated). Deletes the current Session, clears the cookie, `204` with no body.
- Authentication middleware: no cookie, or a cookie whose token matches no Session, or an expired Session → `401 { error: 'Unauthorized' }`. When a cookie was sent, the response also clears it; an expired Session row is deleted. On success the current Employee and Session are available to later handlers.
- Request bodies are parsed as JSON only, with a 1 KB limit.

### Dependencies

- Add `zod` for request body validation and `cookie-parser` (plus `@types/cookie-parser` as a dev dependency) for reading cookies.

### CLI

- `npm run employee:create -- --username <name>`. The password is read from a hidden interactive prompt, without a confirmation prompt.
- The command logic is a function that takes the database, the arguments, a password reader and an error stream, and returns an exit code. A thin entry point wires it to the process, the configured database and a hidden terminal prompt.
- Failures (missing or invalid Username, taken Username, invalid password, missing tables) print a message to stderr and exit with code 1. Missing tables give the message "Run `npm run db:migrate` first".

## Testing Decisions

- Tests check external behaviour only: HTTP status, body, `Set-Cookie` headers, CLI exit codes and stderr. They do not inspect hashes, tokens or table rows directly, and they do not unit-test hashing, token generation or data access on their own.
- **HTTP seam** (existing): the test app helper on in-memory SQLite, driven with Supertest. Prior art: the health check tests. It covers sign-in, cookie attributes, Session replacement, authentication by default, `401` for unknown paths, the current Employee, sign-out, cookie clearing, body size and malformed JSON, and Session expiry.
- Session expiry is tested by passing a controllable `now` to the test app and moving it past seven days; the boundary `now == expiresAt` counts as expired.
- **CLI seam** (new): the CLI command function, called with an injected password reader and a captured error stream. Tests check the exit code and stderr, and that an Employee it created can sign in over HTTP.
- HTTP tests create Employees through the CLI command function, not by inserting rows, so they use only the two seams.
- The hidden-prompt entry point is not covered by tests; each ticket that touches it includes a manual check.
- Config tests extend the existing config tests for `COOKIE_SECURE`. Error handler tests extend the existing error handler tests for `400` and `413`.

## Out of Scope

- The frontend.
- HTTP registration of Employees.
- Roles and permissions: every Employee has the same rights.
- Password change, password reset, deactivation of Employees, and signing out of every Session.
- Rate limiting and lockout after failed sign-in attempts.
- Checking passwords against lists of breached passwords.
- A CSRF token: CSRF protection relies on `SameSite=Strict`.
- Background clean-up of expired Sessions.

These limitations are recorded in ADR 0003.

## Further Notes

- Decisions are recorded in ADR 0002 (server-side sessions, authenticated by default) and ADR 0003 (security limitations of the educational API). Terms follow `GLOSSARY.md`: Employee, Username, Session.
- Planned tickets, each checkable with an HTTP request:
  1. Employee CLI and sign-in: Employee and Session schema, CLI command, `POST /auth/login`, Session replacement, body limit and JSON error handling, `COOKIE_SECURE`.
  2. Authentication by default (blocked by 1): authentication middleware, `GET /auth/me`, `401` for unknown paths, cookie clearing.
  3. Sign-out (blocked by 2): `POST /auth/logout`.
