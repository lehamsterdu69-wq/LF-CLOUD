import type { RefObject } from 'react'
import type { ColorMode } from '../types'
import { Icons } from './Icons'

type TopbarProps = {
  noteCount: number
  linkCount: number
  query: string
  matchCount: number
  colorMode: ColorMode
  searchRef: RefObject<HTMLInputElement | null>
  onQueryChange: (value: string) => void
  onColorModeChange: (mode: ColorMode) => void
  onOpenSidebar: () => void
}

export default function Topbar({
  noteCount,
  linkCount,
  query,
  matchCount,
  colorMode,
  searchRef,
  onQueryChange,
  onColorModeChange,
  onOpenSidebar,
}: TopbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-main">
        <button
          type="button"
          className="icon-button menu-button"
          onClick={onOpenSidebar}
          aria-label="Ouvrir la liste des catégories"
        >
          <Icons.Menu size={16} />
        </button>
        <div className="topbar-heading">
          <span className="eyebrow">Mémoire partagée · LF-CLOUD</span>
          <div className="topbar-title-row">
            <h1>Réseau de notes</h1>
            <span className="topbar-meta">
              {noteCount} notes · {linkCount} liens
            </span>
          </div>
        </div>
      </div>

      <div className="topbar-tools">
        <div className={`search-field${query ? ' has-value' : ''}`}>
          <Icons.Search size={14} />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Rechercher une note, un tag, un identifiant…"
            aria-label="Rechercher dans la mémoire"
            spellCheck={false}
            autoComplete="off"
          />
          {query ? <span className="search-count">{matchCount}</span> : <kbd>/</kbd>}
          {query ? (
            <button
              type="button"
              className="search-clear"
              onClick={() => onQueryChange('')}
              aria-label="Effacer la recherche"
            >
              <Icons.Close size={12} />
            </button>
          ) : null}
        </div>

        <div className="segmented" role="group" aria-label="Coloration des nœuds">
          <button
            type="button"
            aria-pressed={colorMode === 'type'}
            onClick={() => onColorModeChange('type')}
          >
            Type
          </button>
          <button
            type="button"
            aria-pressed={colorMode === 'category'}
            onClick={() => onColorModeChange('category')}
          >
            Catégorie
          </button>
        </div>
      </div>
    </header>
  )
}
