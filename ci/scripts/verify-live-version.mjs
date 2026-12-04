#!/usr/bin/env node
// Polls <base>/version.json until its commit matches <sha> (short or full). Exit 0 on match, 1 after ~3 minutes.
// Usage: node ci/scripts/verify-live-version.mjs https://landpast.com <sha>
const [base, sha] = process.argv.slice(2)
if (!base || !sha) {
  console.error('usage: verify-live-version.mjs <base-url> <sha>')
  process.exit(64)
}
const want = sha.slice(0, 7)
for (let i = 1; i <= 18; i++) {
  let got = ''
  try {
    const r = await fetch(`${base}/version.json?cb=${want}-${i}`, {
      headers: { 'Cache-Control': 'no-cache' },
    })
    got = String((await r.json()).commit ?? '')
  } catch (e) {
    got = `error: ${e.message}`
  }
  if (got && want.startsWith(got.slice(0, 7))) {
    console.log(`${base} serves ${got}`)
    process.exit(0)
  }
  console.log(`attempt ${i}: ${base} serves '${got}', want ${want}`)
  await new Promise((res) => setTimeout(res, 10_000))
}
process.exit(1)
