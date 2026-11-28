---
paths:
  - "**/*.css"
  - "packages/components/src/catalog/registries/shadcn/*.tsx"
  - "packages/components/src/components/**/*.ts"
---

# Motion

## Hover is instant
Hovering in gives immediate feedback, so it never animates. Hovering out may animate.

- A transition runs with the timing of the state it moves to. Declare the transition on the resting state and set `transition-duration: 0s` on the hover rule.
- Hover-out fades use `--transition-fast` (150ms), so the old state never lingers after the pointer has moved on. Name the properties; never `transition: all`.
- When the element also transitions for another reason (a focus ring, an open/close turn), the hover rule redeclares `transition` with only those properties, so they keep animating.
- When hover is expressed as `:not(:hover)` (content shown only while hovered), the transition goes on the `:not(:hover)` rule, never on the base.
- The same applies to states that JavaScript sets on hover (`data-focused`, a `--hovering` class) and to the descendants a parent's hover reveals.
- Tailwind (shadcn registry): pair the hover variant with `hover:duration-0`, or `group-hover:duration-0` / `in-[a:hover]:duration-0` for the variant in use. Run `npm run build:shadcn-css` afterwards.
- Popups that open on hover (tooltips, link previews) appear without an entrance animation; their hide animation stays. A hover-intent delay before opening is not an animation and stays.
