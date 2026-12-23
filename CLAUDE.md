# CLAUDE.md

## Documentation language

Write all project documents in English: specs, tickets, comments, ADRs, and the glossary.

## Checks

A change is done when all five pass:

```sh
npm test
npm run typecheck
npm run lint
npm run format:check
npm run build
```

Tests run on in-memory SQLite and need no running server or database file.

## Ticket workflow

After `/implement`, the ticket waits for the user's review. Mark it done only when the user says the review passed. Then:

1. Commit all uncommitted changes of the ticket.
2. Close the ticket:
   - Local markdown: set `Status: done` in the ticket file, commit that change, then push all commits.
   - GitHub Issues: push all commits, then close the issue.

Write commit messages in English, in Conventional Commits format. Reference the ticket in a `Refs:` footer: the ticket file name for local markdown (`Refs: 01-register`), the issue number for GitHub Issues (`Refs: #12`).

## Agent skills

### Issue tracker

Issues and specs live as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), recorded as a `Status:` line in each issue file. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
