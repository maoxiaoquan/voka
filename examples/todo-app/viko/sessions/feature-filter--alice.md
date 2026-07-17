---
schema: session@1
id: feature-filter--alice
title: Add todo filtering by status
target-spec: todos
current-tasks:
  - REQ-1 filter endpoint
completed-tasks:
  - data model for filter param
next-steps:
  - Wire the filter param into the list endpoint
  - Add tests for the all/active/completed filters
  - Handle invalid filter values with a 400
open-questions:
  - Should "completed" filter also accept a date range, or is status enough for v1?
  - Does the filter apply client-side or server-side? (leaning server-side for now)
last-agent: codex
updated-at: 2026-07-17T14:30:00Z
---

# Add todo filtering by status

## Current Goal
Users want to view only active or only completed todos.

## Progress Log
- (14:00) data model for filter param done
- (14:30) started REQ-1 filter endpoint, left off mid-implementation

## Decisions Made
- Filter param name: `status` with values `all` | `active` | `completed`
- Default: `all` (backward compatible)

## Handoff Note
The filter logic is half-written in `src/todos/filter.ts`. The list endpoint in
`src/todos/router.ts` is NOT yet wired to it. Start there.
