// The path the site is served under (vite.config.ts `base`), for the router.
// "/personality-test/" becomes "/personality-test"; a root base becomes "".
// Outside Vite (scripts run with tsx) there is no import.meta.env: fall back to the root.
export const basename = (import.meta.env?.BASE_URL ?? '/').replace(/\/$/, '')
