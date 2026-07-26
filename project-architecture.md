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
    contact/
      page.tsx
    products/
      page.tsx
    services/
      page.tsx
    layout.tsx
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
    uploads/
      route.ts
  favicon.ico
  global-error.tsx
  globals.css
  layout.tsx
components/
  layout/
    admin-header.tsx
    admin-nav-items.ts
    admin-sidebar.tsx
    footer.tsx
    hero-profile-card.tsx
    hero.tsx
    navbar.tsx
    public-page-hero.tsx
  motion/
    variants.ts
  shared/
    image-upload.tsx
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
  BEHGAMAN_DESIGN_SYSTEM_v2_DARK.md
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
    types/
      auth.types.ts
      index.ts
    index.ts
  category/
    actions/
      category.actions.ts
    components/
      category-create-dialog.tsx
      category-table.tsx
      create-category-form.tsx
      delete-category-button.tsx
      update-category-dialog.tsx
      update-category-form.tsx
    schemas/
      category.schema.ts
    server/
      queries/
        get-categories-admin.ts
        get-categories.ts
      use-cases/
        create-category.ts
        delete-category.ts
        update-category.ts
    types/
      category.types.ts
      index.ts
    index.ts
  contact/
    actions/
      contact.action.ts
    components/
      contact-message-form.tsx
      contact-message-status-badge.tsx
      contact-message-table.tsx
      contact-page-content.tsx
      delete-contact-message-button.tsx
      view-contact-message-dialog.tsx
    schemas/
      contact.schema.ts
    server/
      queries/
        get-contact-messages-admin.ts
      use-cases/
        create-contact-message.ts
        delete-contact-message.ts
        update-contact-message-status.ts
    index.ts
    types.ts
  product/
    actions/
      product.actions.ts
    components/
      create-product-form.tsx
      delete-product-button.tsx
      product-category-filter.tsx
      product-create-dialog.tsx
      product-table.tsx
      public-product-grid.tsx
      update-product-dialog.tsx
      update-product-form.tsx
    schemas/
      product.schema.ts
    server/
      queries/
        get-products-admin.ts
        get-products.ts
      use-cases/
        create-product.ts
        delete-product.ts
        update-product.ts
    types/
      actions.ts
      dto.ts
      index.ts
      inputs.ts
      ui.ts
    index.ts
  service/
    actions/
      service.actions.ts
    components/
      create-service-form.tsx
      delete-service-button.tsx
      public-service-grid.tsx
      service-create-dialog.tsx
      service-table.tsx
      update-service-dialog.tsx
      update-service-form.tsx
    schemas/
      service.schema.ts
    server/
      queries/
        get-services-admin.ts
        get-services.ts
      use-cases/
        create-service.ts
        delete-service.ts
        update-service.ts
    types/
      actions.ts
      dto.ts
      index.ts
      inputs.ts
      ui.ts
    index.ts
lib/
  slug-generator.ts
  utils.ts
prisma/
  migrations/
    20260719112839_init/
      migration.sql
    20260721100021_add_category_and_product/
      migration.sql
    20260721100329_add_price_to_product/
      migration.sql
    20260722123527_make_product_description_optional/
      migration.sql
    20260723071751_add_service_model/
      migration.sql
    20260725095104_add_contact_message/
      migration.sql
    20260725100132_change_contact_message/
      migration.sql
    migration_lock.toml
  schema.prisma
  seed.ts
public/
  images/
    Hero/
      hero-1.png
      hero-2.png
      hero-3.png
      hero-4.png
    products/
      .gitkeep
    services/
      .gitkeep
      1770114236851-network.png
      1770114942549-network.png
      1770114950290-santreal.png
      1770114955639-tamirat.png
    profile.jpg
shared/
  auth/
    auth.ts
  db/
    prisma.ts
  errors/
    index.ts
    report-error.ts
    to-action-result.ts
  rate-limit/
    get-client-ip.ts
    limiter.ts
    redis.ts
  storage/
    local-storage.ts
  types/
    action-result.ts
    f2f.d.ts
.gitignore
components.json
docker-compose.yml
eslint.config.mjs
instrumentation-client.ts
instrumentation.ts
next.config.ts
package.json
postcss.config.mjs
prisma.config.ts
proxy.ts
README.md
sentry.edge.config.ts
sentry.server.config.ts
tsconfig.json
```
