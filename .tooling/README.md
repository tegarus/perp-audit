# Local captures — not in the repo

Everything the skills write while hunting lives here and is **gitignored**: session cookies,
browser state, screenshots, scraped JS bundles, page dumps.

`ls .tooling/` to see them. Stale cookie files are worse than none — they look like evidence.

| Path | What |
| --- | --- |
| `cookies.json`, `cookie1.txt`, `cookie2.txt` | browser sessions, replay for the second account |
| `state*.json` | Playwright storage state |
| `shot-*.png` | evidence screenshots |
| `js/`, `pfsa/` | bundles and pages pulled off a target for endpoint mining |
| `profile-1/`, `profile-2/` | Chrome profiles, one per account |
| `creds.json` | account logins — never commit |

Rebuild the driver:

```bash
npm i playwright
node live.js            # keeps a browser open, watch for codes
```
