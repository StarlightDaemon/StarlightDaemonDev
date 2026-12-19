# Decisions

## D-001

- Date: 2026-05-08 (approx, pre-RAIDEN)
- Status: Active
- Decision: Afterglows and Stargate keep their production files in standalone repositories. The portfolio links to Afterglows and mentions Stargate in that card.
- Rationale: separating project sites from the portfolio repo reduces coupling and allows each site to version independently.

## D-002

- Date: 2026-05-08 (approx, pre-RAIDEN)
- Status: Active
- Decision: the homelab embedded submodule is removed; homelab.starlightdaemon.dev is a standalone repo linked via tile only.
- Rationale: submodule coupling was fragile; the homelab site is fully independent and should not be tied to the portfolio repo's commit cadence.

## D-003

- Date: 2026-07-09
- Status: Active
- Decision: root AGENTS.md bridge is now git-tracked for fleet consistency.
- Rationale: the prior gitignore rationale ("not for public deploy") conflated git tracking with site deployment — GitHub Pages can publish repository Markdown. The exclude list in `_config.yml` keeps AGENTS.md out of the site.

## D-004

- Date: 2026-12-19
- Status: Active
- Decision: Maintain the portfolio development and verification tools for Linux only. Use the Bash preview helper.
- Rationale: The development workspace has permanently moved to Linux. This decision does not limit the platforms visitors can use to view the site.
