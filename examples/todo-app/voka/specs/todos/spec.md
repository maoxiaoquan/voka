---
schema: spec@1
id: todos
title: Todo Management
status: accepted
requires: [storage]
produces: [api-contract]
tags: [core]
owners: []
applies-skills: [tdd, code-review]
---

# Todo Management

## Purpose
Create, read, update, and complete todos. Builds on the storage layer.

## Requirements
#### REQ-1 The system SHALL create a todo with a title
#### Scenario: create
- WHEN a user adds a todo titled "Buy milk"
- THEN a todo with that title and a pending status is stored

#### REQ-2 The system SHALL mark a todo complete
#### Scenario: complete
- WHEN a user completes a pending todo
- THEN its status becomes done and it remains in the list

#### REQ-3 The system SHALL reject empty titles
#### Scenario: empty title rejected
- WHEN a user adds a todo with a blank title
- THEN the request is rejected with a validation error
