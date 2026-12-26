import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
}
const base = new URL('../docs/', import.meta.url)
const port = Number(process.env.PORT || 4173)
createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname
    if (path === '/test-atlas') return res.writeHead(302, { Location: '/test-atlas/' }).end()
    const file = path.replace(/^\/(test-atlas\/)?/, '') || 'index.html'
    if (!/^[a-zA-Z0-9-]+(\/[a-zA-Z0-9-]+)?\.[a-z0-9]+$/.test(file)) throw Error()
    const data = await readFile(new URL(file, base))
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    })
    res.end(data)
  } catch {
    res.writeHead(404).end('Not found')
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/test-atlas/'))
