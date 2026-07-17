---
schema: spec@1
id: storage
title: Todo Storage
status: accepted
requires: []
produces: [data-model]
tags: [core]
owners: []
applies-skills: [tdd]
---

# Todo Storage

## Purpose
Define how todos are persisted and retrieved. Foundation that every other feature depends on.

## Requirements
#### REQ-1 The system SHALL persist todos across restarts
#### Scenario: todo survives restart
- WHEN a user creates a todo and the process restarts
- THEN the todo is still present

#### REQ-2 The system SHALL retrieve all todos in creation order
#### Scenario: ordered retrieval
- WHEN the user requests the todo list
- THEN todos are returned oldest-first
