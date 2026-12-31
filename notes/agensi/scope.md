# agensi — listing notes

Marketplace: https://agensi.io — skills marketplace, flat 30% cut, seller keeps 70%.
Payouts via Stripe, or USDC on Solana via Zoneless when Stripe does not cover the country
(Indonesia). Minimum payout $3.50. Non-exclusive; the GitHub repo stays as it is.

Contact: Joeri Brons <joeri.brons@agensi.io>, 2026-12-31. Free listing needs no payout setup.

## The split

Follow the pattern Joeri gave: **free entry point + paid deeper layer.**

- **Free** — `bounty-audit` as it stands. Both tracks, evidence ladder, policy-first scope,
  bug-class references, templates, scripts. Free is also the loss leader: the repo is
  public, so a paid-only listing competes with its own source.
- **Paid** — the material that is not in the repo: worked examples from real passes, the
  invariant sets with the runs and depth that surface something, the dedupe step for a live
  program. Under $25. Named as a pair so the free one points at the paid one.

Do not list the 25 vendored skills as the product. They are MIT copies of
`awarexone/Agentic-Bug-Hunter` and a buyer can clone upstream for free — they are why the
free listing is credible, not what is being sold. `ATTRIBUTION.md` carries the pin.

## Blockers before upload

- [ ] **Sessions out of the commit.** `cookies.json`, `cookie1.txt`, `cookie2.txt` were
      tracked and the repo is public. Done in `9476f84` — but the old commits still hold
      them until history is rewritten, and the sessions are live. Rotate or accept exposure.
- [ ] **Licence trail.** `LICENSE` (MIT, original work) + `ATTRIBUTION.md` (upstream pins).
      Done in `9476f84`.
- [ ] **Repo face.** Description is still "sorry". Blank `features.md`/`roles.md` under
      `notes/omnisend/` face anyone who lands from the listing.
- [ ] **Branch.** `chore/install-skills` sits above `main`; a clone of the default branch
      does not have the skills.
- [ ] **`.tooling/creds.json` was never tracked** and `notes/omnisend/STATUS.md` points at
      it — fine, it is local, but the publish note must say so.

## Zip

Skill directory only, `SKILL.md` at the root, no captures, no credentials, no `.tooling/`.
Scan rejects hardcoded secrets, destructive commands, broken SKILL.md and bad zip structure.

## Open questions sent

- Zoneless onboarding for an Indonesian seller, and the threshold that makes it worth wiring.
- Whether scripts calling `forge` with an RPC URL from the environment trip the scan.
