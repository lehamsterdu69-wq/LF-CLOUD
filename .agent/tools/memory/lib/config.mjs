import { readFileSync } from 'node:fs'
import path from 'node:path'

/**
 * Charge et valide `memory.config.json`, la source de vérité de la taxonomie
 * (catégories = dossiers, types, statuts, couleurs).
 */
export function loadConfig(agentRoot) {
  const file = path.join(agentRoot, 'memory.config.json')
  const configDir = path.dirname(file)

  let raw
  try {
    raw = JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    throw new Error(
      `Impossible de lire .agent/memory.config.json (${file}) : ${error instanceof Error ? error.message : error}`,
    )
  }

  const rootRelative = typeof raw.root === 'string' && raw.root.trim() ? raw.root.trim() : 'memory'
  const categories = Array.isArray(raw.categories) ? raw.categories : []
  const types = Array.isArray(raw.types) ? raw.types : []
  const statuses = Array.isArray(raw.statuses) ? raw.statuses : []

  if (categories.length === 0) throw new Error('.agent/memory.config.json doit définir au moins une catégorie.')
  if (types.length === 0) throw new Error('.agent/memory.config.json doit définir au moins un type.')
  if (statuses.length === 0) throw new Error('.agent/memory.config.json doit définir au moins un statut.')

  assertUnique(categories, 'catégories')
  assertUnique(types, 'types')
  assertUnique(statuses, 'statuts')

  const normalizedCategories = categories.map((category) => ({
    id: String(category.id),
    label: String(category.label ?? category.id),
    description: String(category.description ?? ''),
    color: String(category.color ?? '#9BA3AF'),
  }))

  const normalizedTypes = types.map((type) => ({
    id: String(type.id),
    label: String(type.label ?? type.id),
    description: String(type.description ?? ''),
    color: String(type.color ?? '#CBD2DC'),
  }))

  const normalizedStatuses = statuses.map((status) => ({
    id: String(status.id),
    label: String(status.label ?? status.id),
    description: String(status.description ?? ''),
  }))

  const rootDir = path.join(configDir, rootRelative)
  const rootFromAgent = path.relative(agentRoot, rootDir).split(path.sep).join('/')

  return {
    rootRelative: `.agent/${rootFromAgent}`.replace(/\/$/, ''),
    rootDir,
    categories: normalizedCategories,
    types: normalizedTypes,
    statuses: normalizedStatuses,
    categoryIds: normalizedCategories.map((category) => category.id),
    typeIds: normalizedTypes.map((type) => type.id),
    statusIds: normalizedStatuses.map((status) => status.id),
    maxLines: Number(raw.limits?.maxLines ?? 200),
    publicConfig: {
      categories: normalizedCategories,
      types: normalizedTypes,
      statuses: normalizedStatuses,
    },
  }
}

function assertUnique(entries, label) {
  const seen = new Set()
  for (const entry of entries) {
    const id = String(entry.id ?? '')
    if (!id) throw new Error(`Une entrée de ${label} n'a pas d'identifiant.`)
    if (seen.has(id)) throw new Error(`Identifiant de ${label} en double : « ${id} ».`)
    seen.add(id)
  }
}
