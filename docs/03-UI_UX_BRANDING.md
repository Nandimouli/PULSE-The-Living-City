# UI/UX & Branding Guide: PULSE – THE LIVING CITY

**Product Name:** PULSE  
**Full Title:** PULSE – THE LIVING CITY  
**Tagline:** *"Every city has a heartbeat. See it. Feel it. Change it."*  
**Visual Theme:** Neon Organic Futurism  

---

## 1. Brand Personality & Aesthetic Direction

**Neon Organic Futurism** blends the precision of a dark civic command center with the warmth and rhythm of a living organism. Instead of harsh, sterile grids, interfaces pulse softly, use translucent glass surfaces over deep midnight canvases, and highlight civic activity with bioluminescent accents.

- **Primary Background:** Midnight Dark (`#060913`)
- **UI Style:** Modern glassmorphism, subtle luminous borders, spatial depth, and cinematic visual storytelling.

---

## 2. Color Palette

| Role | Name | HEX Code | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Canvas** | Midnight Dark | `#060913` | Main app background, map backdrop |
| **Elevated Surface** | Deep Obsidian | `#0D1326` | Modals, sidebars, solid fallback cards |
| **Glass Surface** | Frosted Midnight | `rgba(13, 19, 38, 0.65)` | Glassmorphic cards, floating HUD panels |
| **Primary Accent** | Electric Cyan | `#00F0FF` | Primary CTAs, active nav states, live pulse ring |
| **Secondary Accent** | Bioluminescent Violet | `#8B5CF6` | 3D highlights, category badges, gradients |
| **Success / Healthy** | Neon Green | `#10B981` | Resolved issues, healthy city metrics, verified badge |
| **Alert / Critical** | Living Coral | `#FF4D6D` | High-severity issues, destructive actions, error states |
| **Warning / Pending** | Amber Pulse | `#F59E0B` | Pending verification, moderate severity |
| **Text Primary** | Starlight White | `#F8FAFC` | Headings, primary copy |
| **Text Secondary** | Mist Slate | `#94A3B8` | Subtitles, metadata, timestamps |
| **Border Subtle** | Luminous Hairline | `rgba(255, 255, 255, 0.10)` | Card borders, dividers |

---

## 3. Typography

| Role | Font Family | Weights | Usage |
| :--- | :--- | :--- | :--- |
| **Display / Headings** | `Space Grotesk` (Google Fonts) | 500, 600, 700 | Hero titles, section headers, brand wordmark |
| **Body / UI** | `Inter` (Google Fonts) | 400, 500, 600 | Paragraphs, form labels, navigation, descriptions |
| **Data / Telemetry** | `JetBrains Mono` (Google Fonts) | 400, 500 | Coordinates, counters, timestamps, status codes |

**Type Scale (Responsive):**
- Hero H1: `clamp(2.5rem, 5vw, 4.5rem)` / Line-height `1.05` / Tracking `-0.03em`
- Section H2: `clamp(1.75rem, 3vw, 2.5rem)` / Line-height `1.15`
- Card Title H3: `1.125rem` – `1.25rem`
- Body: `1rem` (`16px`) / Line-height `1.6`
- Micro / Telemetry: `0.75rem` – `0.875rem`

---

## 4. Component Styles

### 4.1 Buttons
- **Primary CTA ("Pulse Action"):** Electric Cyan (`#00F0FF`) background with Midnight Dark (`#060913`) bold text, `rounded-full` or `rounded-xl`, subtle outer glow (`0 0 20px rgba(0, 240, 255, 0.35)`), hover scale `1.02`.
- **Secondary Glass Button:** `rgba(255, 255, 255, 0.06)` background, `1px solid rgba(255, 255, 255, 0.15)`, Starlight White text, hover border `#00F0FF`.
- **Destructive / Alert Button:** Living Coral (`#FF4D6D`) outline or fill for delete/reject actions.
- **Minimum Touch Target:** `44px × 44px` on all interactive buttons for mobile accessibility.

### 4.2 Glassmorphic Cards
- Background: `rgba(13, 19, 38, 0.65)`
- Backdrop Filter: `backdrop-filter: blur(16px)`
- Border: `1px solid rgba(255, 255, 255, 0.10)`
- Border Radius: `16px` (`rounded-2xl`)
- Hover State: Border shifts to `rgba(0, 240, 255, 0.35)` with smooth `200ms` transition.

### 4.3 Navigation Design
- **Desktop:** Floating top glassmorphic pill navbar (`max-w-6xl`, centered) containing:
  - PULSE logo + pulsing status dot
  - Core links: `Explore Map`, `3D Pulse`, `Dashboard`, `Report Issue`
  - Right slot: Auth button / User avatar & Admin badge (if authorized)
- **Mobile:** Compact top header + bottom floating action bar for thumb-friendly access to `Map`, `Report (+)`, and `Dashboard`.

---

## 5. Responsive Breakpoints (Tailwind Default Aligned)

| Breakpoint | Width | Layout Behavior |
| :--- | :--- | :--- |
| **Mobile (`base` / `< 640px`)** | `< 640px` | Single-column stacks, bottom-sheet map drawers, simplified 2D map default |
| **Tablet (`md`)** | `768px+` | 2-column dashboard grids, collapsible side panels |
| **Desktop (`lg`)** | `1024px+` | Full split/overlay HUD on map, 3-column metric cards, 3D canvas active |
| **Wide (`xl` / `2xl`)** | `1280px+` | Max-width `1440px` container for storytelling & dashboards; full-bleed for map |

---

## 6. Animation Guidelines

1. **Purposeful Motion:** Every animation must communicate state, hierarchy, or spatial context—never gratuitous visual noise.
2. **Timing & Easing:**
   - Micro-interactions (hover, toggle): `150ms–250ms`, `cubic-bezier(0.22, 1, 0.36, 1)`.
   - Modals & drawers: `300ms–400ms`.
   - ScrollTrigger storytelling: Scrubbed smoothly to scroll position.
3. **GPU-Only Properties:** Animate only `transform` and `opacity` (avoid animating `width`, `height`, `top`, `left` to maintain 60fps).
4. **Reduced Motion:** Respect `@media (prefers-reduced-motion: reduce)` and Framer Motion's `useReducedMotion()` hook by disabling parallax, pulsing rings, and 3D auto-rotation when enabled.

---

## 7. Accessibility Guidelines (WCAG 2.1 AA Target)

- **Color Contrast:** Maintain at least `4.5:1` contrast for normal text and `3:1` for large text/UI components. Never place bright cyan text directly on light backgrounds; use `#00F0FF` on `#060913` (high contrast) and dark text (`#060913`) on `#00F0FF` buttons.
- **Keyboard Navigation:** Full `Tab` / `Shift+Tab` order, visible focus rings (`2px solid #00F0FF` with `2px` offset), `Escape` to close modals/drawers.
- **Semantic HTML & ARIA:** Proper landmarks (`<header>`, `<main>`, `<nav>`), `aria-label` on icon-only buttons, `aria-live="polite"` for real-time toast/status updates.
- **Alternative Views:** Provide a clean list/table view of civic issues alongside the interactive map/3D canvas so screen reader users can access all civic data.
