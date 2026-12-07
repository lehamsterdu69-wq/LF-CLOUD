import type {
  CategoryDef,
  ColorMode,
  MemoryGraph,
  MemoryIssue,
  MemoryNote,
  StatusDef,
  TypeDef,
} from '../types'

export type NoteConnection = {
  note: MemoryNote
  kinds: string[]
  count: number
}

export type GraphIndex = {
  graph: MemoryGraph
  noteById: Map<string, MemoryNote>
  categoryById: Map<string, CategoryDef>
  typeById: Map<string, TypeDef>
  statusById: Map<string, StatusDef>
  neighbors: Map<string, Set<string>>
  outgoing: Map<string, NoteConnection[]>
  incoming: Map<string, NoteConnection[]>
  issuesByNote: Map<string, MemoryIssue[]>
  notesByCategory: Map<string, MemoryNote[]>
}

export function createGraphIndex(graph: MemoryGraph): GraphIndex {
  const noteById = new Map(graph.notes.map((note) => [note.id, note]))
  const categoryById = new Map(graph.config.categories.map((category) => [category.id, category]))
  const typeById = new Map(graph.config.types.map((type) => [type.id, type]))
  const statusById = new Map(graph.config.statuses.map((status) => [status.id, status]))

  const neighbors = new Map<string, Set<string>>()
  const outgoingBuckets = new Map<string, Map<string, NoteConnection>>()
  const incomingBuckets = new Map<string, Map<string, NoteConnection>>()

  for (const note of graph.notes) {
    neighbors.set(note.id, new Set())
    outgoingBuckets.set(note.id, new Map())
    incomingBuckets.set(note.id, new Map())
  }

  for (const link of graph.links) {
    neighbors.get(link.source)?.add(link.target)
    neighbors.get(link.target)?.add(link.source)
    const source = noteById.get(link.source)
    const target = noteById.get(link.target)
    if (!source || !target) continue
    addConnection(outgoingBuckets.get(source.id), target, link)
    addConnection(incomingBuckets.get(target.id), source, link)
  }

  const byTitle = (left: NoteConnection, right: NoteConnection) =>
    left.note.title.localeCompare(right.note.title, 'fr')
  const outgoing = new Map<string, NoteConnection[]>()
  const incoming = new Map<string, NoteConnection[]>()
  for (const [id, bucket] of outgoingBuckets) {
    outgoing.set(id, [...bucket.values()].sort(byTitle))
  }
  for (const [id, bucket] of incomingBuckets) {
    incoming.set(id, [...bucket.values()].sort(byTitle))
  }

  const issuesByNote = new Map<string, MemoryIssue[]>()
  for (const issue of graph.issues) {
    if (!issue.noteId) continue
    const list = issuesByNote.get(issue.noteId) ?? []
    list.push(issue)
    issuesByNote.set(issue.noteId, list)
  }

  const notesByCategory = new Map<string, MemoryNote[]>()
  for (const category of graph.config.categories) {
    notesByCategory.set(
      category.id,
      graph.notes.filter((note) => note.category === category.id),
    )
  }

  return {
    graph,
    noteById,
    categoryById,
    typeById,
    statusById,
    neighbors,
    outgoing,
    incoming,
    issuesByNote,
    notesByCategory,
  }
}

function addConnection(
  bucket: Map<string, NoteConnection> | undefined,
  note: MemoryNote,
  link: { kinds: string[]; count: number },
) {
  if (!bucket) return
  let connection = bucket.get(note.id)
  if (!connection) {
    connection = { note, kinds: [], count: 0 }
    bucket.set(note.id, connection)
  }
  for (const kind of link.kinds) {
    if (!connection.kinds.includes(kind)) connection.kinds.push(kind)
  }
  connection.count += link.count
}

export function colorFor(index: GraphIndex, note: MemoryNote, mode: ColorMode): string {
  const fallback = '#CBD2DC'
  if (mode === 'category') return index.categoryById.get(note.category)?.color ?? fallback
  return index.typeById.get(note.type)?.color ?? fallback
}

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function noteMatches(note: MemoryNote, query: string): boolean {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean)
  if (terms.length === 0) return true
  const haystack = normalizeText(
    [note.title, note.id, note.summary, note.category, note.tags.join(' ')].join(' '),
  )
  return terms.every((term) => haystack.includes(term))
}

export function categoryLabel(index: GraphIndex, categoryId: string): string {
  return index.categoryById.get(categoryId)?.label ?? categoryId
}

export function typeLabel(index: GraphIndex, typeId: string): string {
  return index.typeById.get(typeId)?.label ?? typeId
}

export function statusLabel(index: GraphIndex, statusId: string): string {
  return index.statusById.get(statusId)?.label ?? statusId
}
