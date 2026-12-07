import type { MemoryGraph } from '../types'

const base = import.meta.env.BASE_URL

async function fetchGraph(file: string): Promise<MemoryGraph> {
  const response = await fetch(`${base}${file}`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`HTTP ${response.status} pour ${file}`)
  const data = (await response.json()) as MemoryGraph
  if (!data || !Array.isArray(data.notes) || !Array.isArray(data.links) || !data.config?.categories) {
    throw new Error(`Format de données inattendu dans ${file}`)
  }
  return data
}

export function loadMemory(): Promise<MemoryGraph> {
  return fetchGraph('graph.json')
}
