# Attribution

`LICENSE` covers the original work in this repo: `bounty-audit` and everything
outside `.claude/skills/`. It is plain MIT so GitHub and the marketplace both
detect it — the notes that used to sit under it live here instead.

Not everything in `.claude/skills/` is original. Only `bounty-audit` is, and it is
the only skill the listing on Agensi sells. Everything else is a verbatim copy
from upstream, kept so the marketplace build runs the same setup as the working
repo.

If you copy or redistribute a vendored skill, carry this file with it.

## Vendored — copied into `.claude/skills/`

All 25 directories below are byte-identical to their upstream at the commit
given. (`.claude/skills/` holds 26 — the odd one out is `bounty-audit`, which is
original.) Nothing in them was edited; local changes would show up as a diff against
the pinned commit.

| Copied directory | Upstream | Commit | Licence |
| --- | --- | --- | --- |
| `agentic-app-audit`, `argus`, `bb-methodology`, `bug-bounty`, `bug-chaining`, `bugcrowd-reporting`, `cicd-security`, `client-reverse`, `cloud-pentest`, `credential-attack`, `graphql-audit`, `johnwick`, `jsmax`, `llm-redteam`, `mcp-server-audit`, `meme-coin-audit`, `mobile-pentest`, `omni-killchain`, `pii-hunter`, `report-writing`, `security-arsenal`, `triage-validation`, `web2-recon`, `web2-vuln-classes`, `web3-audit` | [awarexone/Agentic-Bug-Hunter](https://github.com/awarexone/Agentic-Bug-Hunter) | `82f4512` | MIT — © 2026 Claude Bug Bounty Hunter Contributors |

Upstream `elementalsouls/Claude-BugHunter` (`b9d91cb`) was evaluated alongside
it. Its skill tree overlaps; where the two disagree the Agentic-Bug-Hunter copy
was taken, so no file here comes from it.

## Referenced, not vendored

Installed as plugins rather than copied, so they load from their own source and
update themselves: `claude-bughunter@elementalsouls`, `security-audit@cdmx-security`.

## Original

- `bounty-audit/` — the repo's own skill: two tracks, the evidence ladder,
  policy-first scope, perp bug classes, severity rubrics for chain and web
  findings, PoC and report templates. MIT, see `LICENSE`.
- Everything outside `.claude/skills/` — `notes/`, `test/`, `scripts/`,
  `foundry.toml`, this layout. MIT.

## Third-party code pulled at setup

- [`foundry-rs/forge-std`](https://github.com/foundry-rs/forge-std) as a git
  submodule at `lib/forge-std`, MIT.
- Foundry itself, installed by the user via `foundryup`, MIT/Apache-2.0.

## Not redistributed here

Captured HTTP traffic from live programs lives in `.tooling/` and is gitignored:
session cookies, screenshots, scraped JS bundles. If a target's terms forbid
publishing captures, they are not in this repo to begin with.
