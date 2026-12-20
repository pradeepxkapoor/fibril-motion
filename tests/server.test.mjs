import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { serve, publicPaths } from '../tools/serve.mjs'

const root = new URL('../', import.meta.url)

test('preview exposes launcher downloads and excludes unlisted files', async t => {
  const server = serve(fileURLToPath(root), publicPaths, 0)
  t.after(() => server.close())
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port
  const request = (path, init) => fetch(base + '/' + path, init)
  const {version} = JSON.parse(readFileSync(new URL('package.json', root)))
  for (const name of ['Start-Here.html', 'Fibril-Source.zip', 'Fibril-Toolkit.zip',
    'fibril-motion-' + version + '.tgz', 'fibril-motion-skill.zip', 'fibril.global.js']) {
    assert.ok(publicPaths.test('release/' + name), name)
  }
  for (const name of ['release/Fibril-Unlisted.html', 'release/other.zip',
    'src/index.ts', '.lab/film/score.wav', 'tools/serve.mjs', 'release/Fibril-Spring.mp4']) {
    assert.equal(publicPaths.test(name), false, name)
    assert.equal((await request(name)).status, 404, name)
  }
  const path = 'release/Fibril-Wave-Layers.html'
  const file = readFileSync(new URL(path, root))
  const head = await request(path, {method: 'HEAD'})
  assert.equal(head.status, 200)
  assert.equal(+head.headers.get('content-length'), file.length)
  assert.equal((await request(path, {method: 'POST'})).status, 405)
  const part = await request(path + '?v=1', {headers:{range:'bytes=7-20'}})
  assert.equal(part.status, 206)
  assert.equal(part.headers.get('content-range'), 'bytes 7-20/' + file.length)
  assert.deepEqual(Buffer.from(await part.arrayBuffer()), file.subarray(7,21))
  assert.equal((await request(path, {headers:{range:'bytes=' + file.length + '-'}})).status, 416)
})
