# Security limitations of the educational API

This API is a learning project, not a production system. We deliberately leave out the following production security measures, so that the authentication code stays small. Do not deploy the API to a public network as it is.

- No rate limiting or lockout after failed sign-in attempts.
- No check of passwords against lists of breached passwords.
- A weak password policy: 6 to 12 Unicode code points, with no composition rules. Passwords are not trimmed or normalized, so visually equal passwords in different Unicode forms do not match.
- Sign-in answers `Unknown username` and `Wrong password` differently, so anyone can find out which Usernames exist.
- CSRF protection relies only on the `SameSite=Strict` cookie, with no CSRF token. Sibling subdomains count as the same site and are not blocked.
- No roles: every Employee has the same rights.
- No password change or reset, no deactivation of Employees, and no "sign out everywhere".
