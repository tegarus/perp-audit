# Reply to Joeri — draft

Sent: pending

Hi Joeri,

Thanks, that covers it. Zoneless works for me — Stripe does not reliably serve Indonesia, so I will set up the USDC path and keep Stripe as the fallback rather than the other way round.

Going with the split you described. Free listing first, as the entry point. The free one is `bounty-audit` as it stands: both tracks, the evidence ladder, the policy-first scope step, the perp and webapp bug-class references, the PoC and report templates, and the Foundry fork/fuzz scripts.

The paid version goes alongside it as the deeper layer, and it will be genuinely separate material rather than the same file behind a paywall — worked examples from real passes (measured divergence in a live CP-Swap pool, a silent-duplicate in an importer that answered 200 three times), the invariant sets with the runs and depth that actually surface something, and the dedupe step for a live program. Probably a small bundle priced under $25. I will name them as a pair so the free one points at the paid one.

Two things before I upload:

1. Zoneless onboarding — steps for an Indonesian seller, and the threshold before it is worth wiring.
2. Security scan — the scripts shell out to `forge` and take an RPC URL from the environment. Does that read as "arbitrary code from remote" and get flagged, or is a documented `foundryup` prerequisite fine?

I am tidying the public repo this week anyway: sessions out of the commit, an owner licence, and an attribution file for the third-party skills vendored in it. The zip will be the skill directory only, `SKILL.md` at the root, no captures and no credentials.

Best,
Tegar
