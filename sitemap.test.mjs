import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

test('every sitemap <loc> is the served canonical form (no redirecting URLs)', () => {
  const r = spawnSync(process.execPath, ['gen-version.mjs'], { encoding: 'utf8' })
  assert.equal(r.status, 0, r.stderr)
  const xml = readFileSync('sitemap.xml', 'utf8')
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  assert.ok(locs.length > 0)
  for (const loc of locs) {
    const u = new URL(loc)
    assert.equal(u.origin, 'https://bimpdf.com', loc)
    // A directory with index.html is served at the slash form; the no-slash form 307s.
    const rel = u.pathname.replace(/^\//, '')
    if (rel !== '' && existsSync(rel) && statSync(rel).isDirectory())
      assert.ok(u.pathname.endsWith('/'), `${loc} redirects to ${loc}/`)
  }
})
