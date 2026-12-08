export type CategoryDef = {
  id: string
  label: string
  description: string
  color: string
}

export type TypeDef = {
  id: string
  label: string
  description: string
  color: string
}

export type StatusDef = {
  id: string
  label: string
  description: string
}

export type MemoryNote = {
  id: string
  title: string
  category: string
  type: string
  status: string
  tags: string[]
  keyword: string
  summary: string
  author: string
  created: string
  updated: string
  path: string
  degree: number
  incoming: number
  outgoing: number
  wordCount: number
  lines: number
  headings: string[]
  excerpt: string
}

export type MemoryLink = {
  source: string
  target: string
  kinds: string[]
  count: number
}

export type MemoryIssue = {
  severity: 'error' | 'warning' | 'info'
  code: string
  message: string
  noteId?: string
  path?: string
}

export type MemoryStats = {
  notes: number
  links: number
  mentions: number
  related: number
  orphans: string[]
  brokenLinks: number
  errors: number
  warnings: number
  categories: Record<string, number>
  types: Record<string, number>
  statuses: Record<string, number>
}

export type MemoryGraph = {
  version: number
  generatedAt: string
  root: string
  config: {
    categories: CategoryDef[]
    types: TypeDef[]
    statuses: StatusDef[]
  }
  notes: MemoryNote[]
  links: MemoryLink[]
  issues: MemoryIssue[]
  stats: MemoryStats
}

export type ColorMode = 'type' | 'category'
