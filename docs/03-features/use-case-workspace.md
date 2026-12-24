# Use Case Workspace & Export

## Views

1. **Builder (`/`)**:
    - Project selector + create/edit/delete project modal/drawer.
    - User Types rail (mobile selector + desktop rail) with create/edit/delete User Type.
    - Capability list for the selected User Type with search, status filter (`all`, `draft`, `ready`, `done`), sort (`order`, `title`, `status`), quick-add capability form, status toggle, shared-role linking checkboxes, and delete.
    - Scenario list nested inside each Capability: optional `Given` precondition, required `When` trigger/action, required `Then` expected outcome, optional role scope (`All assigned` or specific User Type), inline edit, and delete.
    - Collapsible live Markdown preview drawer / side panel with 1-click Copy.
2. **Matrix (`/matrix` or tab)**:
    - Interactive Role × Capability permissions table with search/filter and direct checkbox toggling to link/unlink capabilities across User Types (preventing unlinking the last remaining User Type).
3. **Markdown Spec (`/export` or tab)**:
    - Full-view Markdown generator with grouping toggle (`By User Type` vs `By Capability`), 1-click Copy, `.md` file download, and portable JSON export/import.
4. **Kitchen Sink (`/kitchen-sink`)**:
    - Renders theme swatches, typography scale, and all shared UI primitives (`src/client/components/ui/`) across variants, states, and a `~390px` mobile column.

## API Endpoints

- `GET /health` — liveness check (`200 ok`)
- `GET /ready` — SQLite readiness check (`200 ok`)
- `GET /api/projects` — list projects with summary counts
- `POST /api/projects` — create project (optionally seeded with starter template or blank)
- `GET /api/projects/:projectId` — full hydrated project tree (user types, capabilities, scenarios)
- `PATCH /api/projects/:projectId` — update project name/description
- `DELETE /api/projects/:projectId` — delete project
- `GET /api/projects/:projectId/markdown?groupBy=role|capability` — render clean Markdown spec
- `GET /api/projects/:projectId/export` — export portable JSON bundle
- `POST /api/projects/import` — import portable JSON bundle as a new project
- `POST /api/projects/:projectId/user-types` — create User Type
- `PATCH /api/user-types/:id` — update User Type
- `DELETE /api/user-types/:id` — delete User Type
- `POST /api/projects/:projectId/capabilities` — create Capability linked to `userTypeIds[]`
- `PATCH /api/capabilities/:id` — update Capability title, notes, status, or `userTypeIds[]`
- `DELETE /api/capabilities/:id` — delete Capability
- `POST /api/capabilities/:capabilityId/scenarios` — create Scenario (`givenText?`, `whenText`, `thenText`, `userTypeId?`)
- `PATCH /api/scenarios/:id` — update Scenario
- `DELETE /api/scenarios/:id` — delete Scenario
