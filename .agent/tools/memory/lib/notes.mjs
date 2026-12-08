import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { parseFrontmatter } from './frontmatter.mjs'

const STRUCTURAL_FILES = new Set(['readme.md', 'schema.md', 'index.md'])
const SKIP_DIRS = new Set(['templates', 'node_modules'])
const ORPHAN_EXEMPT_CATEGORIES = new Set(['99_Inbox', '04_Archive'])
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function slugify(value) {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '')
}

export function humanizeId(id) {
  const text = id.replace(/[-_]+/g, ' ').trim()
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : id
}

export function isNoteFile(name) {
  if (!name.endsWith('.md')) return false
  if (name.startsWith('_') || name.startsWith('.')) return false
  return !STRUCTURAL_FILES.has(name.toLowerCase())
}

/**
 * Construit la mémoire complète : notes, mentions croisées, problèmes de
 * cohérence et statistiques. C'est le seul contrat de données consommé par
 * l'index Markdown et par l'interface de visualisation.
 */
export function buildMemory(config, options = {}) {
  const memoryDir = options.memoryDir ?? config.rootDir
  const displayRoot = options.displayRoot ?? config.rootRelative
  const generatedAt = options.generatedAt ?? new Date().toISOString()

  const { files, unknownDirs, rootFiles } = walkNotes(memoryDir, config.categoryIds)
  const issues = []

  for (const file of rootFiles) {
    issues.push({
      severity: 'warning',
      code: 'stray-note',
      path: `${displayRoot}/${file}`,
      message: `Fichier Markdown à la racine de la mémoire ignoré. Déplacez-le dans une catégorie pour qu'il soit indexé.`,
    })
  }

  for (const directory of unknownDirs) {
    issues.push({
      severity: 'warning',
      code: 'unknown-category',
      path: `${displayRoot}/${directory}`,
      message: `Dossier « ${directory} » ignoré : déclarez-le dans memory.config.json pour en faire une catégorie.`,
    })
  }

  const notes = files.map((file) => parseNote(file, config, { displayRoot }))

  const notesById = new Map()
  const grouped = new Map()
  for (const note of notes) {
    const list = grouped.get(note.id) ?? []
    list.push(note)
    grouped.set(note.id, list)
  }
  for (const [id, list] of grouped) {
    notesById.set(id, list[0])
    if (list.length > 1) {
      for (const note of list) {
        issues.push({
          severity: 'error',
          code: 'duplicate-id',
          noteId: id,
          path: note.path,
          message: `L'identifiant « ${id} » est utilisé par ${list.length} notes. Les identifiants doivent être uniques dans toute la mémoire.`,
        })
      }
    }
  }

  const allIds = [...notesById.keys()]
  for (const note of notes) {
    const resolvedLinks = []
    for (const link of note.rawLinks) {
      const resolved = resolveLink(note, link, notesById, allIds)
      if (resolved) resolvedLinks.push(resolved)
    }
    note.links = resolvedLinks
    delete note.rawLinks
  }

  for (const note of notes) issues.push(...note.issues)

  const edges = buildEdges(notes)
  const neighbors = new Map(notes.map((note) => [note.id, new Set()]))
  const incomingCounts = new Map()
  const outgoingCounts = new Map()

  for (const edge of edges.values()) {
    neighbors.get(edge.source)?.add(edge.target)
    neighbors.get(edge.target)?.add(edge.source)
  }
  for (const note of notes) {
    for (const link of note.links) {
      outgoingCounts.set(note.id, (outgoingCounts.get(note.id) ?? 0) + 1)
      incomingCounts.set(link.target, (incomingCounts.get(link.target) ?? 0) + 1)
    }
  }

  const keywords = assignKeywords(notes)

  const jsonNotes = notes.map((note) => ({
    id: note.id,
    title: note.title,
    category: note.category,
    type: note.type,
    status: note.status,
    tags: note.tags,
    keyword: keywords.get(note.id) ?? note.id,
    summary: note.summary,
    author: note.author,
    created: note.created,
    updated: note.updated,
    path: note.path,
    degree: neighbors.get(note.id)?.size ?? 0,
    incoming: incomingCounts.get(note.id) ?? 0,
    outgoing: outgoingCounts.get(note.id) ?? 0,
    wordCount: note.wordCount,
    lines: note.lines,
    headings: note.headings,
    excerpt: note.excerpt,
  }))

  const categoryOrder = new Map(config.categoryIds.map((id, index) => [id, index]))
  jsonNotes.sort((left, right) => {
    const leftOrder = categoryOrder.get(left.category) ?? 99
    const rightOrder = categoryOrder.get(right.category) ?? 99
    return leftOrder - rightOrder || left.title.localeCompare(right.title, 'fr')
  })

  for (const note of jsonNotes) {
    if (note.degree > 0) continue
    if (ORPHAN_EXEMPT_CATEGORIES.has(note.category) || note.type === 'archive') continue
    issues.push({
      severity: 'warning',
      code: 'orphan-note',
      noteId: note.id,
      path: note.path,
      message: 'Aucun lien entrant ou sortant : reliez cette note avec [[identifiant]] ou déplacez-la dans 99_Inbox.',
    })
  }

  const categories = Object.fromEntries(config.categoryIds.map((id) => [id, 0]))
  const types = Object.fromEntries(config.typeIds.map((id) => [id, 0]))
  const statuses = Object.fromEntries(config.statusIds.map((id) => [id, 0]))
  for (const note of jsonNotes) {
    categories[note.category] = (categories[note.category] ?? 0) + 1
    types[note.type] = (types[note.type] ?? 0) + 1
    statuses[note.status] = (statuses[note.status] ?? 0) + 1
  }

  const sortedIssues = sortIssues(dedupeIssues(issues))
  const links = [...edges.values()]
    .map((edge) => ({ ...edge, kinds: [...edge.kinds].sort() }))
    .sort((left, right) => left.source.localeCompare(right.source) || left.target.localeCompare(right.target))

  const allLinks = notes.flatMap((note) => note.links)
  const stats = {
    notes: jsonNotes.length,
    links: links.length,
    mentions: allLinks.filter((link) => link.kind === 'wiki').length,
    related: allLinks.filter((link) => link.kind === 'related').length,
    orphans: jsonNotes.filter((note) => note.degree === 0).map((note) => note.id),
    brokenLinks: sortedIssues.filter((issue) => issue.code === 'broken-link').length,
    errors: sortedIssues.filter((issue) => issue.severity === 'error').length,
    warnings: sortedIssues.filter((issue) => issue.severity === 'warning').length,
    categories,
    types,
    statuses,
  }

  return {
    version: 1,
    generatedAt,
    root: displayRoot,
    config: config.publicConfig,
    notes: jsonNotes,
    links,
    issues: sortedIssues,
    stats,
  }
}

function walkNotes(memoryDir, categoryIds) {
  const files = []
  const unknownDirs = []
  const rootFiles = []
  const allowed = new Set(categoryIds)

  let entries
  try {
    entries = readdirSync(memoryDir, { withFileTypes: true })
  } catch {
    throw new Error(`Dossier de mémoire introuvable : ${memoryDir}`)
  }

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue
    if (!entry.isDirectory()) {
      if (entry.name.endsWith('.md') && !STRUCTURAL_FILES.has(entry.name.toLowerCase())) {
        rootFiles.push(entry.name)
      }
      continue
    }
    if (SKIP_DIRS.has(entry.name)) continue
    if (!allowed.has(entry.name)) {
      unknownDirs.push(entry.name)
      continue
    }
    collectFiles(path.join(memoryDir, entry.name), entry.name, files, memoryDir)
  }

  files.sort((left, right) => left.relative.localeCompare(right.relative, 'fr'))
  rootFiles.sort((left, right) => left.localeCompare(right, 'fr'))
  return { files, unknownDirs, rootFiles }
}

function collectFiles(directory, category, files, memoryDir) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      if (entry.name.startsWith('.') || SKIP_DIRS.has(entry.name)) continue
      collectFiles(absolute, category, files, memoryDir)
      continue
    }
    if (!isNoteFile(entry.name)) continue
    files.push({
      abs: absolute,
      category,
      relative: path.relative(memoryDir, absolute).split(path.sep).join('/'),
    })
  }
}

function parseNote(file, config, { displayRoot }) {
  const source = readFileSync(file.abs, 'utf8')
  const fallbackId = path.basename(file.relative, '.md')
  const id = fallbackId
  const notePath = `${displayRoot}/${file.relative}`
  const issues = []
  const raise = (severity, code, message) => {
    issues.push({ severity, code, message, noteId: id, path: notePath })
  }

  if (!ID_PATTERN.test(id)) {
    raise(
      'warning',
      'filename-format',
      `Le nom de fichier « ${id}.md » devrait être en kebab-case (lettres minuscules, chiffres et tirets).`,
    )
  }
  if (id.length > 60) {
    raise('warning', 'id-too-long', `L'identifiant fait ${id.length} caractères (maximum recommandé : 60).`)
  }

  const frontmatter = parseFrontmatter(source)
  if (!frontmatter.hasFrontmatter) {
    raise('error', 'frontmatter-missing', "La note n'a pas de bloc de métadonnées YAML délimité par ---.")
  }
  for (const error of frontmatter.errors) {
    raise('error', 'frontmatter-invalid', error)
  }

  const data = frontmatter.data ?? {}
  const rawTitle = typeof data.title === 'string' ? data.title.trim() : ''
  if (!rawTitle) raise('error', 'title-missing', 'Le champ « title » est requis.')
  const title = rawTitle || humanizeId(id)

  const type = readEnum(data.type, config.typeIds, 'type', 'note', raise)
  const status = readEnum(data.status, config.statusIds, 'status', 'draft', raise)
  const tags = readList(data.tags, 'tags', raise).map((tag) => String(tag).trim()).filter(Boolean)
  const related = readList(data.related, 'related', raise).map((entry) => String(entry).trim()).filter(Boolean)
  const created = readDate(data.created, 'created', raise)
  const updated = readDate(data.updated, 'updated', raise)
  const summary = typeof data.summary === 'string' ? data.summary.trim() : ''
  const author = typeof data.author === 'string' ? data.author.trim() : ''

  if (created && updated && updated < created) {
    raise('warning', 'date-order', `« updated » (${updated}) précède « created » (${created}).`)
  }

  const body = frontmatter.body
  const masked = maskCode(maskHtmlComments(body))
  const headings = extractHeadings(masked)
  const headingSlugs = headings.map((heading) => slugify(heading))
  const wordCount = plainText(body).split(/\s+/).filter(Boolean).length
  const lines = source.split(/\r?\n/).length
  const excerpt = extractExcerpt(body)
  const rawLinks = extractWikiLinks(body, frontmatter.frontmatterLines)
  for (const relatedId of related) {
    rawLinks.push({
      target: relatedId,
      anchor: null,
      label: null,
      kind: 'related',
      line: null,
      context: `related: ${relatedId}`,
    })
  }

  if (wordCount < 20) {
    raise('warning', 'empty-body', 'Le corps de la note est presque vide.')
  }
  if (lines > config.maxLines) {
    raise(
      'warning',
      'long-note',
      `Note de ${lines} lignes (recommandé : ≤ ${config.maxLines}). Découpez-la en notes plus atomiques.`,
    )
  }

  return {
    id,
    title,
    category: file.category,
    type,
    status,
    tags,
    summary,
    author,
    created,
    updated,
    path: notePath,
    body,
    headings,
    headingSlugs,
    wordCount,
    lines,
    excerpt,
    rawLinks,
    issues,
  }
}

function readEnum(value, allowed, label, fallback, raise) {
  if (value === undefined || value === null || value === '') {
    raise('error', `${label}-missing`, `Le champ « ${label} » est requis (${allowed.join(', ')}).`)
    return fallback
  }
  const normalized = String(value).trim().toLowerCase()
  if (!allowed.includes(normalized)) {
    raise('warning', `${label}-unknown`, `Valeur « ${normalized} » inconnue pour « ${label} » (attendu : ${allowed.join(', ')}).`)
  }
  return normalized
}

function readDate(value, field, raise) {
  if (value === undefined || value === null || value === '') {
    raise('error', 'date-missing', `Le champ « ${field} » est requis (format AAAA-MM-JJ).`)
    return ''
  }
  const text = String(value).trim()
  const datePart = text.slice(0, 10)
  const parts = DATE_PATTERN.test(datePart) ? datePart.split('-').map(Number) : null
  const valid =
    parts !== null &&
    !Number.isNaN(parts[0]) &&
    !Number.isNaN(parts[1]) &&
    !Number.isNaN(parts[2]) &&
    isValidDate(parts[0], parts[1], parts[2])
  if (!valid) {
    raise('error', 'date-invalid', `« ${field} » n'est pas une date valide (attendu : AAAA-MM-JJ).`)
    return ''
  }
  return datePart
}

function isValidDate(year, month, day) {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

function readList(value, field, raise) {
  if (value === undefined || value === null || value === '') return []
  if (Array.isArray(value)) return value
  if (typeof value === 'string') {
    raise('warning', 'frontmatter-invalid', `« ${field} » devrait être une liste YAML.`)
    return value.includes(',') ? value.split(',') : [value]
  }
  raise('warning', 'frontmatter-invalid', `« ${field} » devrait être une liste YAML.`)
  return []
}

function resolveLink(note, link, notesById, allIds) {
  const target = link.target?.trim()
  if (!target) return null
  const isRelated = link.kind === 'related'

  if (target === note.id) {
    note.issues.push({
      severity: 'warning',
      code: isRelated ? 'self-related' : 'self-link',
      noteId: note.id,
      path: note.path,
      message: isRelated
        ? 'La note se référence elle-même dans « related » : lien ignoré.'
        : 'La note se mentionne elle-même : lien ignoré.',
    })
    return null
  }

  const resolvedNote = notesById.get(target)
  if (!resolvedNote) {
    const suggestion = closestId(target, allIds)
    note.issues.push({
      severity: 'error',
      code: 'broken-link',
      noteId: note.id,
      path: note.path,
      message: isRelated
        ? `Référence related « ${target} » introuvable.${suggestion ? ` Vouliez-vous « ${suggestion} » ?` : ''}`
        : `Mention [[${target}]] introuvable${link.line ? ` (ligne ${link.line})` : ''}.${suggestion ? ` Vouliez-vous [[${suggestion}]] ?` : ''}`,
    })
    return null
  }

  if (link.anchor && !resolvedNote.headingSlugs.includes(slugify(link.anchor))) {
    note.issues.push({
      severity: 'warning',
      code: 'missing-anchor',
      noteId: note.id,
      path: note.path,
      message: `La section « ${link.anchor} » n'existe pas dans [[${target}]].`,
    })
  }

  return {
    target: resolvedNote.id,
    kind: link.kind,
    anchor: link.anchor ?? null,
    label: link.label ?? null,
    line: link.line ?? null,
    context: link.context ?? '',
  }
}

function closestId(target, ids) {
  const needle = target.toLowerCase()
  let best = null
  let bestDistance = Number.POSITIVE_INFINITY
  for (const id of ids) {
    const distance = levenshtein(needle, id)
    if (distance < bestDistance) {
      bestDistance = distance
      best = id
    }
  }
  if (!best) return null
  const threshold = Math.max(1, Math.ceil(needle.length / 3))
  return bestDistance <= threshold ? best : null
}

function levenshtein(left, right) {
  const rows = left.length + 1
  const columns = right.length + 1
  const matrix = Array.from({ length: rows }, (_, row) => [row, ...new Array(columns - 1).fill(0)])
  for (let column = 1; column < columns; column += 1) matrix[0][column] = column
  for (let row = 1; row < rows; row += 1) {
    for (let column = 1; column < columns; column += 1) {
      const cost = left[row - 1] === right[column - 1] ? 0 : 1
      matrix[row][column] = Math.min(
        matrix[row - 1][column] + 1,
        matrix[row][column - 1] + 1,
        matrix[row - 1][column - 1] + cost,
      )
    }
  }
  return matrix[rows - 1][columns - 1]
}

function extractWikiLinks(body, lineOffset) {
  const maskedLines = maskCode(maskHtmlComments(body)).split('\n')
  const originalLines = body.split('\n')
  const links = []

  maskedLines.forEach((maskedLine, index) => {
    const pattern = /\[\[([^\[\]|#\n]+?)(?:#([^\[\]|#\n]+?))?(?:\|([^\[\]\n]+?))?\]\]/g
    let match
    while ((match = pattern.exec(maskedLine))) {
      links.push({
        target: match[1].trim(),
        anchor: match[2]?.trim() || null,
        label: match[3]?.trim() || null,
        kind: 'wiki',
        line: lineOffset + index + 1,
        context: (originalLines[index] ?? '').trim().slice(0, 180),
      })
    }
  })

  return links
}

function extractHeadings(maskedBody) {
  const headings = []
  for (const line of maskedBody.split('\n')) {
    const match = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/)
    if (match) headings.push(plainText(match[2]))
  }
  return headings
}

function extractExcerpt(body) {
  const withoutComments = body.replace(/<!--[\s\S]*?-->/g, ' ')
  const blocks = withoutComments.split(/\n\s*\n/)

  for (const block of blocks) {
    const trimmed = block.trim()
    if (!trimmed) continue
    if (/^#{1,6}\s/.test(trimmed)) continue
    if (/^[-*_]{3,}$/.test(trimmed)) continue
    if (/^\|/.test(trimmed)) continue
    const text = plainText(trimmed)
    if (text.length < 20) continue
    return text.length > 280 ? `${text.slice(0, 277).replace(/\s+\S*$/, '')}…` : text
  }
  return ''
}

function plainText(markdown) {
  return markdown
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\[\[([^\[\]|#]+)(?:#[^\[\]|]+)?(?:\|([^\]]+))?\]\]/g, (_, target, label) => label || target)
    .replace(/`([^`]*)`/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/^\s{0,3}[-*+]\s+/gm, '')
    .replace(/^\s{0,3}\d+\.\s+/gm, '')
    .replace(/[*_~]{1,3}/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function maskHtmlComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ' '))
}

function maskCode(body) {
  const lines = body.split('\n')
  const output = []
  let fence = null

  for (const line of lines) {
    const trimmed = line.trim()
    if (fence) {
      if (trimmed.startsWith(fence)) fence = null
      output.push('')
      continue
    }
    const opening = trimmed.match(/^(`{3,}|~{3,})/)
    if (opening) {
      fence = opening[1][0].repeat(3)
      output.push('')
      continue
    }
    output.push(line.replace(/`[^`]*`/g, (span) => ' '.repeat(span.length)))
  }

  return output.join('\n')
}

const KEYWORD_MAX_LENGTH = 14
const KEYWORD_STOPWORDS = new Set([
  'dans', 'avec', 'sans', 'pour', 'plus', 'leur', 'leurs', 'cette', 'cettes', 'entre', 'sous',
  'les', 'des', 'une', 'aux', 'son', 'ses', 'sur', 'par', 'est', 'sont', 'que', 'qui', 'the',
  'and', 'of', 'la', 'le', 'un', 'de', 'du', 'et', 'en', 'au', 'ce',
])

// Un mot-clé court par note, unique dans sa catégorie : le premier tag encore libre,
// sinon le premier mot significatif du titre. Il s'affiche dans le rond du graphe.
function assignKeywords(notes) {
  const usedByCategory = new Map()
  const keywords = new Map()
  const ordered = [...notes].sort(
    (left, right) =>
      String(left.category).localeCompare(String(right.category)) || left.id.localeCompare(right.id),
  )

  for (const note of ordered) {
    const used = usedByCategory.get(note.category) ?? new Set()
    const candidates = [
      ...(Array.isArray(note.tags) ? note.tags : []),
      ...titleKeywords(note.title),
      note.id,
    ]
    const keyword =
      candidates.find((candidate) => candidate && !used.has(String(candidate).toLowerCase())) ??
      note.id
    used.add(String(keyword).toLowerCase())
    usedByCategory.set(note.category, used)
    keywords.set(note.id, String(keyword).slice(0, KEYWORD_MAX_LENGTH))
  }

  return keywords
}

function titleKeywords(title) {
  return String(title ?? '')
    .toLowerCase()
    .split(/[^a-z\u00e0-\u00f6\u00f8-\u00ff0-9]+/i)
    .filter((word) => word.length >= 4 && !KEYWORD_STOPWORDS.has(word))
}

function buildEdges(notes) {
  const edges = new Map()
  for (const note of notes) {
    for (const link of note.links) {
      if (link.target === note.id) continue
      const key = `${note.id}\u0000${link.target}`
      let edge = edges.get(key)
      if (!edge) {
        edge = { source: note.id, target: link.target, kinds: [], count: 0 }
        edges.set(key, edge)
      }
      if (!edge.kinds.includes(link.kind)) edge.kinds.push(link.kind)
      edge.count += 1
    }
  }
  return edges
}

function dedupeIssues(issues) {
  const seen = new Set()
  const output = []
  for (const issue of issues) {
    const key = `${issue.severity}|${issue.code}|${issue.noteId ?? issue.path ?? ''}|${issue.message}`
    if (seen.has(key)) continue
    seen.add(key)
    output.push(issue)
  }
  return output
}

function sortIssues(issues) {
  const weight = { error: 0, warning: 1, info: 2 }
  return [...issues].sort(
    (left, right) =>
      (weight[left.severity] ?? 9) - (weight[right.severity] ?? 9) ||
      String(left.path ?? '').localeCompare(String(right.path ?? ''), 'fr') ||
      left.message.localeCompare(right.message, 'fr'),
  )
}
