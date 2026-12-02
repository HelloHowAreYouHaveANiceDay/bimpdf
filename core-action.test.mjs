// Core action (Tier 3): analytics.plan.json declares exactly one activate key event, and the
// homepage fires it when a visitor downloads the Revit add-in.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const plan = JSON.parse(readFileSync(new URL('./analytics.plan.json', import.meta.url), 'utf8'))
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8')
const plain = (v) => JSON.parse(JSON.stringify(v))

test('plan declares exactly one activate key event sent to GA4', () => {
  assert.equal(plan.schema, 'analytics-plan/1')
  assert.deepEqual(plan.property.hosts, ['bimpdf.com'])
  assert.ok(
    html.includes(`gtag('config', '${plan.property.ga4}')`),
    'plan ga4 id matches the page tag',
  )
  const activate = Object.entries(plan.events).filter(([, e]) => e.stage === 'activate')
  assert.equal(activate.length, 1)
  const [name, event] = activate[0]
  assert.equal(name, 'addin_downloaded')
  assert.equal(event.key_event, true)
  assert.deepEqual(event.sinks, ['ga4'])
})

test('every add-in download link carries a placement from the plan enum', () => {
  const links = [...html.matchAll(/<a\b[^>]*href="\/downloads\/bim-pdf-addin\.zip"[^>]*>/g)].map(
    (m) => m[0],
  )
  assert.equal(links.length, 3)
  const placements = links.map((l) => l.match(/data-addin-placement="([a-z_]+)"/)?.[1])
  assert.deepEqual(
    [...placements].sort(),
    [...plan.events.addin_downloaded.params.placement.enum].sort(),
  )
})

function runPageScript(gtag) {
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map((m) => m[1])
    .find((s) => s.includes('addin_downloaded'))
  assert.ok(script, 'core-action script exists')
  const listeners = []
  const link = (placement) => ({
    getAttribute: (n) => (n === 'data-addin-placement' ? placement : null),
    addEventListener: (type, fn) => listeners.push([type, fn]),
  })
  const ctx = {
    document: {
      querySelectorAll: (sel) =>
        sel === 'a[data-addin-placement]' ? [link('hero'), link('try'), link('footer')] : [],
    },
  }
  ctx.window = ctx
  ctx.window.gtag = gtag
  vm.runInNewContext(script, ctx)
  return listeners
}

test('clicking a download link fires addin_downloaded with its placement', () => {
  const calls = []
  const listeners = runPageScript((...args) => calls.push(args))
  assert.deepEqual(
    listeners.map(([t]) => t),
    ['click', 'click', 'click'],
  )
  for (const [, fn] of listeners) fn()
  assert.deepEqual(plain(calls), [
    ['event', 'addin_downloaded', { placement: 'hero' }],
    ['event', 'addin_downloaded', { placement: 'try' }],
    ['event', 'addin_downloaded', { placement: 'footer' }],
  ])
})

test('no gtag on the page (e.g. blocked) does not throw', () => {
  const listeners = runPageScript(undefined)
  assert.doesNotThrow(() => listeners[0][1]())
})
