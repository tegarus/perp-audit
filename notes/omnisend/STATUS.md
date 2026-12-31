# omnisend — status

Last worked 2026-12-31, paused by choice.

Contact-level access control holds: every cross-tenant read path 404s and `PUT
sessions/current` 403s. What survived is a silent-duplicate reliability bug, proposed Low —
`docs/omnisend/contact-identifier-silently-duplicated.md`.

## Untouched, ranked

1. `/REST/reports/v1/brandRFM` and `stats` — reports are usually built from client-supplied ids.
2. `/REST/contactsDataExport/v1/export` — the one bulk export path never tried.
3. `appmarket.omnisend.com` — separate host, separate code, never touched.

## Environment

- WARP off. Registration through it got the first account held.
- Registration only works headful with a persistent Chrome profile; reCAPTCHA rejects headless.
- Login needs a 6-digit email code, so a fresh login is a manual step. Sessions are cookie
  based and rotate.

## Evidence handling

Sessions, screenshots and account notes live in `.tooling/`, gitignored — a clone gets the
notes and the finding, never a live cookie. Account list and passwords are in
`.tooling/creds.json`.
