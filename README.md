# profile3

The third portfolio for [Abdullah Mohammed Ahmed](https://github.com/abdullah4xx). A black, typographic site in English and Arabic, built by hand in Vite, React and TypeScript.

Live preview: **https://profile3.abdullah684u.workers.dev**

Nothing here touches `abdullah4xx.cc.cd` (profile 2). This is a separate repo, a separate deploy, a separate design.

---

## Stack

| Piece | Choice |
| --- | --- |
| Build | Vite 8 (`npm run build`) |
| UI | React 19 + TypeScript |
| Motion | CSS transitions and keyframes; `motion` is installed for slices that need springs |
| Type | Instrument Serif (display), Inter Tight (text), JetBrains Mono (labels), Aref Ruqaa + Noto Naskh Arabic (Arabic). All self-hosted in `public/fonts`. |
| Host | Cloudflare Workers static assets, `wrangler deploy` |
| CSS | Plain CSS with tokens. No framework. |

## Layout of the source

```
src/
  main.tsx                 entry
  App.tsx                  the shell: locale, frame, section order
  lib/router.tsx           path -> {locale, path}, navigate()
  lib/reveal.ts            .reveal -> .is-in on scroll
  i18n/index.tsx           locale provider, t()
  locales/{en,ar}.ts       every string on the page
  styles/tokens.css        colour, type, spacing, motion tokens
  styles/base.css          reset and typography
  styles/index.css         imports every stylesheet
  components/              Header, Footer, Cursor, Grain
  sections/hero/           opening scene + dither canvas
  sections/chapters/       the index of the page
  sections/work/           selected work, real repos
  sections/about/          who he is
  sections/contact/        how to reach him
```

## Rules this site follows

- No emoji. No rainbow or spectrum gradients. No filler copy.
- Spacing on a 4 / 8 / 12 / 16 scale, radii on a 2 / 4 / 8 scale. Nothing inconsistent.
- Every interactive target at least 44px tall. Visible focus ring. `prefers-reduced-motion` turns motion off.
- Nothing that looks machine-made: no stock-art gradients, no glass cards, no glow.
- Arabic is Modern Standard Arabic, not Egyptian colloquial, and the layout is genuinely RTL (logical properties, `dir="rtl"`).
- Fonts are self-hosted. No third-party request at runtime. No paid service anywhere.

## Branches

`main` is the shell and only the shell. Each slice works on its own branch and owns its own files; nothing else is edited. See `SLICES.md`.

## Commands

```bash
npm install
npm run dev        # local
npm run build      # dist/
npx wrangler deploy
```

Deploy needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the environment.

Pushing: the sandbox blocks `git remote`, so commits go through the GitHub API:

```bash
tools vault write-file --key password --name "GitHub token (instinct-agent)" --return-channel app_chat
python3 scripts/push.py slice/01-hero "hero: opening scene"
```

## Licence

MIT.
