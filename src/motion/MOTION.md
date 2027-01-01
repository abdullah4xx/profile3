# Motion

One language for every move on the page. Four curves, five durations, eight
primitives. Everything here is CSS transitions plus `motion`; nothing else is
loaded to animate anything.

The site is a black page of type. Motion on it has one job: to make the page feel
set by hand rather than assembled. So the rules are narrow.

## The rules

1. **Nothing overshoots.** No bounce, no elastic, no spring that passes its
   target and comes back. This is a serif on a black page; a bounce reads as a
   toy. The two springs in `tokens.ts` are damped on purpose.
2. **Entrances are longer than exits.** Something arriving has time to be read.
   Something leaving is already understood.
3. **One move per element.** An element either rises, or fades, or wipes. It does
   not do two of them at once, and it does not move while it fades unless the
   fade is the point.
4. **Travel is short.** 16px for a block, 8px for a line of type, 32px for
   something large. Nothing flies in from off-screen.
5. **Stillness is a state, not a fallback.** Under `prefers-reduced-motion` every
   primitive renders the finished state: same layout, same colours, no travel.
   Nothing is hidden waiting for an animation that will not run.

## Tokens

`tokens.ts` holds the numbers, `motion.css` mirrors them as `--mo-*` custom
properties. Change both or neither.

| Token | Value | Used for |
| --- | --- | --- |
| `duration.micro` | 120ms | press, focus, a value flipping |
| `duration.small` | 220ms | hover, underline, exits |
| `duration.medium` | 380ms | a block arriving, magnetic settling |
| `duration.large` | 620ms | a section entering, a rule drawing |
| `duration.scene` | 1050ms | the page curtain, the opening line |

| Curve | Value | Used for |
| --- | --- | --- |
| `easing.out` | `cubic-bezier(0.32, 0.72, 0, 1)` | anything arriving |
| `easing.inOut` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | moving while on screen |
| `easing.in` | `cubic-bezier(0.65, 0, 0.35, 1)` | anything leaving |
| `easing.wipe` | `cubic-bezier(0.16, 1, 0.3, 1)` | masks, curtains, rules drawing |

Also in `tokens.ts`: `distance` (8 / 16 / 32), `stagger` (0.045 / 0.07 / 0.11 s),
`spring.magnetic`, `spring.settle`, `drift` (24 / 48 / 96 px).

## The primitives

Everything is exported from `src/motion`. Import from the folder, not the files.

```tsx
import { Reveal, Stagger, StaggerItem, RiseLines, ScrollDrift, ScrollRule, SectionBreak, Magnetic } from '../motion'
```

### Reveal

One element, arriving when it is scrolled into view.

```tsx
<Reveal as="p" preset="rise" delay={0.1}>…</Reveal>
<Reveal as="figure" preset="fade">…</Reveal>
<Reveal preset="wipe">…</Reveal>
```

`preset` is `rise` (default), `fade`, `wipe` or `draw`. `as` takes any of the
tags in `tags.ts`; the wrapper is the element itself, so it can sit inside a grid
or a list without adding a box.

The shell already has a CSS-only `.reveal` / `useReveal` pair for static content.
That one is free and stays. Do not put both on the same element.

### Stagger

A group that arrives one item at a time.

```tsx
<Stagger as="ul" preset="rise" stagger={0.07}>
  {rows.map((row) => (
    <StaggerItem as="li" key={row.id}>…</StaggerItem>
  ))}
</Stagger>
```

The parent owns the timing, the items inherit the preset. An item can override it
with its own `preset`.

### RiseLines

A heading that rises out of its own baseline, line by line. You pass the lines,
so a break you chose survives a resize and nothing is measured on mount.

```tsx
<RiseLines as="h1" lines={['Selected', 'work']} stagger={0.09} />
```

### ScrollDrift

Scroll-linked travel, tied to the element's own position rather than the
document's, so it stays correct wherever the section sits.

```tsx
<ScrollDrift distance={64}><figure>…</figure></ScrollDrift>
```

### ScrollRule

A hairline that draws itself as it comes up the page, from the reading edge.

```tsx
<ScrollRule />
<ScrollRule accent />
```

### SectionBreak

The transition between two sections: the rule draws, the index and the label rise
out of their masks, and an accent tick travels along the rule as the seam crosses
the viewport. This is the only element allowed to do three things at once.

```tsx
<SectionBreak index="03" label="Say hello" ariaLabel="Contact" />
```

Pass copy in. The component never invents a label, and without one it renders as a
plain seam (`role` stays presentation).

### Magnetic

A link or button that leans towards the pointer. The element itself moves, so the
hit area stays under the label; the pull is capped at 10px, which keeps it inside
its own 44px box. Off on touch, off under reduced motion.

```tsx
<Magnetic as="a" href="https://github.com/abdullah4xx" className="contact__link">…</Magnetic>
```

### PageTransition

The curtain. It is installed by `boot.ts`, which runs when anything imports
`src/motion`, so a slice gets it for free.

- An internal link (a different path on this origin) is intercepted: the panel
  rises from the bottom edge with a hairline of accent on its leading edge, then
  the next document loads behind it.
- An in-app `navigate()` fires `app:navigate`, which the router already emits: the
  panel closes, then continues up and off the top.
- Nothing covers the page on arrival. There is no hook before first paint that a
  slice owns, so an arrival cover would flash the page and then hide it. The shell
  can add one later with an inline script; say the word.
- Links opt out with `data-no-transition`. Modified clicks, `target="_blank"`,
  downloads, external origins, `mailto:`, `tel:` and same-page anchors are left
  alone. Under reduced motion nothing is intercepted at all.

`coverPage()` and `revealPage()` are exported for anything that wants the panel
around its own work.

## Reduced motion

`boot.ts` publishes the preference on the document as `data-motion="full"` or
`data-motion="reduced"`, kept live if the setting changes. Every primitive also
reads it through `useMotionOn()`, so nothing depends on the attribute being there.

What reduced motion gets:

| Primitive | With reduced motion |
| --- | --- |
| `Reveal`, `Stagger`, `RiseLines` | the finished state, no travel, no masks |
| `ScrollDrift`, `ScrollRule` | the element in place; rules drawn |
| `SectionBreak` | the rule drawn, the label in place, the tick gone |
| `Magnetic` | a plain link |
| `PageTransition` | nothing; navigation is instant |

`motion.css` repeats the important parts in a media query, so a slice that uses
these classes without the components still degrades.

## RTL

Nothing here is directional except two things, and both read the document's `dir`:

- a rule or a wipe grows from the reading edge (`.mo-draw` flips its origin);
- the seam's tick travels the way the text reads (`useDirectionSign` watches the
  `dir` attribute, so switching language flips it without a reload).

Vertical travel, masks and the curtain are the same in both directions.

## Files

```
src/motion/
  index.ts        the public surface
  tokens.ts       durations, curves, distances, springs
  presets.ts      the four entrances and their exits
  hooks.ts        useMotionOn, usePointerFine, useDirectionSign, useElementWidth
  tags.ts         the elements a primitive may render
  Reveal.tsx  Stagger.tsx  RiseLines.tsx
  ScrollDrift.tsx  ScrollRule.tsx  SectionBreak.tsx
  Magnetic.tsx  PageTransition.tsx
  boot.ts         installs the page transition, publishes data-motion
  motion.css      tokens, primitive classes, reduced-motion fallbacks
```
