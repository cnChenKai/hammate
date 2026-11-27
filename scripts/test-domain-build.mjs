import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

test('custom-domain build serves assets and PWA from the domain root', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8')
  const manifest = JSON.parse(await readFile(new URL('../dist/manifest.webmanifest', import.meta.url), 'utf8'))
  assert.match(html, /src="\/assets\//)
  assert.match(html, /href="\/manifest\.webmanifest"/)
  assert.equal(manifest.start_url, '/')
  assert.equal(manifest.scope, '/')
  assert.equal(manifest.id, '/')
})
