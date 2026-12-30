# omnisend — scope

Filled from the program policy. Re-read the policy before submitting anything; the live page wins over this file.

- Policy: https://www.omnisend.com/bug-bounty/
- Program live since January 2024
- Reward: **€100 – €1,000**, set by Omnisend's security team on severity — so this caps low. A clean High is the top outcome, not a Critical.

## In scope

| Asset | Notes |
| --- | --- |
| `app.omnisend.com` | main web app, highest value |
| `api.omnisend.com` | API endpoint |
| `appmarket.omnisend.com` | app market |
| `partners.omnisend.com` | partner portal |
| `omnisend.com` | marketing site |
| WordPress plugins | via `profiles.wordpress.org/omnisend/#content-plugins` — **report to Patchstack, not Omnisend** |

## Out of scope

- Phishing
- Social engineering
- **Any form of denial of service**

Do not bother with rate-limit DoS, ReDoS, or resource-exhaustion unless it breaks a feature outright.

## Testing rules

- Reproducible, detailed steps required — a vague report is not eligible.
- **One vulnerability per report** unless a chain is what produces the impact.
- Duplicates and known vulns go to the first report only; must be fully reproducible.
- Multiple bugs from one root cause → one payout.
- Avoid privacy violations, data destruction, service interruption.
- **Only test on accounts you own**, or with the holder's permission. Two self-owned accounts, never touch real users.

## Payout notes

- Severity judged by the security team. Argue impact, don't argue class.
- Multi-bug reports from one root cause collapse. Split them only if the root causes really are separate.

## Contact

Via the form linked on the policy page.
