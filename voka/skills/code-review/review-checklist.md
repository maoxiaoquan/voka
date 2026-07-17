# Review Checklist

Copy per review. Work top-to-bottom; don't jump to style.

## 1. Intent
- [ ] Change matches its spec / task / commit message
- [ ] No unrelated changes mixed in
- [ ] Commit message says *why*, not just *what*

## 2. Correctness
- [ ] Traced every branch (if/else, switch, early return)
- [ ] Considered empty / null / zero / negative / max-size inputs
- [ ] Considered concurrent / re-entrant / retry paths
- [ ] Off-by-one, boundary, and index errors checked
- [ ] New code under test (see [[tdd]])

## 3. Edge Cases & Errors
- [ ] Every external call has failure handling (network, DB, FS, parse)
- [ ] No swallowed exceptions (empty catch)
- [ ] Errors are logged with enough context to debug
- [ ] Resource cleanup (close, release, rollback) on all paths

## 4. Security & Data
- [ ] Inputs from trust boundaries validated
- [ ] No injection (SQL, shell, template, path)
- [ ] No secrets / keys / PII in code or logs
- [ ] Authz checked, not just authn
- [ ] User input never reaches eval / exec / deserialization unsanitized

## 5. Readability & Smell
- [ ] Names say what the thing *is*
- [ ] No dead code, commented-out blocks, or TODOs without owners
- [ ] Duplication extracted only if it clarifies (premature DRY is a smell too)
- [ ] Public API has docs

## Sign-off
A change is approvable when 1–4 are clean. Layer 5 can ship with follow-ups.
