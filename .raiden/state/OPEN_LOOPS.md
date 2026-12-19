# Open Loops

<!-- Statuses: open · deferred · held: <who> · no-action · accepted · closed. Each active item: ID, status, gate owner, next step or restart condition, evidence. IDs never change or get reused. Entries below stay in their original order. -->

## Active

- OL-007 · open · Windows maintainer. Run [the preview helper](../../start-dev-server.ps1) with launcher-only and direct Python installations and with neither available. Verify loopback serving and the missing-interpreter message. [Linux verification](WORK_LOG.md#2026-12-19) does not cover PowerShell.

## Closed

OL-003 through OL-006 shipped in [PR #5](WORK_LOG.md#2026-12-19).

- OL-003 · closed · Replaced pasted credential instructions with configured authentication. [Startup template](../local/prompts/instance-session-startup.md)
- OL-004 · closed · Added offline regression fixtures for Pages paths, metadata and redirects. [Validator tests](../../_checks/validator.test.cjs)
- OL-005 · closed · Integrated responsive typography, animation and page hook fixes through e726a83. [Verification](WORK_LOG.md#2026-12-19)
- OL-006 · closed · Verified fragment navigation clears the sticky header. [Browser results](WORK_LOG.md#2026-12-19)

---

## OL-001 — closed

- Title: Version-tag unreleased changelog entries
- Status: closed 2026-06-24
- What was done: v1.0.0 was tagged and the [Unreleased] section in CHANGELOG.md was promoted to [1.0.0] with the release date.
- Success condition met: Version tag is cut and unreleased section is promoted to versioned entry.

---

## OL-002 — closed

- Title: WSL→macOS migration remediation
- Status: closed 2026-06-07
- What was done: Audit findings P1–P3 resolved in commit 94f8771 —
  CRLF line endings stripped from `start-dev-server.sh`,
  stale `/mnt/e/` WSL paths updated for the macOS checkout in
  `.agent/workflows/start-server.md`,
  `.raiden/local/prompts/audit-protocol-install-handoff.md`, and
  `.raiden/local/prompts/migration-remediation.md`.
- Success condition met: the affected scripts and workflow documents were remediated for the macOS checkout. Historical commits retain their original paths; this was not a history rewrite. Later host changes are separate from this completed migration.
