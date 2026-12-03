# ADR-002: Offline workout log and player state machine

- **Status:** Proposed (accepted when this PR merges)
- **Date:** 2026-12-03
- **Related:** [Engineering rulebook](../ENGINEERING_RULES.md) (offline-first workout logging, state machines) · [ADR-001](001-styling-and-design-system.md)

## Decision

1. **Local store: MMKV** (`react-native-mmkv` 4, Nitro Modules) behind a `KeyValueStore` adapter in `apps/mobile/src/lib`. Sessions and sets are stored as validated `snake_case` rows (the same Zod schemas as the server, from `packages/api`).
2. **Write queue: pure functions in `packages/core/src/sync`**, persisted in MMKV by the workout-log repository. Ops are keyed by the row's client UUID; re-enqueuing a row replaces the queued op in place (last write wins per row); the queue drains strictly in order so a session reaches the server before its sets; retryable failures back off exponentially (2 s to 5 min), permanent ones are dropped and reported.
3. **Workout player: a typed reducer in `packages/core`** (`ready → working ⇄ resting → finished`), not XState. Time and ids are passed in with each event, so it is pure and fully unit-tested; `useWorkoutPlayer` only feeds it events.
4. **Remote gateway interface** (`RemoteWorkoutGateway`): upserts keyed by client UUID. This PR ships a mock gateway (prototype phase); the Supabase gateway, migrations and RLS tests come next without touching hooks or screens.

## Why

- **MMKV over SQLite:** the workout log is small (a session is ~20 rows) and read by key, so a synchronous key-value store is simpler and faster on a mid-range Android than SQL. Unistyles already requires Nitro Modules and a dev client, so MMKV adds no new native constraints. Revisit if we need queries across many sessions on device (history charts offline); then move the repository to `expo-sqlite` without changing its interface.
- **Typed reducer over XState:** the player has four states and nine events. A discriminated union gives exhaustive `switch` checking in `tsc`, no runtime dependency, and 100% test coverage. Onboarding and paywall can reuse the same pattern; adopt XState only if a machine needs parallel or nested states.
- **Pure queue in core:** ordering, backoff and last-write-wins are the risky parts of offline sync, so they live where they can be tested without React or storage.

## Consequences

- Device storage is treated as an untrusted boundary: rows are parsed with Zod on read, so a corrupted entry fails loudly instead of crashing a screen later.
- Conflict policy is last-write-wins per set row, as the rulebook specifies. Two devices editing the same set offline will keep the later write.
- No Expo Go (already true from ADR-001).
