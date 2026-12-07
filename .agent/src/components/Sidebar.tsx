import { useEffect, useMemo, useState } from 'react'
import type { GraphIndex } from '../lib/graph-index'
import { formatDateTime } from '../lib/format'
import { Icons } from './Icons'

type SidebarProps = {
  index: GraphIndex
  matches: Set<string>
  query: string
  categoryFilter: string | null
  typeFilter: string | null
  selectedId: string | null
  open: boolean
  onCategoryFilter: (id: string | null) => void
  onTypeFilter: (id: string | null) => void
  onSelect: (id: string) => void
  onReload: () => void
  onClose: () => void
}

export default function Sidebar({
  index,
  matches,
  query,
  categoryFilter,
  typeFilter,
  selectedId,
  open,
  onCategoryFilter,
  onTypeFilter,
  onSelect,
  onReload,
  onClose,
}: SidebarProps) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const selectedNote = selectedId ? index.noteById.get(selectedId) : undefined

  useEffect(() => {
    if (selectedNote) setExpanded(selectedNote.category)
  }, [selectedNote])

  const typeCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const note of index.graph.notes) {
      counts.set(note.type, (counts.get(note.type) ?? 0) + 1)
    }
    return counts
  }, [index])

  const presentTypes = useMemo(
    () =>
      [...index.graph.config.types]
        .filter((type) => (typeCounts.get(type.id) ?? 0) > 0)
        .sort((left, right) => (typeCounts.get(right.id) ?? 0) - (typeCounts.get(left.id) ?? 0)),
    [index, typeCounts],
  )

  return (
    <aside className={`sidebar${open ? ' is-open' : ''}`}>
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <BrandMark />
        </span>
        <div className="brand-text">
          <span className="brand-kicker">LF-CLOUD</span>
          <h1>Mémoire</h1>
        </div>
        <button
          type="button"
          className="icon-button sidebar-close"
          onClick={onClose}
          aria-label="Fermer le panneau"
        >
          <Icons.Close size={15} />
        </button>
      </div>

      <div className="sidebar-scroll">
        <section className="sidebar-section">
          <div className="section-head">
            <h2>Catégories</h2>
            <span>{index.graph.stats.notes}</span>
          </div>
          <ul className="tree">
            {index.graph.config.categories.map((category) => {
              const notes = index.notesByCategory.get(category.id) ?? []
              const visibleNotes = query ? notes.filter((note) => matches.has(note.id)) : notes
              const isExpanded = expanded === category.id
              const isActive = categoryFilter === category.id
              return (
                <li key={category.id}>
                  <div className={`tree-row${isActive ? ' is-active' : ''}`}>
                    <button
                      type="button"
                      className={`tree-chevron${isExpanded ? ' is-open' : ''}`}
                      onClick={() => setExpanded(isExpanded ? null : category.id)}
                      aria-label={`${isExpanded ? 'Replier' : 'Déplier'} ${category.label}`}
                      aria-expanded={isExpanded}
                    >
                      <Icons.Chevron size={12} />
                    </button>
                    <button
                      type="button"
                      className="tree-main"
                      onClick={() => onCategoryFilter(isActive ? null : category.id)}
                      aria-pressed={isActive}
                      title={category.description || category.label}
                    >
                      <span className="dot" style={{ background: category.color }} />
                      <span className="tree-label">{category.label}</span>
                    </button>
                    <span className="tree-count">{notes.length}</span>
                  </div>
                  {isExpanded ? (
                    <ul className="note-list">
                      {visibleNotes.length === 0 ? (
                        <li className="note-empty">{query ? 'Aucun résultat' : 'Aucune note'}</li>
                      ) : (
                        visibleNotes.map((note) => (
                          <li key={note.id}>
                            <button
                              type="button"
                              className={selectedId === note.id ? 'is-selected' : undefined}
                              onClick={() => onSelect(note.id)}
                              title={note.title}
                            >
                              {note.title}
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </section>

        <section className="sidebar-section">
          <div className="section-head">
            <h2>Types</h2>
            <span>{presentTypes.length}</span>
          </div>
          <ul className="legend">
            {presentTypes.map((type) => {
              const isActive = typeFilter === type.id
              return (
                <li key={type.id}>
                  <button
                    type="button"
                    className={`legend-row${isActive ? ' is-active' : ''}`}
                    onClick={() => onTypeFilter(isActive ? null : type.id)}
                    aria-pressed={isActive}
                    title={type.description || type.label}
                  >
                    <span className="dot" style={{ background: type.color }} />
                    <span className="legend-label">{type.label}</span>
                    <span className="tree-count">{typeCounts.get(type.id) ?? 0}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <div className="sidebar-footer">
        <div className="sync">
          <span className="sync-dot" aria-hidden="true" />
          <div className="sync-text">
            <strong>Index synchronisé</strong>
            <span>{formatDateTime(index.graph.generatedAt)}</span>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onReload}
            title="Recharger l'index"
            aria-label="Recharger l'index"
          >
            <Icons.Refresh size={13} />
          </button>
        </div>
        <p className="sidebar-hint">
          Éditer <code>.agent/memory/</code> puis <code>npm --prefix .agent run memory:index</code>
        </p>
      </div>
    </aside>
  )
}

function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" width="22" height="22" fill="none" aria-hidden="true">
      <path
        d="M8.5 9.5 16 18m6.5-10.5L17.2 17m-8.6 6.5 6.3-6.2m8.6 3.4-7.3-3.2"
        stroke="currentColor"
        strokeWidth="0.9"
        opacity="0.45"
      />
      <circle cx="8" cy="9" r="2.2" fill="currentColor" />
      <circle cx="23" cy="7" r="1.5" fill="currentColor" opacity="0.75" />
      <circle cx="16.5" cy="19" r="2.6" fill="currentColor" />
      <circle cx="7" cy="24" r="1.4" fill="currentColor" opacity="0.7" />
      <circle cx="25.5" cy="22.5" r="1.9" fill="currentColor" opacity="0.85" />
    </svg>
  )
}
