import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const dir = new URL('./downloads/', import.meta.url)
const rel = JSON.parse(readFileSync(new URL('RELEASE.json', dir), 'utf8'))
const zip = readFileSync(new URL('bim-pdf-addin.zip', dir))

test('RELEASE.json has tag, sha256, bytes', () => {
  assert.match(rel.tag, /^v\d+\.\d+\.\d+/)
  assert.match(rel.sha256, /^[0-9a-f]{64}$/)
  assert.ok(Number.isInteger(rel.bytes) && rel.bytes > 0)
})

test('add-in zip matches RELEASE.json (bytes)', () => {
  assert.equal(zip.length, rel.bytes)
})

test('add-in zip matches RELEASE.json (sha256)', () => {
  assert.equal(createHash('sha256').update(zip).digest('hex'), rel.sha256)
})
