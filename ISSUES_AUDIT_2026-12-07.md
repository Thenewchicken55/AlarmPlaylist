# AlarmPlaylist — Audit & Improvement Plan (2026-12-07)

## Scope

Quick local audit of `Thenewchicken55/AlarmPlaylist` (React 19 + Vite PWA + Tauri alarm clock). Automated subagent audit hit usage limit; this is a targeted manual pass. Repo has local modified file `src/test/utils.time.test.ts` left untouched.

## Baseline

- Stack: React 19, TS, Vite 8, Zustand, Dexie, Howler/YouTube iframe/Web Audio fallback, Vitest + Playwright.
- Scripts present: dev/build/test/lint/format/tauri.
- CI workflows exist (`.github/workflows/*`); release/green status not verified live here.

## Risks / improvement areas (targeted)

- [ ] **Alarm reliability edge cases**: validate scheduler behavior across timezone/DST changes, tab throttling, sleep/wake, missed alarms, and duplicate-fire prevention.
- [ ] **Audio/playback fallback**: ensure YouTube/local/fallback alarm paths fail gracefully (autoplay restrictions, missing file, network errors) and always surface audible fallback.
- [ ] **PWA/service worker behavior**: test SW update flow, notification click routing, periodic/background sync support guards, and cache/versioning.
- [ ] **Tauri desktop parity**: verify alarm scheduling/notifications/audio autoplay behavior in Tauri webview vs browser.
- [ ] **State/storage migrations**: Dexie schema upgrades and corrupted storage recovery need explicit tests.
- [ ] **Accessibility/UX**: keyboard/screen-reader for alarm dismiss/snooze, focus trapping on alarm overlay, mobile foreground guidance.

## Testing gaps

- [ ] Unit tests for DST/timezone boundaries, next-occurrence calculation, snooze/dismiss, and missed-alarm recovery.
- [ ] Integration tests for alarm firing + notification + audio fallback path.
- [ ] Playwright E2E for create/edit alarm, import playlist, alarm overlay actions.
- [ ] PWA install/update/offline smoke tests.

## CI/CD / security

- [ ] Ensure CI runs lint + test + build + e2e (as configured) and is green on main.
- [ ] Add dependency audit/update automation (Dependabot/Renovate).
- [ ] Review notification permission/privacy copy; keep YouTube API key local-only and never logged.

## Similar repos / patterns to study

- PWA alarm/timer apps with robust missed-alarm recovery and notification fallbacks.
- Tauri + React apps with tested webview notification/audio behavior.
- Dexie-backed apps with migration test fixtures.

## Suggested agent skills/tooling

- “Time/DST regression” skill (timezone boundary test matrix).
- “PWA alarm reliability” skill (visibility change, SW, notifications, wake lock).
- “Tauri parity smoke” skill (desktop build smoke + alarm flow).

## Implementation plan

1. Add time/DST/missed-alarm regression tests around scheduler/utils.
2. Harden alarm fire path with explicit fallback chain and telemetry/logging guards.
3. Add Playwright alarm-flow E2E and SW update tests.
4. Verify/repair CI workflow completeness and release pipeline.
