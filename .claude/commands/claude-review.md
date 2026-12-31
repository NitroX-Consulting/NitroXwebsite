---
description: Review this session's last PR in a brand-new headless Claude session, address every finding, record any rejected ones on the PR, then merge (squash, never --auto).
argument-hint: "[PR number] [--repo owner/name]  (defaults to the PR opened in this session, else the current branch's PR, else the most recent open PR)"
allowed-tools: Bash, Read, Edit, Write, Grep, Glob
---

# /claude-review — independent Claude review of the last PR, then merge

**Input**: `$ARGUMENTS`

Global command, the replacement for `/gemini` (Gemini Code Assist subscription dropped
2026-12-31 to cut IT cost). End-to-end: find the PR, have a **fresh Claude session** review it,
**fix every actionable finding**, record on the PR why anything was not applied, push, then
**merge**. Invoking this command is your explicit authorization to merge the resolved PR.

> **Standing conventions this command MUST honor** (operator's global rules):
> - **The review runs in a NEW session, never in this one.** Use
>   `~/.claude/scripts/claude-review.sh`, which starts a separate headless `claude -p` process
>   with no history, read-only tools (enforced: `--restricted`, no MCP, `--tools`
>   Read/Grep/Glob/Bash, `dontAsk` with only `git diff/log/show/blame` and `ls` allowed)
>   and a throwaway checkout of the PR head. Do **not**
>   substitute your own review, or a subagent of this session: you wrote the code, and the
>   point is a read that is not anchored on yours.
> - **The review is single-pass.** Address every finding from that one review, then merge — do
>   **not** re-review after your follow-up commits (a rerun is non-deterministic and surfaces
>   lower-value nits; it never converges).
> - **The review is posted to the PR — always, for the audit trail.** Run the script **without
>   `--dry-run`**. The verdict must be visible on GitHub before merge.
> - **Never `gh pr merge --auto`.** Always a direct squash-merge.
> - **Record every rejected finding on the PR** — a commit message alone is not enough.
> - **Work in a git worktree**, never the primary checkout.

## Step 0 — Resolve the target PR

If `$ARGUMENTS` contains a PR number, use it (and pass through `--repo owner/name` if given).
Otherwise, in order:
1. **The PR opened in this session** — its number is in your context.
2. The open PR for the **current branch**: `gh pr view --json number,headRefName,state`.
3. The **most recent open PR** by the operator:
   `gh pr list --state open --author "@me" --limit 1 --json number,title,headRefName`.

If none was opened in this session and 2–3 are ambiguous, **ask which PR**. Confirm it's
`OPEN`; if `MERGED`/`CLOSED`, stop and say so.

Resolve the repo **once** and use it everywhere below — every `gh` call takes
`--repo "$REPO"`, so a cross-repo run can never comment on or merge a same-numbered PR in
the current repo:

```bash
REPO=<owner/name from --repo, else: gh repo view --json nameWithOwner -q .nameWithOwner>
```

Steps 3–7 run git in a local clone of `$REPO`. If the current directory is not one and
there are findings to fix, `cd` to its clone (e.g. `~/Developer/<name>`) or stop and ask.

## Step 1 — Generate the review in a fresh session

```bash
~/.claude/scripts/claude-review.sh --repo "$REPO" "$PR"
```

The script is user-level on purpose (one copy shared by every repo); if it is missing
on this machine, stop and say so rather than reviewing in this session.

Run it with `run_in_background: true` (a review takes a few minutes) and act on the
notification. It prints the review to stdout and the posted comment URL to stderr.
Optional env: `CLAUDE_REVIEW_MODEL`, `CLAUDE_REVIEW_EFFORT` (default `high`).

If the script fails (claude not logged in, fetch error), report what it printed and ask the
operator whether to merge without a review. Never assume silence == approval.

## Step 2 — Triage the findings

List every finding with `path:line` and a one-line summary, and classify each:
- **Fix** — a real bug / correctness / security / invariant issue → apply it.
- **Reject** — wrong, out of scope, or already handled → record why (Step 5).

Verify each finding against the code before acting — the reviewer is good but not infallible.
The exact reply *"No material issues found."* means: skip to **Step 6** and merge.

## Step 3 — Fix in a worktree on the PR branch

```bash
BR=$(gh pr view $PR --repo "$REPO" --json headRefName -q .headRefName)
git fetch origin "$BR"
# Reason: a PR opened in this session is usually already checked out in its own worktree,
# and git refuses to check a branch out twice. Reuse it when it exists.
# (no awk field variables here: a slash command replaces dollar-digit tokens with its arguments)
WT=$(git worktree list --porcelain | grep -B2 -x "branch refs/heads/$BR" | sed -n 's/^worktree //p')
if [ -n "$WT" ]; then
  CREATED_WT=0
  git -C "$WT" status --porcelain   # must be empty, else stop and ask
  git -C "$WT" pull --ff-only origin "$BR"
else
  CREATED_WT=1
  WT="$(git rev-parse --show-toplevel)-wt-review-fix"
  git worktree add --detach "$WT" "origin/$BR"   # never a stale local branch ref
fi
```

Apply each **Fix** there, matching surrounding style, scoped to what the review raised.

## Step 4 — Validate (only if code changed)

Run the repo's checks before pushing: the project's `/validate` if it exists, else the test
command from `README`/`CONTRIBUTING`/`package.json`/`pyproject.toml`, scoped to the affected
area. Fix anything you broke.

## Step 5 — Record rejections, then push

The review is one top-level PR comment, so there are no inline threads. Post **one** follow-up
comment listing each rejected finding and why:

```bash
gh pr comment $PR --repo "$REPO" --body "<n>. <finding> — not applied: <reason>"
```

Then commit and push to the **same** PR branch (from `$WT`) with the repo's commit trailer:

```bash
git add -A
git commit -m "fix(review): address Claude review on #$PR

<one line per fix>"
git push origin HEAD:"$BR"
```

## Step 6 — Merge

```bash
gh pr merge $PR --repo "$REPO" --squash --delete-branch
```

If `--delete-branch` errors because a worktree holds the branch, the merge still lands —
verify with `gh pr view $PR --repo "$REPO" --json state,mergedAt`, then `git push origin --delete "$BR"`.

## Step 7 — Clean up

Remove the worktree whichever way it was obtained (the branch is merged), then the branch:

```bash
git worktree remove "$WT" --force
git branch -D "$BR" 2>/dev/null
git ls-remote --heads origin "$BR"   # expect empty
```

## Report

- PR # and title; whether the review was **clean** or had **N findings**.
- **The link to the posted review comment.**
- For each finding: **fixed** (with the change) or **rejected** (with the reason posted).
- Validation result if code changed.
- Confirm **MERGED** + branch/worktree cleanup.
