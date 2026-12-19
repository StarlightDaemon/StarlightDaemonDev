# Instance Session Startup Template

## Prompt ID

`raiden.instance.session-startup.v1`

## Purpose

Review the checkout and report work that needs attention. Starting a session
does not authorize publication.

## Template

Read the workspace and repository AGENTS.md files, shared claims, current
state and active open loops. Check the repository root, worktree list,
branch, working tree status and recent commits. Compare with the configured
upstream when available. Distinguish local tracking information from a
fresh remote check. Report uncommitted work without displaying its contents.

Follow the workspace instructions for authentication and the repository's
Standing delegation v1 for any requested Git operations. Use the configured
publication remote. If authentication is unavailable, report the blocker.
Never ask for credentials in chat or put them into commands or logs.

Any merge or push to main publishes the site and requires explicit approval.
