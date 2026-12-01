# Coastal Stone — Sea Glass

Coastal Stone is Runestone's permanent visual implementation. The implemented Vocabulary page establishes the shared scale. Page layouts, responsive column arrangements and educational content remain owned by their screens.

## Sources of truth

- `frontend/src/theme/coastalTokens.ts` owns palette, typography, spacing and geometry. This MUI-free module also supplies browser theme metadata and the PWA manifest.
- `frontend/src/theme/coastalStone.ts` creates the MUI theme and exports shared field, border, focus and chart-gradient primitives. Existing component imports remain valid through its token re-export.
- `frontend/src/main.tsx` installs the single application theme, including the update prompt and portal content, and self-hosted Source fonts. It exposes token-derived CSS variables for global CSS; authentication's local CSS aliases come from the same tokens.
- `frontend/src/theme/coastalMarkdown.ts` supplies shared Markdown semantics, with editorial Grammar, body-density Analyzer and compact conversational Chat variants. The renderer and sanitization boundary are unchanged.
- `frontend/src/index.css` handles document defaults, list structure and authentication layout. It contains no alternative palette.

Coastal Stone is the single application style; there is no persisted theme preference or theme selector. The optional `AddEditVocabularyModal.visualTheme` prop remains accepted as a deprecated, inert compatibility prop; the dialog always uses Coastal Stone.

## Palette and states

| Role | Token | Value |
| --- | --- | --- |
| Application background | `background` | `#ECF1EE` |
| Panels and ledger | `surface` | `#F8F6F3` |
| Inputs and nested cards | `inputSurface` | `#F9F9F7` |
| Navigation | `navigation` | `#E3EAE7` |
| Table headings | `tableHeader` | `#E7EDE8` |
| Selected navigation and controls | `selected` | `#BED1C5` |
| Primary action: Pale Olive | `primary` | `#CBD1AF` |
| Primary hover / pressed | `primaryHover` / `primaryPressed` | `#BEC69F` / `#B2BC90` |
| Secondary actions | `secondaryAction` | `#DAE4DE` |
| Secondary hover / pressed | `secondaryActionHover` / `secondaryActionPressed` | `#CEDDD4` / `#C2D2C8` |
| Main / secondary text | `text` / `secondary` | `#14251A` / `#3C4746` |
| Decorative / required control border | `border` / `controlBorder` | `#C4CFC7` / `#647267` |
| Keyboard focus | `focus` | `#526C5B` |
| Success / warning / error / information | `success` / `warning` / `error` / `info` | `#42694E` / `#826027` / `#9A4337` / `#486575` |
| Disabled text / surface | `disabled` / `disabledSurface` | `#626B60` / `#E1E4DC` |

Semantic feedback has matching `*Surface` tokens. Primary actions use olive with dark labels; selected navigation uses mint regardless of the current screen. Ordinary text buttons and links use readable dark or semantic ink rather than olive foreground text. Required input boundaries use `controlBorder`; decorative separators use `border`.

Shared fields cover hover, focus, errors, placeholders and autofill. Buttons share matte hover/pressed/disabled states and `coastalFocus`; custom sizing remains available through existing APIs. The focus outline is 2px with a 2px offset. Data visualizations and labelled status dots retain their semantic progression; color does not replace text labels.

## Vocabulary-derived typography

Source Serif 4 is used for brand, page titles, educational headings and Swedish words. Source Sans 3 is used for UI, forms, navigation, translations, supporting text and conversation. Noto Sans remains the glyph fallback. Source weights 400/600/700 and Sans weights 400/500/600/700 are self-hosted through existing dependencies, including Swedish and Cyrillic subsets. No font dependency or toolchain change is required.

| Role | Token | Size / line height | Weight and treatment |
| --- | --- | --- | --- |
| Application brand | `type.brand` | fluid 22.4–33.6px / 1.14 | Serif 700, −0.02em |
| Navigation | `type.navigation` | fluid 14–17.6px / 1.3 | Sans |
| Page title | `type.hero` | 26 / 32 / 40px at xs / sm / lg, 1.0 | Serif 700, −0.015em |
| Page description | `type.description` | 16 / 17 / 19px, 1.3 | Sans |
| Eyebrow | `type.eyebrow` | 14px / 1.3 | 700, 0.13em, uppercase in context |
| Ordinary section heading | `type.heading` and `type.drawer.heading` | 18px / 1.35 | 700; shared declaration |
| Editor section label | `type.section` | 16px / 1.4 | 700, 0.08em, uppercase |
| Supporting body | `type.body` | 16px / 1.5 | Sans 400 |
| Swedish word | `type.word` | 22 / 23px at xs / lg, 1.2 | Serif 700 |
| Translation / example | `type.translation` / `type.example` | 16px / 1.25 | Sans |
| Grammar metadata | `type.grammar` | 14px / 1.4 | Sans |
| Table heading | `type.tableLabel` | 13px / 1.3 | 700, 0.1em |
| Button label | `type.action` | 16px / 1.3 | Sans, sentence case |
| Input text and floating field label | `type.form` | 18px / 1.45 | Sans |
| Other form label | `type.label` | 16px / 1.4 | Sans |
| Modal title | `type.dialogTitle` | 28 / 30px at xs / sm, 1.2 | Serif 700 |
| Metadata | `type.meta` | 14px / 1.4 | Sans |
| Helper text | `type.helper` | 14px / 1.45 | Sans |
| Status / priority / date | `type.status` / `type.priority` / `type.date` | 14px / 1.3 | Status 700 |
| Statistics title | `type.drawer.title` | 26px / 1.2 | Serif 700 |
| Statistics labels / notes | `type.drawer.label` / `type.drawer.note` | 14px / 1.4; 13px / 1.4 | Sans |
| Statistics values / total | `type.drawer.value` / `type.drawer.total` | 26 / 28px, 1.0 | 700 |

Analyzer, Recall, Grammar and Profile use the Vocabulary page-title role. Equivalent supporting copy, field text, metadata and shared action labels consume the corresponding roles. Vocabulary's page scale, ledger density, editor geometry and statistics layout remain the reference.

Intentional exceptions remain local: authentication welcome/form branding hierarchy; Grammar's editorial Markdown headings and reading rhythm; Chat's compact conversational headings, timestamps and composer; large Recall numerical indicators; chart labels and numerical visualizations. These roles are not forced onto the page-title scale.

## Geometry and responsive behavior

The shared navigation remains 74px high on desktop and 61px below its 900px menu breakpoint. Mobile actions retain 44px targets. Vocabulary retains its 1480px maximum content width and compact 24px desktop gutters. Its 1280px ledger breakpoint, 92px minimum row height, 44px action height and 13px column headings remain intact.

Radius tokens are 6px small, 10px control and 12px panel. Vocabulary's existing 7px action and 8px ledger radii remain intentional local geometry. The editor keeps its width, floating labels, sections, scrollable body and footer. Statistics remains a right drawer at `min(650px, 94vw)` with original metrics, donut, legends and ten priority rows. Recall retains its independent 1200px two-column breakpoint.

## Deliberate visual exceptions

- Chat user bubbles use the approved light-green `selected` surface and existing geometry. Body text, links and timestamps use dark shared text tokens. No separate Chat palette is needed.
- Student and Teacher avatars retain their artwork, geometry and avatar glow. The Teacher availability indicator uses a green gradient and glow analogous to the Student avatar when available, and semantic error ink with a matching glow when unavailable. The existing backend availability state selects the treatment.
- Vocabulary statistics retains its gradient priority distribution and learned-color chart progression. These colors encode data and are not ordinary action colors.
- Authentication retains the Nordic coastal images, crystal motif and illustration mask. Login and Registration share one branding layout.
- Grammar retains book-like reading typography. Analyzer and Chat reuse Markdown links, tables, code, emphasis and blockquote primitives at their own density.
- Recording uses semantic error ink and a token-derived pulse. Monospace code and technical identifiers remain monospace.

## Shared components

MUI defaults cover body typography, buttons, fields, labels, helper text, semantic alerts, checkboxes, progress indicators, links, focus and tooltips. Existing UI primitives consume these defaults and semantic tokens; local overrides describe a screen's layout or intentional exceptions.

`frontend/src/components/ui/analyzerStyles.ts` exports the shared `analyzerShellSx` and nested-card styles used by Analyzer, Grammar and Teacher Memory. Spread the constant style into local `sx` objects when a surface needs its own padding or dimensions.

Functional state conditions, responsive layout conditions, selected/disabled/error states, avatar status, recording state and image visibility remain legitimate. The deprecated inert editor `visualTheme` prop is retained for caller compatibility.
