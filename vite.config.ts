import { existsSync, readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** On this machine the proposals are read from `propuestas/`; online, `api/propuesta.ts` reads them from the private store. */
const localProposals: Plugin = {
  name: 'local-proposals',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url ?? '/', 'http://local')
      if (/^\/propuesta\/[^/]+$/.test(url.pathname)) req.url = `/propuesta.html${url.search}`
      if (url.pathname !== '/api/propuesta') return next()
      const id = url.searchParams.get('id') ?? ''
      const pdf = url.searchParams.get('pdf')
      const file = pdf ? `propuestas/pdf/${id}/${pdf}.pdf` : `propuestas/${id}.json`
      if (!/^[a-z0-9-]+$/.test(id + (pdf ?? '')) || !existsSync(file)) return void res.writeHead(404).end()
      res.setHeader('Content-Type', pdf ? 'application/pdf' : 'application/json; charset=utf-8')
      if (pdf) res.setHeader('Content-Disposition', `attachment; filename="Propuesta-${id.replace(/-[^-]+$/, '')}.pdf"`)
      res.end(readFileSync(file))
    })
  },
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), localProposals],
  // Chrome writes the PDFs here while the server runs; watching them would lock the files.
  server: { watch: { ignored: ['**/propuestas/**'] } },
  build: { rollupOptions: { input: ['index.html', 'propuesta.html'] } },
})
