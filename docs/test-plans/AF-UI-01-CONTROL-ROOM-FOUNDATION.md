# AF-UI-01 — Control Room Foundation Test Plan

Status: Approved for implementation by the Project Owner on 2026-09-09.

## Scope

Verify the route-aware Console shell, role-aware navigation, Human attention inbox,
Run status filters and responsive navigation without changing authorization or
mutation behavior.

## Unit Tests

1. Run classification maps `pending|running` to Active,
   `waiting_clarification|waiting_approval` to Needs attention, `completed` to
   Completed and `failed|rejected|cancelled` to Failed/review states.
2. Unknown statuses remain visible in All and are not promoted to success.

## Component Tests

1. Overview, New Run and Run detail paths expose the correct global
   `aria-current="page"`; dead page-local links are absent.
2. New Run is rendered only when the server-approved prop allows it.
3. Developer attention copy identifies clarification; Reviewer attention copy
   identifies exact-action approval.
4. All/Active/Needs attention/Completed/Failed controls filter rows, expose pressed
   state and announce the visible count.
5. An empty filter renders a truthful empty result and can return to All.

## Integration Tests

1. Existing server page continues to pass only Run summaries and capability-derived
   booleans into the client workbench.
2. Existing BFF/auth/session/mutation tests remain unchanged and pass.
3. Next.js production build succeeds without a live Core dependency at build time.

## Negative / Security Tests

1. Reviewer navigation does not expose New Run.
2. Filter controls do not create a permission or mutation path.
3. No local Persona token or credential is added to rendered props, HTML or tests.
4. Status and action semantics remain legible without color.

## Fault Injection

- Retain the existing disconnected Dashboard path when Core loading fails.
- Verify a filter with zero matching Runs renders a bounded empty state.

## Fixtures

- Bounded Run summaries for running, waiting clarification, waiting approval,
  completed, failed and unknown status cases.
- Developer and Reviewer navigation props; no real token or external repository.

## Expected Results

- Focused tests fail before implementation and pass after the smallest scoped change.
- Full Console Vitest, ESLint, TypeScript and production build pass.
- At 1440px, 768px and 390px, navigation remains labeled and does not cover content.
- Browser console has no application errors on Dashboard and New Run.

## Commands

```powershell
npm.cmd --prefix web/console run test:run
npm.cmd --prefix web/console run lint
npm.cmd --prefix web/console run typecheck
npm.cmd --prefix web/console run build
docker compose --env-file .tmp/mvp.env -f compose.yaml -f compose.local-mvp.yaml ps
```

## Evidence

- Record focused and full test totals, lint/type/build results, generated routes,
  container health and browser screenshots/snapshots at desktop and mobile widths.

## Limitations

- This slice validates the local Console and presentation behavior only.
- It does not certify production OIDC deployment, real GitHub writes, artifact
  redesign or Run-detail approval UX.
