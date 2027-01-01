# Slices

Ten agents build this site: the shell (already on `main`) plus nine slices. Each slice owns its files completely and touches nothing else. Shared files — `src/App.tsx`, `src/main.tsx`, `src/lib/**`, `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/index.css`, `src/sections/chapters/**`, `index.html`, `package.json`, `wrangler.jsonc` — belong to the shell and are not edited by a slice.

| # | Slice | Branch | Owns |
| --- | --- | --- | --- |
| 01 | Opening scene | `slice/01-hero` | `src/sections/hero/**` |
| 02 | Work index | `slice/02-work` | `src/sections/work/**` |
| 03 | Case studies | `slice/03-case` | `src/sections/case/**`, `src/data/cases/**` |
| 04 | About | `slice/04-about` | `src/sections/about/**`, `src/data/about.ts` |
| 05 | Arabic and RTL | `slice/05-arabic` | `src/locales/**`, `src/i18n/**`, `src/styles/rtl.css` |
| 06 | Motion system | `slice/06-motion` | `src/motion/**` |
| 07 | Playground | `slice/07-lab` | `src/sections/lab/**` |
| 08 | Contact and metadata | `slice/08-contact` | `src/sections/contact/**`, `src/seo/**`, `public/robots.txt`, `public/sitemap.xml`, `public/og/**` |
| 09 | Command palette | `slice/09-palette` | `src/sections/palette/**` |

A slice that needs a new dependency, a change to the shell, or a new row in the index asks for it in its report; the shell makes that change.
