// Writes one static HTML file per page, with its content and meta tags, after `vite build`,
// plus sitemap.xml and robots.txt for search engines.
// Search engines and link previews (X, LINE, ...) read these without running JavaScript.
//
// The public URL comes from SITE_URL in src/seo.ts. Set the SITE_URL environment variable to override it,
// e.g. to preview tags for another host; set it to an empty string to leave those tags out.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const dist = path.resolve('dist')
const ssrDir = path.resolve('dist-ssr')
const { render, pages, SITE_NAME, SITE_URL } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const siteUrl = (process.env.SITE_URL ?? SITE_URL).replace(/\/$/, '')
if (!siteUrl) {
  console.warn('prerender: SITE_URL is not set, so canonical, og:url and og:image are left out.')
}

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const ogImage = { path: '/og-image.png', width: 1200, height: 630, alt: `${SITE_NAME}：あなたの回答、採用担当にはどう見える？` }

// GitHub Pages redirects "/about" to "/about/" (each page is a folder with index.html),
// so canonical URLs and the sitemap use the trailing-slash form that answers without a redirect.
const pageUrl = (pagePath) => siteUrl + (pagePath.endsWith('/') ? pagePath : `${pagePath}/`)

for (const page of Object.values(pages)) {
  const url = pageUrl(page.path)
  const tags = [
    ...(page.noindex ? [`<meta name="robots" content="noindex" />`] : []),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escape(SITE_NAME)}" />`,
    `<meta property="og:locale" content="ja_JP" />`,
    `<meta property="og:title" content="${escape(page.title)}" />`,
    `<meta property="og:description" content="${escape(page.description)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...(siteUrl
      ? [
          `<link rel="canonical" href="${escape(url)}" />`,
          `<meta property="og:url" content="${escape(url)}" />`,
          `<meta property="og:image" content="${escape(siteUrl + ogImage.path)}" />`,
          `<meta property="og:image:width" content="${ogImage.width}" />`,
          `<meta property="og:image:height" content="${ogImage.height}" />`,
          `<meta property="og:image:alt" content="${escape(ogImage.alt)}" />`,
        ]
      : []),
  ]

  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(page.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escape(page.description)}" />`)
    .replace('<!--head-meta-->', tags.join('\n    '))
    .replace('<div id="root"></div>', `<div id="root">${render(page.path)}</div>`)

  const file = page.path === '/' ? path.join(dist, 'index.html') : path.join(dist, page.path, 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
  console.log(`prerender: ${page.path} -> ${path.relative(process.cwd(), file)}`)
}

// The sitemap lists the indexable pages; it needs absolute URLs, so it is written only with a site URL.
const indexable = Object.values(pages).filter((page) => !page.noindex)
if (siteUrl) {
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...indexable.map((page) => `  <url><loc>${escape(pageUrl(page.path))}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')
  fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap)
  console.log(`prerender: sitemap -> dist/sitemap.xml (${indexable.length} pages)`)
}

const robots = ['User-agent: *', 'Allow: /', ...(siteUrl ? ['', `Sitemap: ${siteUrl}/sitemap.xml`] : []), ''].join('\n')
fs.writeFileSync(path.join(dist, 'robots.txt'), robots)
console.log('prerender: robots -> dist/robots.txt')

// GitHub Pages serves 404.html for any other path. The app sends unknown paths to the top page,
// so the top page's HTML is the right fallback, and it hydrates without a mismatch.
fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, '404.html'))
console.log('prerender: fallback -> dist/404.html')

fs.rmSync(ssrDir, { recursive: true, force: true })
