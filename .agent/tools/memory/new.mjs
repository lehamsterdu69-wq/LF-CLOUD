#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadConfig } from './lib/config.mjs'
import { buildMemory, slugify } from './lib/notes.mjs'
import { yamlString } from './lib/serialize.mjs'

const agentRoot = path.resolve(fileURLToPath(new URL('../..', import.meta.url)))
const args = parseArgs(process.argv.slice(2))

if (args.help) {
  console.log(`Usage : npm --prefix .agent run memory:new -- --title "Titre" [options]

Options :
  --title <texte>      Titre de la note (obligatoire)
  --type <type>        Type de note : note, meta, architecture, feature, decision, task, dev-note, archive
  --category <dossier> Catégorie cible (défaut : 99_Inbox)
  --status <statut>    Statut initial (défaut : draft)
  --tags <a,b>         Tags séparés par des virgules
  --summary <texte>    Résumé sur une ligne
  --id <identifiant>   Force l'identifiant (kebab-case, unique)
  --help               Affiche cette aide`)
  process.exit(0)
}

let config
try {
  config = loadConfig(agentRoot)
} catch (error) {
  fail(error instanceof Error ? error.message : String(error))
}

const title = typeof args.title === 'string' ? args.title.trim().replace(/\s+/g, ' ') : ''
if (!title) fail('--title est requis. Exemple : npm --prefix .agent run memory:new -- --title "Facturation Stripe" --type feature --category 02_Features')

const type = typeof args.type === 'string' ? args.type.trim().toLowerCase() : 'note'
if (!config.typeIds.includes(type)) fail(`Type inconnu « ${type} ». Valeurs possibles : ${config.typeIds.join(', ')}.`)

const category = typeof args.category === 'string' ? args.category.trim() : '99_Inbox'
if (!config.categoryIds.includes(category)) fail(`Catégorie inconnue « ${category} ». Valeurs possibles : ${config.categoryIds.join(', ')}.`)

const status = typeof args.status === 'string' ? args.status.trim().toLowerCase() : 'draft'
if (!config.statusIds.includes(status)) fail(`Statut inconnu « ${status} ». Valeurs possibles : ${config.statusIds.join(', ')}.`)

const tags =
  typeof args.tags === 'string'
    ? args.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
    : []

const summary = typeof args.summary === 'string' ? args.summary.trim().replace(/\s+/g, ' ') : ''
const id = typeof args.id === 'string' && args.id.trim() ? args.id.trim() : slugify(title)

if (!id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
  fail("Impossible de dériver un identifiant valide depuis le titre. Fournissez --id en kebab-case (ex. : facturation-stripe).")
}

const existing = findById(config.rootDir, id)
if (existing) {
  fail(`Une note avec l'identifiant « ${id} » existe déjà : ${path.relative(agentRoot, existing)}. Choisissez un autre titre ou --id.`)
}

const templateFile = path.join(config.rootDir, 'templates', `${type}.md`)
const fallbackTemplate = path.join(config.rootDir, 'templates', 'note.md')
const templatePath = existsSync(templateFile) ? templateFile : fallbackTemplate
if (!existsSync(templatePath)) fail(`Modèle introuvable : ${path.relative(agentRoot, templatePath)}`)

const template = readFileSync(templatePath, 'utf8')
const replacements = {
  title,
  title_yaml: yamlString(title),
  type,
  status,
  category,
  date: today(),
  tags: tags.join(', '),
  tags_yaml: `[${tags.map(yamlString).join(', ')}]`,
  summary_yaml: summary ? yamlString(summary) : '""',
}

const content = template.replace(/\{\{([a-z_]+)\}\}/g, (raw, key) =>
  replacements[key] === undefined ? raw : replacements[key],
)
const unresolved = content.match(/\{\{[a-z_]+\}\}/g)
if (unresolved) {
  fail(`Le modèle ${path.relative(agentRoot, templatePath)} contient des variables inconnues : ${[...new Set(unresolved)].join(', ')}`)
}

const directory = path.join(config.rootDir, category)
mkdirSync(directory, { recursive: true })
const target = path.join(directory, `${id}.md`)
writeFileSync(target, content, 'utf8')

console.log('')
console.log(`  ✓ Note créée : ${path.relative(agentRoot, target).split(path.sep).join('/')}`)
console.log(`    id        ${id}`)
console.log(`    type      ${type} · statut ${status}`)
console.log(`    catégorie ${category}`)
console.log('')

const graph = buildMemory(config)
const problems = graph.issues.filter((issue) => issue.noteId === id && issue.severity === 'error')
if (problems.length > 0) {
  console.log('  La note a été créée mais la validation signale :')
  for (const issue of problems) console.log(`    ✕ ${issue.message}`)
  console.log('')
}

console.log('  Étapes suivantes :')
console.log('    1. Remplir la note (contexte, contenu, liens).')
console.log('    2. Relier les notes voisines avec [[identifiant]].')
console.log('    3. npm --prefix .agent run memory:index')
console.log('')

function parseArgs(argv) {
  const parsed = {}
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index]
    if (!argument.startsWith('--')) continue
    const [rawKey, inlineValue] = argument.slice(2).split('=')
    const key = rawKey.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
    if (inlineValue !== undefined) {
      parsed[key] = inlineValue
    } else if (argv[index + 1] && !argv[index + 1].startsWith('--')) {
      parsed[key] = argv[index + 1]
      index += 1
    } else {
      parsed[key] = true
    }
  }
  return parsed
}

function today() {
  const date = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function findById(directory, targetId) {
  let entries
  try {
    entries = readdirSync(directory, { withFileTypes: true })
  } catch {
    return null
  }
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'templates') continue
    const absolute = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      const found = findById(absolute, targetId)
      if (found) return found
      continue
    }
    if (entry.name === `${targetId}.md`) return absolute
  }
  return null
}

function fail(message) {
  console.error(`\n  ✕ ${message}\n`)
  process.exit(1)
}
