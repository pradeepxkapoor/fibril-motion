// Optional localhost preview. The HTML files work directly via file:// too.
import { createServer } from 'node:http'
import { createReadStream, existsSync, realpathSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { extname, resolve, sep } from 'node:path'
import { pipeline } from 'node:stream'

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.zip': 'application/zip', '.tgz': 'application/gzip',
}

// Only expose published assets in the local preview.
export const publicPaths = /^(?:index\.html|release\/(?:(?:Start-Here|Fibril-(?:Guide|Studio|Ripple-Score|Wave-Layers|Overtone|Posters|Tide|Undertow))\.html|Fibril-(?:Source|Toolkit)\.zip|fibril-motion-skill\.zip|fibril-motion-\d+\.\d+\.\d+\.tgz|fibril\.global\.js)|dist\/fibril(?:\.global)?\.js|docs\/[a-z-]+\.webp)$/

export function serve(directory, allowed, port) {
  const root = realpathSync(directory)
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new RangeError('Invalid port')
  const server = createServer((req, res) => {
    function end(code) { res.writeHead(code).end() }
    if (req.method !== 'GET' && req.method !== 'HEAD') return end(405)
    const path = req.url.split('?')[0]
    const name = path === '/' ? 'index.html' : path.slice(1)
    if (!allowed.test(name)) return end(404)
    let file, size
    try {
      file = realpathSync(resolve(root, name))
      const stat = statSync(file)
      if (!file.startsWith(root + sep) || !stat.isFile()) return end(404)
      size = stat.size
    } catch {
      return end(404)
    }
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
    const start = range ? Number(range[1]) : 0
    const stop = range?.[2] ? Math.min(Number(range[2]),size-1) : size-1
    if (start >= size || stop < start) {
      res.setHeader('Content-Range', 'bytes */'+size)
      return end(416)
    }
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Accept-Ranges','bytes')
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Length', stop-start+1)
    if (range) res.setHeader('Content-Range','bytes '+start+'-'+stop+'/'+size)
    res.writeHead(range ? 206 : 200)
    if (req.method === 'HEAD') res.end()
    else pipeline(createReadStream(file, {start,end:stop}),res,()=>{})
  })
  return server.listen(port,'127.0.0.1', () => {
    console.log('Local http://127.0.0.1:'+server.address().port+'/')
  })
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../',import.meta.url))
  if (!existsSync(resolve(root,'index.html'))) throw new Error('Run pnpm run build first')
  serve(root, publicPaths, Number(process.env.PORT ?? 4173))
}
