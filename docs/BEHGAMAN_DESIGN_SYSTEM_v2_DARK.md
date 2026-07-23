# BEHGAMAN DESIGN SYSTEM v2.0

## Philosophy

A professional B2B technology platform with a refined, trustworthy, engineering-led visual identity.

- Public Website: Dark First
- Admin Dashboard: Dark First
- Brand Color: Blue only
- Visual Tone: Premium, calm, precise, reliable
- Focus: Trust, Reliability, Engineering Quality
- Decoration Rule: Depth through surfaces, spacing, typography, and subtle light — not visual noise

---

## Theme Strategy

Both products use a dark visual language, but they must not look identical:

- **Public Website:** More spacious, elegant, atmospheric, and presentation-focused.
- **Admin Dashboard:** More compact, neutral, data-focused, and operational.
- **Public pages may use a restrained blue glow or gradient in hero areas only.**
- **Admin pages should remain flatter and quieter to protect readability.**

Never use `#000000` as a page background. Dark surfaces must use deep navy and slate tones.

---

## Core Brand Palette

| Token | Value | Usage |
|---|---:|---|
| `blue-50` | `#EFF6FF` | Very light blue text or rare light surfaces |
| `blue-100` | `#DBEAFE` | Highlighted text on dark backgrounds |
| `blue-200` | `#BFDBFE` | Soft accent details |
| `blue-300` | `#93C5FD` | Secondary accent and charts |
| `blue-400` | `#60A5FA` | Links, focus rings, icon highlights |
| `blue-500` | `#3B82F6` | Bright accent, selected indicators |
| `blue-600` | `#2563EB` | Primary brand and primary buttons |
| `blue-700` | `#1D4ED8` | Primary hover and active states |
| `blue-800` | `#1E40AF` | Deep branded surfaces |
| `blue-900` | `#1E3A8A` | Dark brand details |
| `blue-950` | `#172554` | Deep blue background tint |

### Primary Brand Tokens

| Token | Value |
|---|---:|
| `brand-primary` | `#2563EB` |
| `brand-primary-hover` | `#1D4ED8` |
| `brand-primary-active` | `#1E40AF` |
| `brand-primary-soft` | `rgba(37, 99, 235, 0.14)` |
| `brand-highlight` | `#60A5FA` |
| `brand-focus-ring` | `rgba(96, 165, 250, 0.35)` |

**Rule:** Blue is the only decorative brand color. Green, amber, and red are reserved for functional feedback.

---

## Public Website — Dark Theme

The public website should feel premium, spacious, and visually memorable without becoming flashy.

### Public Color Tokens

| Token | Value | Usage |
|---|---:|---|
| `public-bg` | `#07111F` | Main page background |
| `public-bg-alt` | `#0B1628` | Alternating sections |
| `public-surface` | `#101C2F` | Cards and content blocks |
| `public-surface-elevated` | `#16243A` | Modals, featured cards, floating elements |
| `public-surface-hover` | `#1B2B44` | Hovered cards and interactive surfaces |
| `public-surface-active` | `#203451` | Pressed or selected surface |
| `public-border` | `#24344D` | Default border |
| `public-border-strong` | `#334A68` | Emphasized border |
| `public-text-primary` | `#F8FAFC` | Headings and primary content |
| `public-text-secondary` | `#CBD5E1` | Body text |
| `public-text-muted` | `#94A3B8` | Metadata and supporting copy |
| `public-text-disabled` | `#64748B` | Disabled text |
| `public-link` | `#60A5FA` | Inline links |
| `public-link-hover` | `#93C5FD` | Link hover |
| `public-overlay` | `rgba(2, 8, 23, 0.72)` | Modal and drawer backdrop |

### Public Hero Gradient

Use only in hero sections or one major campaign block per page:

```css
background: linear-gradient(
  135deg,
  #07111F 0%,
  #0B1628 52%,
  #102A56 100%
);
```

Optional blue glow behind a product preview:

```css
background: radial-gradient(
  circle,
  rgba(37, 99, 235, 0.22) 0%,
  rgba(37, 99, 235, 0.08) 38%,
  rgba(37, 99, 235, 0) 72%
);
```

Do not place the glow behind body text. Do not use more than one strong glow in the visible viewport.

---

## Admin Dashboard — Dark Theme

The dashboard should feel denser, calmer, and more neutral than the public website.

### Admin Color Tokens

| Token | Value | Usage |
|---|---:|---|
| `admin-bg` | `#060D19` | Main application canvas |
| `admin-sidebar` | `#0A1322` | Sidebar background |
| `admin-panel` | `#0F1A2B` | Main panels and cards |
| `admin-panel-elevated` | `#162238` | Dropdowns, dialogs, elevated panels |
| `admin-panel-hover` | `#1B2A41` | Hovered rows and controls |
| `admin-panel-active` | `#20334F` | Selected rows and active controls |
| `admin-input` | `#0B1525` | Form inputs |
| `admin-border` | `#26364D` | Default dividers and borders |
| `admin-border-strong` | `#3A4C66` | Focused or emphasized border |
| `admin-text-primary` | `#F1F5F9` | Main text and values |
| `admin-text-secondary` | `#C3CEDD` | Secondary labels and content |
| `admin-text-muted` | `#8FA0B7` | Metadata and helper text |
| `admin-text-disabled` | `#607089` | Disabled text |
| `admin-overlay` | `rgba(2, 6, 23, 0.78)` | Modal backdrop |

### Public vs Admin Separation

- Public surfaces may use subtle gradients and larger empty areas.
- Admin surfaces must use solid fills for predictable readability.
- Public cards use larger radius and softer shadows.
- Admin cards use smaller radius, thin borders, and minimal shadows.

---

## Functional Colors

Functional colors are not decorative. Use them only when a state has a clear meaning.

| State | Base | Soft Surface | Border | Text/Icon |
|---|---:|---:|---:|---:|
| Success | `#22C55E` | `#052E16` | `#166534` | `#86EFAC` |
| Warning | `#F59E0B` | `#451A03` | `#92400E` | `#FCD34D` |
| Danger | `#EF4444` | `#450A0A` | `#991B1B` | `#FCA5A5` |
| Info | `#3B82F6` | `#172554` | `#1D4ED8` | `#93C5FD` |

### Functional Color Rules

1. Never use green for decorative buttons.
2. Never use amber as a brand accent.
3. Never use red for emphasis unless there is danger, failure, deletion, or destructive action.
4. Status badges must use the soft surface, border, and text tokens from the same row.
5. Do not communicate status through color alone; include a label or icon.

---

## Typography

### Font Family

```css
font-family: "Vazirmatn", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

### Type Scale

| Token | Size | Line Height | Weight | Usage |
|---|---:|---:|---:|---|
| `text-xs` | `12px` | `18px` | `400–500` | Metadata, captions |
| `text-sm` | `14px` | `22px` | `400–600` | Labels, table content |
| `text-base` | `16px` | `26px` | `400–600` | Default body text |
| `text-lg` | `18px` | `30px` | `500–600` | Intro text, card titles |
| `text-xl` | `20px` | `32px` | `600` | Section title |
| `text-2xl` | `24px` | `38px` | `600–700` | Page title |
| `text-3xl` | `30px` | `44px` | `700` | Large section heading |
| `text-4xl` | `36px` | `52px` | `700` | Public page heading |
| `text-5xl` | `48px` | `64px` | `700` | Desktop hero heading |
| `text-6xl` | `60px` | `76px` | `700` | Rare campaign hero |

Use `60px` only on wide desktop layouts. Avoid more than three font sizes in one component.

---

## Spacing Scale

| Token | Value |
|---|---:|
| `space-1` | `4px` |
| `space-2` | `8px` |
| `space-3` | `12px` |
| `space-4` | `16px` |
| `space-6` | `24px` |
| `space-8` | `32px` |
| `space-12` | `48px` |
| `space-16` | `64px` |
| `space-24` | `96px` |
| `space-32` | `128px` |

Prefer spacing over decorative separators. Public sections should normally use `64–128px` vertical spacing. Admin panels should normally use `16–32px` internal spacing.

---

## Radius

| Token | Value | Usage |
|---|---:|---|
| `radius-sm` | `8px` | Tags, compact controls |
| `radius-md` | `12px` | Inputs, buttons, admin cards |
| `radius-lg` | `16px` | Public cards, dialogs |
| `radius-xl` | `24px` | Hero media, featured public sections |
| `radius-full` | `999px` | Pills and circular controls |

Do not mix more than two radius values inside one component group.

---

## Shadows

Dark interfaces require restrained shadows. Borders are usually more important than shadows.

```css
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.28);
--shadow-md: 0 8px 24px rgba(0, 0, 0, 0.30);
--shadow-lg: 0 20px 48px rgba(0, 0, 0, 0.36);
--shadow-blue: 0 16px 48px rgba(37, 99, 235, 0.18);
```

Use `shadow-blue` only for one high-priority public element, never across the admin dashboard.

---

## Buttons

### Primary Button

| State | Background | Text | Border |
|---|---:|---:|---:|
| Default | `#2563EB` | `#FFFFFF` | `#2563EB` |
| Hover | `#1D4ED8` | `#FFFFFF` | `#1D4ED8` |
| Active | `#1E40AF` | `#FFFFFF` | `#1E40AF` |
| Focus Ring | `rgba(96, 165, 250, 0.35)` | — | `#60A5FA` |
| Disabled | `#334155` | `#94A3B8` | `#334155` |

### Secondary Button

| State | Background | Text | Border |
|---|---:|---:|---:|
| Default | `transparent` | `#CBD5E1` | `#334155` |
| Hover | `#172338` | `#F8FAFC` | `#475569` |
| Active | `#1E293B` | `#F8FAFC` | `#64748B` |
| Disabled | `transparent` | `#64748B` | `#26364D` |

### Ghost Button

- Default text: `#CBD5E1`
- Hover background: `rgba(148, 163, 184, 0.10)`
- Active background: `rgba(148, 163, 184, 0.16)`

### Danger Button

- Default background: `#DC2626`
- Hover background: `#B91C1C`
- Active background: `#991B1B`
- Text: `#FFFFFF`

### Button Geometry

- Small height: `36px`
- Default height: `44px`
- Large height: `52px`
- Horizontal padding: `16px`, `20px`, `24px`
- Radius: `12px`
- Icon gap: `8px`
- Transition: `150ms ease`

---

## Forms

### Default Input

- Height: `44px`
- Background: `#0B1525`
- Text: `#F1F5F9`
- Placeholder: `#607089`
- Border: `#26364D`
- Hover border: `#3A4C66`
- Focus border: `#60A5FA`
- Focus ring: `0 0 0 3px rgba(96, 165, 250, 0.18)`
- Radius: `12px`
- Horizontal padding: `14px`
- Disabled background: `#0A1220`
- Disabled text: `#607089`

### Validation

- Success border: `#22C55E`
- Warning border: `#F59E0B`
- Error border: `#EF4444`
- Error helper text: `#FCA5A5`

Do not fill the entire input with red, green, or amber. Use border, icon, and helper text.

---

## Cards

### Public Card

- Background: `#101C2F`
- Hover background: `#16243A`
- Border: `#24344D`
- Hover border: `#334A68`
- Radius: `16px`
- Padding: `24–32px`
- Shadow: `var(--shadow-sm)` by default, `var(--shadow-md)` on hover

### Admin Card

- Background: `#0F1A2B`
- Border: `#26364D`
- Radius: `12px`
- Padding: `16–24px`
- Shadow: none by default

Cards must not all glow or float. Elevation is reserved for hierarchy.

---

## Navigation

### Public Navbar

- Height: `72px`
- Background: `rgba(7, 17, 31, 0.86)`
- Backdrop blur: `16px`
- Border bottom: `#24344D`
- Link: `#CBD5E1`
- Link hover: `#F8FAFC`
- Active link: `#60A5FA`
- CTA: Primary button tokens

### Admin Sidebar

- Width: `280px`
- Background: `#0A1322`
- Border: `#26364D`
- Item text: `#AEBBCD`
- Item icon: `#8FA0B7`
- Item hover background: `#142138`
- Active item background: `rgba(37, 99, 235, 0.14)`
- Active item text: `#DBEAFE`
- Active item icon: `#60A5FA`
- Active indicator: `3px solid #2563EB`

---

## Tables

- Header background: `#111D30`
- Row background: `transparent`
- Row hover: `#15243A`
- Selected row: `rgba(37, 99, 235, 0.10)`
- Divider: `#26364D`
- Header text: `#94A3B8`
- Body text: `#D5DEEA`
- Numeric text: `#F1F5F9`

Avoid zebra striping unless the table contains more than 20 visible rows.

---

## Charts

Use blue shades for ordinary series. Functional colors are allowed only when the data itself represents success, warning, or danger.

Recommended sequence:

1. `#60A5FA`
2. `#2563EB`
3. `#93C5FD`
4. `#1D4ED8`
5. `#BFDBFE`
6. `#1E40AF`

Grid lines: `#26364D`  
Axis labels: `#8FA0B7`  
Tooltip background: `#162238`  
Tooltip border: `#3A4C66`  
Tooltip text: `#F1F5F9`

---

## Motion

| Token | Duration | Usage |
|---|---:|---|
| `motion-fast` | `150ms` | Buttons, hover, focus |
| `motion-normal` | `200ms` | Dropdowns, tabs, cards |
| `motion-slow` | `300ms` | Modals, drawers, page-level transitions |

Default easing:

```css
cubic-bezier(0.2, 0.8, 0.2, 1)
```

Avoid continuous decorative animation. Motion must explain state change or hierarchy.

---

## Accessibility and Contrast

1. Primary body text must use `public-text-primary`, `public-text-secondary`, `admin-text-primary`, or `admin-text-secondary`.
2. Muted text is not allowed for essential instructions, prices, form labels, or critical values.
3. Every keyboard-focusable element must show the blue focus ring.
4. Do not place body text directly over gradients or glows without a solid or translucent surface.
5. Never communicate status by color alone.
6. Use icons with at least `20px` size for primary actions and `16px` for compact controls.
7. Test text and interactive states against WCAG AA before release.

---

## Copy-Ready CSS Variables

```css
:root {
  /* Brand */
  --brand-primary: #2563EB;
  --brand-primary-hover: #1D4ED8;
  --brand-primary-active: #1E40AF;
  --brand-highlight: #60A5FA;
  --brand-focus-ring: rgba(96, 165, 250, 0.35);

  /* Public */
  --public-bg: #07111F;
  --public-bg-alt: #0B1628;
  --public-surface: #101C2F;
  --public-surface-elevated: #16243A;
  --public-surface-hover: #1B2B44;
  --public-border: #24344D;
  --public-border-strong: #334A68;
  --public-text-primary: #F8FAFC;
  --public-text-secondary: #CBD5E1;
  --public-text-muted: #94A3B8;

  /* Admin */
  --admin-bg: #060D19;
  --admin-sidebar: #0A1322;
  --admin-panel: #0F1A2B;
  --admin-panel-elevated: #162238;
  --admin-panel-hover: #1B2A41;
  --admin-input: #0B1525;
  --admin-border: #26364D;
  --admin-border-strong: #3A4C66;
  --admin-text-primary: #F1F5F9;
  --admin-text-secondary: #C3CEDD;
  --admin-text-muted: #8FA0B7;

  /* Functional */
  --success: #22C55E;
  --warning: #F59E0B;
  --danger: #EF4444;
  --info: #3B82F6;

  /* Geometry */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;

  /* Motion */
  --motion-fast: 150ms;
  --motion-normal: 200ms;
  --motion-slow: 300ms;
  --ease-standard: cubic-bezier(0.2, 0.8, 0.2, 1);

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.28);
  --shadow-md: 0 8px 24px rgba(0, 0, 0, 0.30);
  --shadow-lg: 0 20px 48px rgba(0, 0, 0, 0.36);
}
```

---

## Non-Negotiable Rules

1. Public website and admin dashboard are both Dark First.
2. Public and admin themes must use different surface hierarchies.
3. Blue is the only decorative brand color.
4. Green, amber, and red are functional colors only.
5. Never use pure black as a page or component background.
6. Avoid pure white for large surfaces; use it only for small text or icons when required.
7. Prefer whitespace, typography, and hierarchy over decoration.
8. Use a maximum of one strong blue glow per viewport.
9. Do not create a new color when an existing token can solve the problem.
10. Every interactive component must define default, hover, active, focus, and disabled states.
11. Avoid more than three visual surface levels in one section.
12. Beauty must come from consistency, rhythm, contrast, and restraint.
