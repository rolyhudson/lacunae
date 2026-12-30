// Server entry for the prerenderer (scripts/prerender.mjs). Built with `vite build --ssr`, then called
// once per URL at build time: no server runs in production (GitHub Pages is static).
import { renderToString } from 'react-dom/server'
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router'
import { routes } from './routes'
import { headFor } from './head'

export { staticPaths } from './routes'

/** Render one path (below the base) to HTML, plus the router's hydration data and the head tags. */
export async function render(path: string, base: string) {
  const handler = createStaticHandler(routes, { basename: base })
  const url = new URL(base.replace(/\/$/, '') + path, 'http://lacunae.invalid')
  const context = await handler.query(new Request(url))
  if (context instanceof Response) throw new Error(`prerender ${path}: unexpected redirect (${context.status})`)
  const router = createStaticRouter(handler.dataRoutes, context)
  // hydrate={false}: the data goes in a <script> in <head> instead, so the markup in #root is exactly
  // what the browser's hydrateRoot will build (no extra script node to mismatch).
  const html = renderToString(<StaticRouterProvider router={router} context={context} hydrate={false} />)
  const hydration = { loaderData: context.loaderData, actionData: context.actionData, errors: context.errors }
  return { html, hydration, head: headFor(path) }
}
