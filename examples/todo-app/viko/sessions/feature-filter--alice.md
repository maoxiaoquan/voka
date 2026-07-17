---
schema: session@1
id: feature-filter--alice
title: Add todo filtering by status
target-spec: todos
current-tasks:
  - Handle invalid filter values with a 400
completed-tasks:
  - data model for filter param
  - REQ-1 filter endpoint
  - tests for all/active/completed filters
next-steps:
  - Add 400 response when status param is not all|active|completed
  - Add a test for the invalid-value 400 path
  - Run viko validate, then this feature is done
open-questions:
  - 'RESOLVED: filter applies server-side (decided 2026-07-17)'
  - 'RESOLVED: status-only for v1, no date range (scope creep)'
last-agent: claude
updated-at: 2026-07-17T15:10:00Z
---

# Add todo filtering by status

## Current Goal
Users want to view only active or only completed todos.

## Progress Log
- (14:00) data model for filter param done — alice
- (14:30) started REQ-1 filter endpoint, left off mid-implementation — alice
- (15:00) resumed: read alice's session, adopted server-side decision — claude
- (15:05) finished filter logic, wired into router — claude
- (15:10) added all/active/completed tests (TDD) — claude

## Decisions Made
- Filter param name: `status` with values `all` | `active` | `completed`
- Default: `all` (backward compatible)
- Server-side filtering (resolved the open question, alice was leaning this way)

## Handoff Note
Filter works for valid values with full test coverage. The ONLY thing left is
returning a 400 for invalid `status` values (e.g. `?status=foo`). The validation
belongs in the router before the filter call. Small change — should finish in one step.
