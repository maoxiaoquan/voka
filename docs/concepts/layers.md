# The Four Layers

viko is built on four artifact kinds, each with a single responsibility. Together they cover what to build, how to behave, how to sequence, and where you are.

```
┌─────────────────────────────────────────────────────────┐
│  Skills        when the agent should do something        │
├─────────────────────────────────────────────────────────┤
│  Workflows     how to sequence steps into a flow         │
├─────────────────────────────────────────────────────────┤
│  Specs         what the system should do (the contract)  │
├─────────────────────────────────────────────────────────┤
│  Sessions      where the current work is (resumable)     │
└─────────────────────────────────────────────────────────┘
```

## Specs — the contract

What the system does, as observable behavior. The source of truth. Everything else references specs: changes modify them, skills apply to them, sessions target them, workflows produce them.

## Skills — the behavior

When an agent should apply a technique (TDD, debugging, code review). Discovered by `description`, enforced by pressure tests. Skills are the methodology layer — they make "good engineering" reliable instead of aspirational.

## Workflows — the sequence

How to chain steps into a repeatable flow (specify → plan → implement). Each step can invoke a skill or produce an artifact. Workflows become slash commands in every tool.

## Sessions — the state

Where the current line of work is. This is the layer other tools lack — and the reason they lose context across tools and sessions. A session is resumable: any agent reads it and continues.

## Why four, not one

Each layer answers a different question, and conflating them is what breaks context. If "where are we" lives in chat history (no session layer), tool switches lose it. If "how to behave" is hardcoded per tool (no skill layer), you rewrite it for every tool. The separation is the design.

## One graph links them

All four link into a single dependency graph that `viko validate` checks. [See the DAG →](./dag)
