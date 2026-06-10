Home Screen Design Spec

Overview
- Purpose: Visual design spec for the Home screen based on the latest reference image you provided. This file documents the layout (header, title, filter chips, large featured card, and smaller cards) and will be the verification target for implementations.

Layout (top → bottom)
1. Header
   - Uses existing `HomeHeader` component (left hamburger/menu, right avatar). The title area in the header is intentionally blank to match the reference; the page title appears below.

2. Page title
   - Two-line title: "Find Your\nDream Home". Left aligned, strong weight.
   - Font size approx 20, weight 700, line-height ~28.

3. Filter chips (horizontal)
   - Small rounded chips displayed in a horizontal ScrollView.
   - Example chips: `All`, `Summer` (selected), `Sport`, `Winter`, `Shoes`.
   - Selected chip: black background with white text; unselected: white background with subtle border (rgba(0,0,0,0.08)).

4. Featured card (large)
   - A prominent card containing an image placeholder on the left and text/meta on the right.
   - Example content: title "Minimalist Home", meta "Sep 10 • 3D Tour", and a `View Home` CTA (pill).
   - Card padding and internal spacing should match the visual balance from the reference.

5. Two smaller cards (row)
   - Two cards side-by-side below the featured card with small image thumbnails and brief title/subtext.
   - Spacing: small gutter between cards (8–12 px) and outer padding aligned with the featured card.

Spacing & measurements (starter values)
- Page horizontal padding: 16 px
- Title size: 20 / 700 / lineHeight 28
- Chips: height ~32, horizontal padding 12, borderRadius 20
- Featured image placeholder: width ~40% screen, height ~140
- Featured card internal gap: 12 px
- Small card thumbnail: 64x64

Implementation notes
- Use `Card` component for cards. If `Card` accepts `style` and children, place placeholders inside it (current `Card` supports children in the skeleton).
- Keep the header controlled by `HomeHeader` and place the page title below it, as in the reference.
- Accessibility: chips and CTAs should have accessible labels and minimum touch target of 44x44.

Review & workflow
- I implemented a non-functional relayout. Please review it on-device or via screenshot.
- After your confirmation, I will update the precise pixel/dp values and finalize this file.

Assets
- Placeholder images used in the skeleton are neutral grey boxes; replace with final assets when available.

Next steps after approval
- Wire chip state to filter data and wire CTAs to destination screens.
- Extract a `FeaturedCard` and `SmallCard` component to reuse across the app.

Notes
- Implementations should reference this file in PR descriptions and include a screenshot demonstrating a match to the design.
