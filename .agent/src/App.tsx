import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import DetailsPanel from './components/DetailsPanel'
import GraphView from './components/GraphView'
import SkyView from './components/SkyView'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import { Icons } from './components/Icons'
import { createGraphIndex, noteMatches } from './lib/graph-index'
import { loadMemory } from './lib/data'
import type { ColorMode, MemoryGraph } from './types'

export default function App() {
  const [graph, setGraph] = useState<MemoryGraph | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null)
  const [typeFilter, setTypeFilter] = useState<string | null>(null)
  const [colorMode, setColorMode] = useState<ColorMode>('type')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [focusRequest, setFocusRequest] = useState<{ id: string; nonce: number } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [viewMode, setViewMode] = useState<'map' | 'sky'>('sky')
  const searchRef = useRef<HTMLInputElement | null>(null)

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const data = await loadMemory()
      setGraph(data)
      setError(null)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Erreur inconnue')
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const index = useMemo(() => (graph ? createGraphIndex(graph) : null), [graph])

  const queryMatches = useMemo(() => {
    if (!index) return new Set<string>()
    if (!query.trim()) return new Set(index.graph.notes.map((note) => note.id))
    const normalized = index.graph.notes.filter((note) => noteMatches(note, query))
    return new Set(normalized.map((note) => note.id))
  }, [index, query])

  const activeIds = useMemo(() => {
    if (!index) return new Set<string>()
    return new Set(
      index.graph.notes
        .filter(
          (note) =>
            queryMatches.has(note.id) &&
            (!categoryFilter || note.category === categoryFilter) &&
            (!typeFilter || note.type === typeFilter),
        )
        .map((note) => note.id),
    )
  }, [index, queryMatches, categoryFilter, typeFilter])

  const selectedNote = selectedId && index ? index.noteById.get(selectedId) : undefined

  useEffect(() => {
    if (!index || !selectedId) return
    if (!index.noteById.has(selectedId)) setSelectedId(null)
  }, [index, selectedId])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSelectedId(null)
        setQuery('')
        setSidebarOpen(false)
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
        return
      }
      if (event.key === '/' && !isTypingTarget(event.target)) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const selectNote = useCallback((id: string) => {
    setSelectedId(id)
    setFocusRequest((current) => ({ id, nonce: (current?.nonce ?? 0) + 1 }))
    setSidebarOpen(false)
  }, [])

  const handleGraphSelect = useCallback((id: string | null) => {
    setSelectedId(id)
  }, [])

  const clearFilters = useCallback(() => {
    setQuery('')
    setCategoryFilter(null)
    setTypeFilter(null)
  }, [])

  const reload = useCallback(() => {
    void load(true)
  }, [load])

  if (loading) {
    return (
      <div className="boot">
        <div className="boot-inner">
          <span className="boot-pulse" aria-hidden="true" />
          <p>Chargement de la mémoire…</p>
        </div>
      </div>
    )
  }

  if (!index) {
    return (
      <div className="boot">
        <div className="error-card">
          <span className="eyebrow">Mémoire indisponible</span>
          <h1>Impossible de charger le graphe</h1>
          <p>{error ?? 'Les données du graphe sont absentes.'}</p>
          <p>Générez-les puis réessayez :</p>
          <code>npm --prefix .agent run memory:index</code>
          <button type="button" className="primary-button" onClick={() => void load()}>
            Réessayer
          </button>
        </div>
      </div>
    )
  }

  const category = categoryFilter ? index.categoryById.get(categoryFilter) : undefined
  const type = typeFilter ? index.typeById.get(typeFilter) : undefined
  const filtersActive = Boolean(categoryFilter || typeFilter || query.trim())

  return (
    <div className="app">
      <Sidebar
        index={index}
        matches={queryMatches}
        query={query}
        categoryFilter={categoryFilter}
        typeFilter={typeFilter}
        selectedId={selectedId ?? null}
        open={sidebarOpen}
        onCategoryFilter={setCategoryFilter}
        onTypeFilter={setTypeFilter}
        onSelect={selectNote}
        onReload={reload}
        onClose={() => setSidebarOpen(false)}
      />

      {sidebarOpen ? (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Fermer le panneau"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <div className="stage">
        <Topbar
          noteCount={index.graph.stats.notes}
          linkCount={index.graph.stats.links}
          query={query}
          matchCount={queryMatches.size}
          colorMode={colorMode}
          searchRef={searchRef}
          onQueryChange={setQuery}
          onColorModeChange={setColorMode}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <div className="graph-wrap">
          {viewMode === 'sky' ? (
            <SkyView
              index={index}
              colorMode={colorMode}
              activeIds={activeIds}
              selectedId={selectedId ?? null}
              focusRequest={focusRequest}
              onSelect={handleGraphSelect}
            />
          ) : (
            <GraphView
              index={index}
              colorMode={colorMode}
              activeIds={activeIds}
              selectedId={selectedId ?? null}
              focusRequest={focusRequest}
              onSelect={handleGraphSelect}
            />
          )}

          <div className="segmented view-switch" role="group" aria-label="Mode de visualisation">
            <button
              type="button"
              aria-pressed={viewMode === 'map'}
              onClick={() => setViewMode('map')}
              title="Vue carte : îles par catégorie"
            >
              Carte
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'sky'}
              onClick={() => setViewMode('sky')}
              title="Vue ciel : galaxies et étoiles"
            >
              Ciel
            </button>
          </div>

          {filtersActive ? (
            <div className="stage-filters">
              {category ? (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => setCategoryFilter(null)}
                  title="Retirer le filtre de catégorie"
                >
                  <span className="dot" style={{ background: category.color }} />
                  {category.label}
                  <Icons.Close size={10} />
                </button>
              ) : null}
              {type ? (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => setTypeFilter(null)}
                  title="Retirer le filtre de type"
                >
                  <span className="dot" style={{ background: type.color }} />
                  {type.label}
                  <Icons.Close size={10} />
                </button>
              ) : null}
              {query.trim() ? (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => setQuery('')}
                  title="Effacer la recherche"
                >
                  <Icons.Search size={10} />
                  « {query.trim()} » · {queryMatches.size}
                  <Icons.Close size={10} />
                </button>
              ) : null}
              <button type="button" className="filter-clear" onClick={clearFilters}>
                Tout effacer
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <DetailsPanel
        index={index}
        note={selectedNote}
        visible={Boolean(selectedNote)}
        onSelect={selectNote}
        onClose={() => setSelectedId(null)}
      />
    </div>
  )
}


function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName.toLowerCase()
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable
}
