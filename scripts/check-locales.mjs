#!/usr/bin/env node
/**
 * Check the client dictionaries in client.js:
 * - every expected locale is present and registered,
 * - every dictionary carries the same key set as the English baseline,
 * - no key is empty, and no dictionary key appears twice in one dictionary.
 *
 * Usage: node scripts/check-locales.mjs
 * Exit 0 when clean; any problem prints and exits 1.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(root, 'client.js'), 'utf8')

const NAMES = ['ZH', 'EN', 'JA', 'ES', 'FR', 'DE', 'RU', 'PT']
const LOCALES = { ZH: 'zh', EN: 'en', JA: 'ja', ES: 'es', FR: 'fr', DE: 'de', RU: 'ru', PT: 'pt' }

/** Extract the object literal after `const NAME = {` with string-aware brace matching. */
function extractDict(name) {
  const start = source.indexOf(`const ${name} = {`)
  if (start < 0) throw new Error(`dictionary ${name} not found in client.js`)
  let i = source.indexOf('{', start)
  let depth = 0
  let quote = null
  for (; i < source.length; i++) {
    const ch = source[i]
    if (quote !== null) {
      if (ch === '\\') i++
      else if (ch === quote) quote = null
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') quote = ch
    else if (ch === '{') depth++
    else if (ch === '}') {
      depth--
      if (depth === 0) return source.slice(source.indexOf('{', start), i + 1)
    }
  }
  throw new Error(`dictionary ${name} is never closed`)
}

function parseKeys(literal, name) {
  const keys = []
  const seen = new Set()
  const duplicates = []
  const empty = []
  const value = new Function(`"use strict"; return (${literal})`)()
  for (const key of Object.keys(value)) {
    if (seen.has(key)) duplicates.push(key)
    seen.add(key)
    keys.push(key)
    if (typeof value[key] !== 'string' || value[key].trim() === '') empty.push(key)
  }
  if (duplicates.length > 0) throw new Error(`${name}: duplicate keys ${duplicates.join(', ')}`)
  if (empty.length > 0) throw new Error(`${name}: empty or non-string values for ${empty.join(', ')}`)
  return keys
}

const dictionaries = {}
for (const name of NAMES) {
  dictionaries[LOCALES[name]] = parseKeys(extractDict(name), name)
}

const baseline = dictionaries.en
const problems = []
for (const [locale, keys] of Object.entries(dictionaries)) {
  const missing = baseline.filter(key => !keys.includes(key))
  const extra = keys.filter(key => !baseline.includes(key))
  if (missing.length > 0) problems.push(`${locale}: missing keys ${missing.join(', ')}`)
  if (extra.length > 0) problems.push(`${locale}: unexpected keys ${extra.join(', ')}`)
}

const registration = source.match(/ctx\.locale\.register\(NS, \{([^}]*)\}\)/)
if (registration === null) {
  problems.push('client.js: the ctx.locale.register(NS, {...}) call was not found')
} else {
  const registered = [...registration[1].matchAll(/(\w+):\s*(\w+)/g)]
    .filter(([, key, value]) => LOCALES[value] === key)
    .map(([, key]) => key)
  const absent = Object.values(LOCALES).filter(locale => !registered.includes(locale))
  if (absent.length > 0) problems.push(`register call omits locales ${absent.join(', ')}`)
}

for (const file of ['en', 'zh', 'ja', 'es', 'fr', 'de', 'ru', 'pt']) {
  try {
    const meta = JSON.parse(readFileSync(join(root, 'locale', `${file}.json`), 'utf8'))
    if (typeof meta.meta?.title !== 'string' || meta.meta.title === '') throw new Error('meta.title missing')
    if (typeof meta.meta?.description !== 'string' || meta.meta.description === '') throw new Error('meta.description missing')
  } catch (error) {
    problems.push(`locale/${file}.json: ${error.message}`)
  }
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`FAIL ${problem}`)
  process.exit(1)
}
console.log(`OK ${NAMES.length} dictionaries, ${baseline.length} keys each; 8 locale meta files valid`)
