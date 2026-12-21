# PAL Test Canada design system

Look: a field manual from an outdoor brand. Warm off-white paper, charcoal ink, white cards and one blaze (hunter) orange accent. It is clearly an **independent** study aid. Orange reads as safety and the outdoors and ties the app to Huntable. Avoid the "AI app" tells: no indigo or violet, no gradients, no blue-grey neutrals, no pill-shaped buttons and no emoji icons.

## Never imply government affiliation
- No maple leaf, flag, coat of arms or "Government of Canada" style mark. The logo is a red rounded square with a white check, next to the "PAL Test Canada" wordmark.
- Don't use the Canada.ca look: no Lato or Noto Sans headings, no federal blue links, no black-and-white federal identity bar.
- "Independent study aid" sits under the wordmark. The disclaimer stays in the footer. Pages that mention the RCMP or CFP say "not affiliated" near the top.

## Tokens (`app/src/constants/theme.ts`)
| Role | Light | Use |
| --- | --- | --- |
| `accent` / `signal` | `#C2410C` blaze orange | Buttons, links, progress and the main action. Darker than the mark so white text and links pass AA (5.2:1 on white). |
| `brand` | `#E8590C` | Logo mark in the header and splash glyph |
| `select` | `#26231F` charcoal | Selected states (selected answer). Never orange or red, because danger red means "wrong". |
| `text` / `textSecondary` | `#1F1D1A` / `#5B554D` | Warm charcoal ink |
| `background` / `backgroundElement` | `#F5F2EC` / `#FFFFFF` | Warm paper canvas / cards |
| `tint*` | red, blue, green, sand, stone | Topic tiles and stat bands |
| `success` / `danger` | `#13803D` / `#D42A1F` | Answer feedback only |

Dark mode uses the same roles on warm near-black (`#1A1816`, cards `#252220`) with a lighter orange (`#F2772E`) and dark text on it.

Icons are drawn by `tools/icons/make-icons.py` (flat charcoal `#26231F` tile, white licence card, `#F2772E` check). The tile is not orange so the app stands apart from Huntable, whose icon is a white glyph on orange. The Play feature graphic source is `store/play/feature-graphic.svg`.

## Type
- Headings, numbers and body: **Geist** (variable font on the web, static files on native). The wordmark is **Khand** Bold, uppercase, as in the other portfolio apps. Fonts are in `app/assets/fonts` and `app/public/fonts`, licensed under the OFL.
- Body and question text: the platform font, 16/24. Questions are 21/29 semibold, and guide paragraphs are 17/28.
- Eyebrows: 12px, uppercase, letter-spaced 1.2.

## Shape and space
- Radius: cards 12, controls and answer rows 8, buttons 8. Only small badges and letter chips stay fully round.
- Cards are white with a soft `Shadow` and no border. Spacing steps are 4/8/16/24/32/64.
- Layout: reading pages are 720 wide. Home, drills and wait times use 1120 with `Split`/`Col`, which is pure flex wrapping, so pages render the same on the server.
- Quiz and drills pin Next in `Screen bottomBar` and hide the footer.

## Components (`app/src/components`)
- `ui.tsx`:
  - `Screen` (width reading or wide, `bottomBar`), `Split`, `Col`
  - `Card`, `LinkCard`, `Eyebrow`, `Notice`
  - `Button`, with variants `signal`, `primary` and `secondary`
  - `ProgressBar`, `Ring`
- `course-picker.tsx`: `CoursePicker`, the only CFSC/CRFSC control. Segmented, selected part white with charcoal text. `collapsible` shrinks it to a line with Change once the learner has history; `compact` drops the sub-labels.
- `photo-zoom.tsx`: `PhotoZoom`, tap a scene photo to see it full screen (pinch to zoom on iOS).
- `study-guide-promo.tsx`: `StudyGuidePromo`, the website's study guide card. Renders nothing in the apps (email capture is web only).
- `answer.tsx`: `AnswerOption` (letter chip, then ✓ or ✕ plus a text note after answering), `Feedback` (coloured left edge plus a Source chip), and `sourceLine()`, which is the single citation format.
- With `Link asChild`, pass a flattened style object, never an array, because Slot drops arrays.
