#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadConfig } from './lib/config.mjs'
import { buildMemory } from './lib/notes.mjs'
import { renderIndex } from './lib/render.mjs'

const agentRoot = path.resolve(fileURLToPath(new URL('../..', import.meta.url)))
const args = process.argv.slice(2)

if (args.includes('--help') || args.includes('-h')) {
  console.log(`Usage : npm --prefix .agent run memory:index [options]
           node .agent/tools/memory/index.mjs [options]

  --check   Valide la mémoire sans rien écrire ; sort en erreur (code 1) si un problème bloquant est trouvé.
  --quiet   N'affiche que les erreurs.
  --help    Affiche cette aide.

Écrit :
  .agent/memory/INDEX.md    index lisible par les agents
  .agent/public/graph.json  données de l'interface de visualisation`)
  process.exit(0)
}

const checkOnly = args.includes('--check')
const quiet = args.includes('--quiet')
const color = process.stdout.isTTY && !process.env.NO_COLOR

const paint = {
  dim: (text) => (color ? `\x1b[2m${text}\x1b[0m` : text),
  bold: (text) => (color ? `\x1b[1m${text}\x1b[0m` : text),
  red: (text) => (color ? `\x1b[31m${text}\x1b[0m` : text),
  yellow: (text) => (color ? `\x1b[33m${text}\x1b[0m` : text),
  green: (text) => (color ? `\x1b[32m${text}\x1b[0m` : text),
  cyan: (text) => (color ? `\x1b[36m${text}\x1b[0m` : text),
}

let graph
let config

try {
  config = loadConfig(agentRoot)
  graph = buildMemory(config)
} catch (error) {
  console.error(paint.red(`✕ ${error instanceof Error ? error.message : error}`))
  process.exit(1)
}

const errors = graph.issues.filter((issue) => issue.severity === 'error')
const warnings = graph.issues.filter((issue) => issue.severity === 'warning')

if (!checkOnly) {
  const indexFile = path.join(config.rootDir, 'INDEX.md')
  const graphFile = path.join(agentRoot, 'public', 'graph.json')
  writeIfChanged(indexFile, `${renderIndex(graph)}\n`)
  mkdirSync(path.dirname(graphFile), { recursive: true })
  writeFileSync(graphFile, `${JSON.stringify(graph, null, 2)}\n`, 'utf8')

  if (!quiet) {
    console.log('')
    console.log(`  ${paint.bold('Mémoire LF-CLOUD')} ${paint.dim('·')} ${graph.stats.notes} notes ${paint.dim('·')} ${graph.stats.mentions} mentions ${paint.dim('·')} ${graph.stats.related} relations ${paint.dim('·')} ${graph.stats.links} liens uniques ${paint.dim('·')} ${errors.length} erreur(s) ${paint.dim('·')} ${warnings.length} avertissement(s)`)
    console.log('')
    for (const category of graph.config.categories) {
      const count = graph.stats.categories[category.id] ?? 0
      const label = category.label.padEnd(16, ' ')
      console.log(`  ${paint.dim(category.id.padEnd(18, ' '))} ${String(count).padStart(3, ' ')}  ${paint.dim(label)}`)
    }
    console.log('')
    printIssues(graph.issues, paint)
    console.log(`  ${paint.dim('index  ')} ${path.relative(agentRoot, indexFile)}`)
    console.log(`  ${paint.dim('graphe ')} ${path.relative(agentRoot, graphFile)}`)
    console.log('')
  }
}

if (checkOnly) {
  if (!quiet) {
    console.log('')
    console.log(`  ${paint.bold('Mémoire LF-CLOUD')} ${paint.dim('·')} ${graph.stats.notes} notes ${paint.dim('·')} ${graph.stats.mentions} mentions ${paint.dim('·')} ${errors.length} erreur(s) ${paint.dim('·')} ${warnings.length} avertissement(s)`)
    console.log('')
    printIssues(graph.issues, paint)
    if (errors.length === 0) {
      console.log(`  ${paint.green('✓')} Mémoire valide.`)
      console.log('')
    }
  }
  process.exit(errors.length > 0 ? 1 : 0)
}

if (errors.length > 0 && !quiet) {
  console.log(`  ${paint.red('✕')} ${errors.length} erreur(s) : la mémoire sera indexée mais reste à corriger.`)
  console.log('')
}

function writeIfChanged(file, content) {
  try {
    if (readFileSync(file, 'utf8') === content) return
  } catch {
    // Le fichier n'existe pas encore : on l'écrit.
  }
  writeFileSync(file, content, 'utf8')
}

function printIssues(issues, palette) {
  if (issues.length === 0) return
  const shown = issues.slice(0, 20)
  for (const issue of shown) {
    const icon = issue.severity === 'error' ? palette.red('✕') : palette.yellow('!')
    const location = issue.path ? palette.dim(issue.path) : ''
    console.log(`  ${icon} ${issue.message}`)
    if (location) console.log(`    ${location}`)
  }
  if (issues.length > shown.length) {
    console.log(`  ${palette.dim(`… et ${issues.length - shown.length} autre(s) (npm --prefix .agent run memory:check).`)}`)
  }
  console.log('')
}
