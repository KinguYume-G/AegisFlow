# AF-UI-01 — Action-first Console Foundation and Dashboard

Status: Approved for implementation by the Project Owner on 2026-09-09.

## Problem

The Console proves the local governed delivery loop, but its global navigation and
Dashboard still behave like a technical showcase. The Overview link is visually
active on every route, two global links resolve to page-local anchors that do not
exist everywhere, the marketing hero pushes active work below the fold, and the
Run list does not help each actor isolate the Runs requiring Human attention.
Tablet navigation removes readable labels and the mobile bottom bar can cover the
end of long forms.

## Objective

Make the existing Console shell and Dashboard operate as the first slice of an
**AegisFlow Control Room**:

- route-aware global navigation with truthful active state;
- role-aware access without moving authorization into the browser;
- a compact product posture header and an action-first Human attention inbox;
- explicit Run-status filters with announced result counts;
- readable, reachable navigation at desktop, tablet and mobile widths.

## Non-Goals

- No Core API, database, OIDC, RBAC, CSRF, policy, approval or Agent change.
- No Workflow Builder, new application pack, arbitrary Agent creation or chat UI.
- No Run-detail information-architecture or typed-artifact redesign; those belong
  to later Epic slices.
- No new dependency, design framework or real GitHub side effect.

## Relevant Documents / ADRs

- GitHub Epic #128 and ready implementation Issue #129.
- `docs/DESIGN_BLUEPRINT.md`, `docs/00_PROJECT_CHARTER.md` and
  `docs/02_ARCHITECTURE.md`.
- ADR-0007 fixed RBAC/contextual policy and ADR-0014 local MVP profile.
- `docs/08_TEST_STRATEGY.md`, `docs/19_SECURITY_STANDARD.md` and the existing
  AF-R07 Console design/test evidence.

## Affected Modules

- `web/console/src/app/layout.tsx` and `globals.css`.
- A small client-only global-navigation component.
- `web/console/src/app/page.tsx` and a client-only Dashboard workbench component.
- Focused Vitest component tests and Console documentation/traceability.

## Proposed Flow

```text
Server Component loads tenant/session/capabilities/Run summaries
  -> renders compact Control Room posture
  -> passes bounded Run summaries and existing capabilities to Work Queue
  -> client-only filter state chooses a visible subset
  -> links navigate to the authoritative Run detail route
```

The global shell derives active presentation from `usePathname()`. It does not
derive capabilities: the server continues to decide which links are rendered.

## State Ownership

- PostgreSQL/Core remain the source of Run, identity, role and capability facts.
- Next.js Server Components remain responsible for initial authorized reads.
- The browser owns only ephemeral `all|active|attention|completed|failed` display
  filter state. It stores nothing and grants no authority.
- Temporal and LangGraph ownership is unchanged.

## External Side Effects

AF-UI-01 introduces none. Existing Create/Clarify/Approve mutations are unchanged.
Dashboard and navigation actions are reads or local presentation changes.

## Idempotency

No new side effect or idempotency key exists. Existing BFF mutation idempotency and
Core enforcement remain untouched.

## Failure Modes

- Empty filter: render a scoped empty result and a one-click path back to All.
- Core unavailable: preserve the current truthful disconnected state.
- Unknown Run status: include it in All, do not silently classify it as success.
- JavaScript unavailable: the server-rendered Run inventory remains visible; client
  enhancement is not an authorization boundary.
- Narrow viewport: global navigation moves to a bottom bar with reserved safe-area
  space rather than covering content.

## Security Impact

- No token, tenant selector or capability decision is serialized for a new purpose.
- New Run remains absent for actors without the existing server-provided capability.
- Status and access facts use visible text rather than color alone.
- Consent surfaces remain unchanged in this slice; the shell continues to identify
  the active actor and local dry-run posture.

## Test Plan

See `docs/test-plans/AF-UI-01-CONTROL-ROOM-FOUNDATION.md`. Tests are written before
implementation for route truth, role visibility, attention classification and
filter behavior, followed by full Console quality and browser checks.

## Observability

No telemetry schema changes. The Dashboard renders only existing Run summaries and
profile facts. Browser evidence records console errors and responsive states.

## Documentation Updates

- Add AF-UI-01 to the traceability matrix.
- Record actual commands, browser evidence, limitations and changed files in a
  handoff before PR review.
- Link #129 from tracking Epic #128.

## Rollback

Revert the AF-UI-01 frontend commit/PR. No migration, data repair or backend
rollback is required.

## Open Questions

None for this slice. Run Workbench and approval redesign remain bounded follow-up
Issues under #128.
