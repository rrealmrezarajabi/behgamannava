This file is a merged representation of a subset of the codebase, containing files not matching ignore patterns, combined into a single document by Repomix.

# File Summary

## Purpose
This file contains a packed representation of a subset of the repository's contents that is considered the most important context.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Files matching these patterns are excluded: node_modules/**, .git/**, .next/**, dist/**, build/**, coverage/**
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
```
app/
  (auth)/
    login/
      page.tsx
  (public)/
    page.tsx
  admin/
    categories/
      page.tsx
    messages/
      page.tsx
    products/
      page.tsx
    services/
      page.tsx
    layout.tsx
    page.tsx
  api/
    auth/
      [...nextauth]/
        route.ts
  favicon.ico
  globals.css
  layout.tsx
components/
  layout/
    admin-header.tsx
    admin-nav-items.ts
    admin-sidebar.tsx
  ui/
    alert-dialog.tsx
    avatar.tsx
    badge.tsx
    button.tsx
    card.tsx
    dialog.tsx
    dropdown-menu.tsx
    input.tsx
    select.tsx
    separator.tsx
    sheet.tsx
    skeleton.tsx
    sonner.tsx
    table.tsx
    textarea.tsx
docs/
  ARCHITECTURE.md
  ERROR_HANDLING.md
features/
  auth/
    actions/
      auth.actions.ts
    components/
      login-form.tsx
      logout-button.tsx
    schemas/
      credentials.schema.ts
lib/
  utils.ts
prisma/
  migrations/
    20260719112839_init/
      migration.sql
    migration_lock.toml
  schema.prisma
  seed.ts
public/
  file.svg
  globe.svg
  next.svg
  vercel.svg
  window.svg
shared/
  auth/
    auth.ts
  db/
    prisma.ts
  errors/
    index.ts
    report-error.ts
    to-action-result.ts
  types/
    action-result.ts
.gitignore
components.json
docker-compose.yml
eslint.config.mjs
next.config.ts
package.json
postcss.config.mjs
prisma.config.ts
proxy.ts
README.md
tsconfig.json
```
