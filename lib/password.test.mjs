import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { generatePasswordString, secureRandomInt, purgeLegacyHistory, CHARACTER_SETS } from './password.ts'

const all = { includeUppercase: true, includeLowercase: true, includeNumbers: true, includeSpecial: true }

test('memakai crypto.getRandomValues, bukan Math.random', () => {
  const origRandom = Math.random
  const origGRV = globalThis.crypto.getRandomValues.bind(globalThis.crypto)
  let grvCalls = 0
  Math.random = () => { throw new Error('Math.random dipakai') }
  globalThis.crypto.getRandomValues = (a) => { grvCalls++; return origGRV(a) }
  try {
    generatePasswordString(32, all)
  } finally {
    Math.random = origRandom
    globalThis.crypto.getRandomValues = origGRV
  }
  assert.ok(grvCalls >= 32)
})

test('panjang dan karakter sesuai pilihan', () => {
  for (const len of [8, 16, 128]) {
    assert.equal(generatePasswordString(len, all).length, len)
  }
  const digits = generatePasswordString(200, { includeUppercase: false, includeLowercase: false, includeNumbers: true, includeSpecial: false })
  assert.match(digits, /^[0-9]{200}$/)
  const full = CHARACTER_SETS.uppercase + CHARACTER_SETS.lowercase + CHARACTER_SETS.numbers + CHARACTER_SETS.special
  for (const ch of generatePasswordString(500, all)) assert.ok(full.includes(ch))
  assert.match(generatePasswordString(20, { includeUppercase: false, includeLowercase: false, includeNumbers: false, includeSpecial: false }), /^[a-z]{20}$/)
})

test('rejection sampling: nilai di atas batas dibuang', () => {
  const origGRV = globalThis.crypto.getRandomValues.bind(globalThis.crypto)
  const seq = [0xffffffff, 0xfffffffe, 5] // max=10: limit=4294967290, dua pertama ditolak
  let i = 0
  globalThis.crypto.getRandomValues = (a) => { a[0] = seq[i++]; return a }
  try {
    assert.equal(secureRandomInt(10), 5)
    assert.equal(i, 3)
  } finally {
    globalThis.crypto.getRandomValues = origGRV
  }
})

test('distribusi kasar seragam', () => {
  const counts = new Array(7).fill(0)
  for (let n = 0; n < 70000; n++) counts[secureRandomInt(7)]++
  for (const c of counts) assert.ok(c > 9000 && c < 11000, `hitungan ${c}`)
})

test('generator tidak menyentuh storage; riwayat lama dihapus saat load', () => {
  const calls = []
  const storage = { removeItem: (k) => calls.push(['remove', k]), setItem: (k) => calls.push(['set', k]), getItem: (k) => calls.push(['get', k]) }
  globalThis.localStorage = storage
  try {
    generatePasswordString(16, all)
    assert.deepEqual(calls, [])
  } finally {
    delete globalThis.localStorage
  }
  purgeLegacyHistory(storage)
  assert.deepEqual(calls, [['remove', 'passwordGenHistory']])
})

test('komponen tidak menulis riwayat password ke storage', () => {
  const src = readFileSync(new URL('../app/components/PasswordGenerator.tsx', import.meta.url), 'utf8')
  assert.ok(!/Math\.random/.test(src))
  assert.ok(!/setItem\(\s*['"]passwordGenHistory/.test(src))
  assert.ok(!/getItem\(\s*['"]passwordGenHistory/.test(src))
  const setItems = [...src.matchAll(/setItem\(\s*['"]([^'"]+)/g)].map((m) => m[1]).sort()
  assert.deepEqual(setItems, ['passwordGenPreferences', 'theme'])
})
