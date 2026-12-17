// Used only at build time, by scripts/prerender.mjs, to render each page to HTML.
// It is never hot-reloaded, so the Fast Refresh rule about exports doesn't apply.
/* oxlint-disable react/only-export-components */
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App'
import { pages, SITE_NAME } from './seo'

export { pages, SITE_NAME }

export function render(url: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  )
}
