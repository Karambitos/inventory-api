# Server-side sessions, authenticated by default

Employees sign in with a Username and password and get a Session that is stored in the SQLite database. The browser carries the session token in an HttpOnly cookie; the database keeps only a SHA-256 hash of the token. A Session lasts seven days from sign-in and is never extended; sign-out deletes it from the database and clears the cookie. We chose server-side sessions over stateless tokens such as JWT so that sign-out takes effect at once and no signing keys are needed, at the cost of one database lookup per request.

Every route requires a valid Session unless it is mounted before the global authentication middleware. Only `GET /health` and `POST /auth/login` are public. A new route is therefore protected unless someone deliberately makes it public, and a request without a valid Session to an unknown path gets `401`, not `404`.

There is no HTTP registration. Employees are created with a CLI command, because without roles an open registration endpoint would let anyone who can reach the API create an Employee.

## Consequences

- The future browser frontend must be served from the same site as the API, because the cookie is `SameSite=Strict`.
- Adding HTTP registration later needs roles or another way to decide who may create Employees.
