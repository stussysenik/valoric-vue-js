# openspec/ — the change-spec registry

OWNS: The machine-readable change registry that drives every spec-gated mutation.

REFUSES:
- Will not land a change without a named falsifier.
- Will not let prose stand as proof — a spec is a gate, not a sentence.

DONE:
Every change lives at `openspec/changes/<name>/` with:
- `proposal.md` — Why, What Changes, Capabilities, Non-goals
- `specs/<name>/spec.md` — SHALL requirements with GIVEN/WHEN/THEN scenarios
- `tasks.md` — Ordered, verifiable task checklist

Living specs live at `openspec/specs/<name>/spec.md`.
