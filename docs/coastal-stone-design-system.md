# Coastal Stone: Phase 1

The approved **Coastal Stone Vocabulary Library** reference defines the Phase 1 palette. Its beige accents mark the selected navigation item and the Add action. The editor references guide visual treatment, and statistics open in the right drawer.

`frontend/src/theme/coastalStone.ts` owns the typed semantic palette, typography roles, spacing, geometry, focus and disabled states, and chart colors. Components use these tokens rather than copying palette values.

| Role | Token | Color |
| --- | --- | --- |
| Vocabulary background | `background` | `#ECF1EE` |
| Shared navigation | `navigation` | `#E3EAE7` |
| Panels and ledger | `surface` | `#F8F6F3` |
| Inputs | `inputSurface` | `#F9F9F7` |
| Ledger headings | `tableHeader` | `#E7EDE8` |
| Active navigation | `navigationSelected` | `#E3D6C3` |
| Add and Save | `primary` | `#E8DDCC` |
| Primary hover / pressed | `primaryHover` / `primaryPressed` | `#DFD1BC` / `#DACBB4` |
| Search | `secondaryAction` | `#DAE4DE` |
| Search hover / pressed | `secondaryActionHover` / `secondaryActionPressed` | `#CEDDD4` / `#C2D2C8` |
| Selected form controls | `selected` | `#BED1C5` |
| Main / secondary text | `text` / `secondary` | `#14251A` / `#3C4746` |
| Separators / control outlines | `border` / `controlBorder` | `#C4CFC7` / `#647267` |
| Keyboard focus | `focus` | `#526C5B` |
| Active study badge / dot | `successSurface` / `statusDot` | `#DDEBCD` / `#2F9227` |
| Brand diamond | `brandMark` | `#397C35` |
| Priority 0–3 text | `priorityText` | `#9D5919` |

`border` is decorative. `controlBorder` provides at least 3:1 contrast on input surfaces, hover fills and mint selections; use it for required input boundaries and unchecked controls. Text pairs meet 4.5:1. Status dots supplement explicit labels. Keep priority selections mint on hover and use `coastalFocus` for keyboard focus, including focus within ledger rows. Selected navigation stays beige while pressed; Search uses the mint pressed color even while hovered. Statistics is a neutral secondary action with its own pressed state. Success, warning and destructive feedback remain distinct from beige primary actions.

## Scale and responsive layout

At 1530px the shared header is 74px tall, with a 33.6px serif brand and 17.6px navigation. Header type, padding and gaps adapt down to the 900px menu breakpoint. Below 900px the header is 61px tall, with a 44px menu button and drawer actions at least 44px tall.

The main Vocabulary page uses a compact desktop scale within a content width of up to 1480px and 24px desktop gutters. The hero uses a 14px eyebrow, a 40px heading, a 19px description and 44px actions. The search strip uses 44px controls, up to 520px for the input and Search button, and a separate 34×18px switch track. The ledger uses 13px column labels, 23px Swedish words, 16px translations and examples, 14px grammar notes, and rows with a 92px minimum height that grow as text wraps.

The scoped theme's `lg` breakpoint is 1280px so the six-column ledger fits within the available content width. Below that width the card arrangement keeps words, translations, examples, grammar, study status and priority actions readable. Updated dates appear within the card grid at 900–1279px and in their table column from 1280px. Mobile type uses a 26px heading, 22px study words, and 14–16px supporting text. The heading is 32px at 600–1279px. Page controls provide 44px targets in the card layout and on touchscreens.

The editor keeps its existing width, sections, floating labels, conditional controls, scrollable body and footer. Coastal editor type uses a 28–30px title, 18px inputs, 16px section labels, 14px helper text and 44px priority buttons. The statistics drawer stays at `min(650px, 94vw)` with its existing dismissal and scroll behavior. Dedicated drawer typography keeps the 2×2 metrics, distribution donut and legend, and all ten priority rows legible within that width. Priority bar gradients and donut colors encode data; surfaces remain flat and matte.

## Scope and fonts

The MUI `coastalTheme` is scoped to the shared Header and Vocabulary tree. React context carries it into drawer, dialog and tooltip portals. The app shell changes background and content proportions only for Vocabulary. Analyzer, Recall, Grammar, Chat and Profile bodies keep their current theme. Shared UI components consume the opt-in theme and retain their legacy styles elsewhere.

`AddEditVocabularyModal` requires `visualTheme="coastal"` from Vocabulary. Recall does not opt in. Its default appearance remains intact when the coastal editor is extended.

Source Serif 4 is for the brand, page and dialog headings, and Swedish study words and phrases. Source Sans 3 is for navigation, forms, translations, explanations, table labels, statistics data and internal statistics headings. Noto Sans remains the glyph fallback. Both Source families are self-hosted through the existing `@fontsource` dependencies. Import their CSS directly in `frontend/src/main.tsx`, where Vite includes the assets in the production bundle; full-subset imports preserve Swedish and Cyrillic coverage. Font imports alone do not change other pages.

Future phases should opt in page by page. Preserve the intentional blue message bubbles and avatar glow in Chat when it is redesigned; Phase 1's matte surfaces do not prohibit these details elsewhere.
