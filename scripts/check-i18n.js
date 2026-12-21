#!/usr/bin/env node
// Checks that every Turkish string in src/data has an English translation in
// src/i18n/en at the same path, with the same placeholders and markers.
// Usage: node scripts/check-i18n.js
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const BASE_DIR = path.join(ROOT, 'src', 'data')
const EN_DIR = path.join(ROOT, 'src', 'i18n', 'en')
const FILES = ['ui', 'config', 'theme', 'events', 'scenarios', 'followups', 'disasters', 'modifiers']

// Keys whose values are identifiers, assets or settings, never shown as text.
const SKIP_KEYS = new Set([
  'id', 'npc_id', 'event_id', 'category', 'requires_role', 'requires_event', 'stat',
  'role', 'hidden_trait', 'illustration_tier', 'illustration_key', 'event', 'icon',
  'color', 'app_version', 'privacy_policy_url', 'admob_android_app_id',
  'admob_android_rewarded', 'font_family', 'ios', 'android', 'stat_keys',
])
// Character names stay as written in every language.
const SKIP_FILE_KEYS = { scenarios: new Set(['name']) }
// Keys kept in overlays only to line array items up with the base data.
const ALIGN_KEYS = new Set(['id', 'npc_id', 'event_id'])

const TURKISH_CHARS = /[çğıöşüÇĞİÖŞÜ]/
const PLACEHOLDER = /\{\w+\}/g
const NOTE_PREFIX = /^(warning|danger)\|/

function isTranslatable(file, key, value) {
  if (typeof value !== 'string') return false
  if (SKIP_KEYS.has(key) || SKIP_FILE_KEYS[file]?.has(key)) return false
  if (/^#|^rgba?\(/.test(value)) return false
  if (/^[a-z][a-z0-9_]*$/.test(value)) return false
  return /\p{L}/u.test(value)
}

// Personal names keep their Turkish spelling, so their words are ignored when
// looking for untranslated Turkish text. Descriptive names (e.g. "Küçük Mia")
// are translated in the overlay and are not ignored.
const translatedNames = new Set(
  (fs.existsSync(path.join(EN_DIR, 'scenarios.json'))
    ? JSON.parse(fs.readFileSync(path.join(EN_DIR, 'scenarios.json'), 'utf8')).scenarios
    : []
  ).map((s, i) => (typeof s.name === 'string' ? i : -1)),
)
const NAME_WORDS = new Set(
  JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'scenarios.json'), 'utf8'))
    .scenarios.filter((_, i) => !translatedNames.has(i))
    .flatMap(s => s.name.split(/\s+/)),
)
const stripNames = s => s.split(/(\s+|[.,;:!?'"()—-])/).filter(w => !NAME_WORDS.has(w)).join('')

const placeholders = s => (s.match(PLACEHOLDER) ?? []).sort().join(',')
const pipes = s => s.split('|').length - 1
const prefix = s => (s.match(NOTE_PREFIX) ?? [''])[0]

function compare(file, key, base, en, at, errors) {
  if (Array.isArray(base)) {
    if (en === undefined) return walkMissing(file, key, base, at, errors)
    if (!Array.isArray(en) || en.length !== base.length) {
      errors.push(`${at}: array length ${Array.isArray(en) ? en.length : typeof en}, expected ${base.length}`)
      return
    }
    base.forEach((item, i) => compare(file, key, item, en[i], `${at}[${i}]`, errors))
    return
  }
  if (base !== null && typeof base === 'object') {
    if (en === undefined) return walkMissing(file, key, base, at, errors)
    if (en === null || typeof en !== 'object' || Array.isArray(en)) {
      errors.push(`${at}: expected an object`)
      return
    }
    for (const k of Object.keys(en)) {
      if (!(k in base)) errors.push(`${at}.${k}: not in the Turkish data`)
    }
    for (const [k, v] of Object.entries(base)) compare(file, k, v, en[k], `${at}.${k}`, errors)
    return
  }
  if (ALIGN_KEYS.has(key) && en !== undefined && en !== base) {
    errors.push(`${at}: "${en}" does not match "${base}"; items are out of order`)
    return
  }
  if (!isTranslatable(file, key, base)) return
  if (typeof en !== 'string') {
    errors.push(`${at}: missing translation for "${base}"`)
    return
  }
  if (placeholders(en) !== placeholders(base)) errors.push(`${at}: placeholders differ`)
  if (pipes(en) !== pipes(base)) errors.push(`${at}: "|" count differs`)
  if (prefix(en) !== prefix(base)) errors.push(`${at}: notification prefix differs`)
  if (TURKISH_CHARS.test(stripNames(en))) errors.push(`${at}: contains Turkish characters`)
}

function walkMissing(file, key, base, at, errors) {
  if (Array.isArray(base)) return base.forEach((item, i) => walkMissing(file, key, item, `${at}[${i}]`, errors))
  if (base !== null && typeof base === 'object') {
    return Object.entries(base).forEach(([k, v]) => walkMissing(file, k, v, `${at}.${k}`, errors))
  }
  if (isTranslatable(file, key, base)) errors.push(`${at}: missing translation for "${base}"`)
}

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'))

let total = 0
for (const name of FILES) {
  const errors = []
  const base = readJson(path.join(BASE_DIR, `${name}.json`))
  const enPath = path.join(EN_DIR, `${name}.json`)
  const en = fs.existsSync(enPath) ? readJson(enPath) : undefined
  compare(name, '', base, en, name, errors)
  errors.forEach(e => console.error(e))
  total += errors.length
}

if (total > 0) {
  console.error(`\n${total} i18n problem(s) found.`)
  process.exit(1)
}
console.log('i18n: all English translations are complete.')
