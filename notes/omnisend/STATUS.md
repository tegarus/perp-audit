# Status — omnisend

Last worked: 2026-12-31. Paused by choice.

## Where it stopped

Contact-level access control is solid. Every read path 404s across tenants; `PUT sessions/current` 403s. The only surviving finding is a silent-duplicate reliability bug, Low. See `docs/omnisend/cross-tenant-contact-upsert.md`.

## Accounts

Both self-owned, both owner role, both alive at time of pause.

| | email | brandId |
| --- | --- | --- |
| acc1 | unpopularsociety51@gmail.com | 6b357f081eae7ac7181e8018 |
| acc2 | pamungkasmaksud@gmail.com | 6b357f7fe0e24c98ccb52033 |

Passwords in `.tooling/creds.json`. Sessions are cookie-based and rotate; when they die, log in again — login needs a 6-digit email code, so it is a manual step.

## Rules that came out of this session

- **WARP must be off.** Registration through it got the first account held.
- Registration only works **headful** with a persistent Chrome profile; reCAPTCHA rejects headless.
- `!` only works in the Claude Code prompt, not in cmd.

## Surest next steps, in order

1. `/REST/reports/v1/brandRFM` and `stats` — reports are usually built from client-supplied ids.
2. `/REST/contactsDataExport/v1/export` — the one bulk export path never tried.
3. `appmarket.omnisend.com` — separate host, separate code, never touched.

## Tooling

`.tooling/live.js` holds a browser open and watches `code.txt`, so a code can be pasted in repeatedly without a fresh login. `.tooling/import` and the `idor-*` scripts are the harness for the paths already checked.
