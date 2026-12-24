# Database Schema (SQLite)

Persisted locally via `bun:sqlite` (path from `DATABASE_URL`, default `./data/usecaser.sqlite`) with `PRAGMA foreign_keys = ON` and `PRAGMA journal_mode = WAL`.

## Tables

- **`projects`**
    - `id` (`TEXT PRIMARY KEY`)
    - `name` (`TEXT NOT NULL`)
    - `description` (`TEXT NOT NULL DEFAULT ''`)
    - `created_at` (`TEXT NOT NULL`)
    - `updated_at` (`TEXT NOT NULL`)

- **`user_types`**
    - `id` (`TEXT PRIMARY KEY`)
    - `project_id` (`TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE`)
    - `name` (`TEXT NOT NULL`)
    - `description` (`TEXT NOT NULL DEFAULT ''`)
    - `sort_order` (`INTEGER NOT NULL DEFAULT 0`)
    - `created_at` (`TEXT NOT NULL`)

- **`capabilities`**
    - `id` (`TEXT PRIMARY KEY`)
    - `project_id` (`TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE`)
    - `title` (`TEXT NOT NULL`)
    - `notes` (`TEXT NOT NULL DEFAULT ''`)
    - `status` (`TEXT NOT NULL DEFAULT 'draft'` — `'draft' | 'ready' | 'done'`)
    - `sort_order` (`INTEGER NOT NULL DEFAULT 0`)
    - `created_at` (`TEXT NOT NULL`)

- **`capability_user_types`** (many-to-many link between User Types and Capabilities)
    - `capability_id` (`TEXT NOT NULL REFERENCES capabilities(id) ON DELETE CASCADE`)
    - `user_type_id` (`TEXT NOT NULL REFERENCES user_types(id) ON DELETE CASCADE`)
    - `PRIMARY KEY (capability_id, user_type_id)`

- **`scenarios`**
    - `id` (`TEXT PRIMARY KEY`)
    - `capability_id` (`TEXT NOT NULL REFERENCES capabilities(id) ON DELETE CASCADE`)
    - `user_type_id` (`TEXT REFERENCES user_types(id) ON DELETE SET NULL`) — `NULL` applies to all assigned User Types; non-null targets a specific role when shared behavior differs
    - `given_text` (`TEXT NOT NULL DEFAULT ''`) — optional precondition
    - `when_text` (`TEXT NOT NULL`) — trigger / condition
    - `then_text` (`TEXT NOT NULL`) — expected system outcome
    - `sort_order` (`INTEGER NOT NULL DEFAULT 0`)
    - `created_at` (`TEXT NOT NULL`)
