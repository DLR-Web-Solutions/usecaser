# Global Business Rules

- **Primary Flow:** Authoring starts by picking or creating a **Project**, adding **User Types**, typing **Capabilities** ("what it can do") under a User Type, and adding **"When..." Scenarios** (`Given` optional, `When` action/condition, `Then` expected outcome).
- **Shared Capabilities:** A capability belongs to a project and must stay linked to **at least one** User Type. Capabilities can be shared across multiple User Types (and viewed/toggled in the Role × Capability matrix).
- **Role-Specific Scenarios:** A scenario inside a shared capability defaults to **All assigned User Types** (`userTypeId = null`), or may optionally target a specific User Type when behavior diverges by role.
- **Data Persistence:** Every mutation persists immediately to local SQLite (`DATABASE_URL`). JSON export/import provides portable backup/transfer without external accounts.
- **Clean Markdown Output:** Markdown output stays deterministic, plainspoken, and immediately usable as product specs or AI coding-agent prompts.
- **No Soft Deletes / No Tenancy:** Deleting a project, user type, capability, or scenario removes it cleanly (with foreign-key cascades). When deleting a User Type, capabilities shared with other User Types stay linked to the remaining User Types; capabilities exclusive to the deleted User Type are removed.
