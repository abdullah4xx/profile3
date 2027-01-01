import type { Plugin } from 'vite'
import { SITE, absolute, localeUrl } from './site'
import { seoCopy } from './copy'
import { profileGraph } from './schema'

const esc = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/**
 * Writes the crawler-facing head into index.html at build time. Social crawlers
 * do not run JavaScript, so the tags have to be in the served HTML; the app
 * rewrites them per locale once it boots.
 */
export function seoHtml(): Plugin {
  return {
    name: 'profile3-seo-html',
    transformIndexHtml(html) {
      const copy = seoCopy.en
      const image = absolute(copy.image)
      const en = localeUrl('en')
      const ar = localeUrl('ar')

      const tags = [
        `<meta name="description" content="${esc(copy.description)}" />`,
        `<meta name="robots" content="index, follow, max-image-preview:large" />`,
        `<link rel="canonical" href="${en}" />`,
        `<link rel="alternate" hreflang="en" href="${en}" />`,
        `<link rel="alternate" hreflang="ar" href="${ar}" />`,
        `<link rel="alternate" hreflang="x-default" href="${en}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
        `<meta property="og:title" content="${esc(copy.title)}" />`,
        `<meta property="og:description" content="${esc(copy.description)}" />`,
        `<meta property="og:url" content="${en}" />`,
        `<meta property="og:image" content="${image}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:image:type" content="image/png" />`,
        `<meta property="og:image:alt" content="${esc(copy.imageAlt)}" />`,
        `<meta property="og:locale" content="en_US" />`,
        `<meta property="og:locale:alternate" content="ar_EG" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${esc(copy.title)}" />`,
        `<meta name="twitter:description" content="${esc(copy.description)}" />`,
        `<meta name="twitter:image" content="${image}" />`,
        `<meta name="twitter:image:alt" content="${esc(copy.imageAlt)}" />`,
        `<script type="application/ld+json">${JSON.stringify(profileGraph('en', image)).replace(/</g, '\\u003c')}</script>`,
      ]

      const cleaned = html
        .replace(/\n\s*<meta name="description"[^>]*\/?>/g, '')
        .replace(/\n\s*<meta property="og:(?:title|description|type)"[^>]*\/?>/g, '')

      return cleaned.replace('</head>', `${tags.map((tag) => `    ${tag}`).join('\n')}\n  </head>`)
    },
  }
}
