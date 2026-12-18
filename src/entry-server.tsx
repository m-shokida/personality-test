// Used only at build time, by scripts/prerender.mjs, to render each page to HTML.
// It is never hot-reloaded, so the Fast Refresh rule about exports doesn't apply.
/* oxlint-disable react/only-export-components */
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App'
import { basename } from './basename'
import { pages, SITE_NAME, SITE_URL } from './seo'

export { pages, SITE_NAME, SITE_URL }

/** Renders a page; `url` is the app's own path (e.g. "/about"), without the base path. */
export function render(url: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={basename + url} basename={basename}>
        <App />
      </StaticRouter>
    </StrictMode>,
  )
}
