import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const BRAND =
  /\bPDF[-\u00b7\u2013]BIM\b|\bBIM[- ]?(CLI|PDF|Island)\b|\bBim ?(Island|CLI|PDF)\b|\bBIM (data|overlay|style rules|elements?|categories|magnifier|sidecars?)\b/

test('our bim names and bim data are lowercase in site copy', () => {
  const index = readFileSync(new URL('./index.html', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((line) => !/"keywords"\s*:/.test(line))
  const llms = readFileSync(new URL('./llms.txt', import.meta.url), 'utf8').split(/\r?\n/)
  const found = [...index, ...llms].filter((line) => BRAND.test(line))
  assert.deepEqual(found, [])
})

const NAV = [
  'href="/spec/">Spec</a>',
  'href="/examples/">Examples</a>',
  'href="/#try">Download</a>',
  'href="https://github.com/HelloHowAreYouHaveANiceDay/bimpdf">GitHub</a>',
  'href="https://bimcli.com">bim-cli</a>',
]

test('every page carries the same masthead nav and the "bim pdf" wordmark', () => {
  for (const f of ['index.html', 'pages-src/spec.shell.html', 'examples/index.html', '404.html']) {
    const html = readFileSync(new URL(`./${f}`, import.meta.url), 'utf8')
    const nav = html.slice(html.indexOf('<nav class="bk-nav"'), html.indexOf('</nav>'))
    assert.ok(nav.includes('<span class="bk-wordmark">bim pdf</span>'), `${f}: wordmark`)
    const hrefs = NAV.filter((h) => nav.includes(h))
    assert.deepEqual(hrefs, NAV, `${f}: nav`)
  }
})

test('sub-pages use the display name, trailing-slash hrefs and carry og/twitter tags', () => {
  for (const f of ['pages-src/spec.shell.html', 'examples/index.html']) {
    const html = readFileSync(new URL(`./${f}`, import.meta.url), 'utf8')
    assert.doesNotMatch(html, /bim&middot;pdf|bimpdf (examples|format)|bim-pdf format/, f)
    assert.doesNotMatch(html, /href="\/(spec|examples)(#|")/, `${f}: redirecting href`)
    assert.doesNotMatch(html, /\bBIM (data|sidecars?)\b/, f)
    for (const t of ['og:title', 'og:description', 'og:image', 'twitter:card', 'twitter:image'])
      assert.match(html, new RegExp(`(property|name)="${t}"`), `${f}: ${t}`)
    assert.match(html, /github\.com\/HelloHowAreYouHaveANiceDay\/bimpdf/, `${f}: repo link`)
  }
})
