import { useState } from 'react'
import type { GraphIndex, NoteConnection } from '../lib/graph-index'
import { colorFor, statusLabel, typeLabel } from '../lib/graph-index'
import { formatDate, plural } from '../lib/format'
import type { MemoryIssue, MemoryNote } from '../types'
import { Icons } from './Icons'

type DetailsPanelProps = {
  index: GraphIndex
  note: MemoryNote | undefined
  visible: boolean
  onSelect: (id: string) => void
  onClose: () => void
}

export default function DetailsPanel({ index, note, visible, onSelect, onClose }: DetailsPanelProps) {
  return (
    <aside className={`details${visible ? ' is-visible' : ''}`}>
      {note ? (
        <NoteDetails index={index} note={note} onSelect={onSelect} onClose={onClose} />
      ) : (
        <Overview index={index} onSelect={onSelect} />
      )}
    </aside>
  )
}

function Overview({ index, onSelect }: { index: GraphIndex; onSelect: (id: string) => void }) {
  const { stats, issues, notes } = index.graph
  const topNotes = [...notes]
    .filter((note) => note.degree > 0)
    .sort((left, right) => right.degree - left.degree)
    .slice(0, 5)
  const categories = index.graph.config.categories
  const maxCount = Math.max(1, ...categories.map((category) => index.notesByCategory.get(category.id)?.length ?? 0))
  const healthIssues = issues.slice(0, 4)

  return (
    <div className="details-scroll">
      <div className="panel-head">
        <span className="eyebrow">Vue d'ensemble</span>
        <h2>La mémoire en un coup d'œil</h2>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <strong>{stats.notes}</strong>
          <span>Notes</span>
        </div>
        <div className="stat-card">
          <strong>{stats.mentions}</strong>
          <span>Mentions</span>
        </div>
        <div className="stat-card">
          <strong>{stats.related}</strong>
          <span>Relations</span>
        </div>
        <div className={`stat-card${stats.brokenLinks > 0 ? ' is-bad' : ''}`}>
          <strong>{stats.brokenLinks}</strong>
          <span>Liens cassés</span>
        </div>
      </div>

      {stats.orphans.length > 0 ? (
        <p className="empty-line">
          {plural(stats.orphans.length, 'note orpheline')} à relier dans la mémoire.
        </p>
      ) : null}

      <section className="panel-section">
        <h3>
          Catégories <span>{plural(categories.length, 'catégorie')}</span>
        </h3>
        <div className="bars">
          {categories.map((category) => {
            const count = index.notesByCategory.get(category.id)?.length ?? 0
            const width = Math.round((count / maxCount) * 100)
            return (
              <div className="bar-row" key={category.id}>
                <span className="bar-label">
                  <span className="dot" style={{ background: category.color }} />
                  {category.label}
                </span>
                <span className="bar-count">{count}</span>
                <span className="bar-track">
                  <span
                    className="bar-fill"
                    style={{ width: `${width}%`, background: category.color }}
                  />
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="panel-section">
        <h3>
          Notes les plus connectées <span>{topNotes.length}</span>
        </h3>
        {topNotes.length === 0 ? (
          <p className="empty-line">Aucune connexion pour le moment.</p>
        ) : (
          <div className="conn-list">
            {topNotes.map((note) => {
              const category = index.categoryById.get(note.category)
              return (
                <button type="button" className="conn-row" key={note.id} onClick={() => onSelect(note.id)}>
                  <span className="conn-dot" style={{ background: category?.color }} />
                  <span className="conn-text">
                    <strong>{note.title}</strong>
                    <small>{plural(note.degree, 'connexion')} · {category?.label ?? note.category}</small>
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {healthIssues.length > 0 ? (
        <section className="panel-section">
          <h3>
            Santé de la mémoire <span>{stats.errors + stats.warnings}</span>
          </h3>
          <div className="issue-list">
            {healthIssues.map((issue, position) => (
              <IssueRow key={`${issue.code}-${position}`} issue={issue} />
            ))}
          </div>
          {issues.length > healthIssues.length ? (
            <p className="empty-line">… et {issues.length - healthIssues.length} autre(s) — voir .agent/memory/INDEX.md.</p>
          ) : null}
        </section>
      ) : null}

      <div className="hint-card">
        <span className="eyebrow">Ajouter une note</span>
        <code>npm --prefix .agent run memory:new -- --title "…"</code>
        <code>npm --prefix .agent run memory:index</code>
        <p>
          Les notes vivent dans <code>{index.graph.root}/</code>. Voir <code>.agent/memory/README.md</code> pour le
          contrat complet.
        </p>
      </div>
    </div>
  )
}

function NoteDetails({
  index,
  note,
  onSelect,
  onClose,
}: {
  index: GraphIndex
  note: MemoryNote
  onSelect: (id: string) => void
  onClose: () => void
}) {
  const category = index.categoryById.get(note.category)
  const type = index.typeById.get(note.type)
  const outgoing = index.outgoing.get(note.id) ?? []
  const incoming = index.incoming.get(note.id) ?? []
  const issues = index.issuesByNote.get(note.id) ?? []
  const showExcerpt = Boolean(note.excerpt) && note.excerpt !== note.summary

  return (
    <div className="details-scroll">
      <div className="note-panel-head">
        <span className="eyebrow" style={{ color: category?.color }}>
          <span className="dot" style={{ background: category?.color }} />
          {category?.label ?? note.category}
        </span>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Fermer le détail">
          <Icons.Close size={14} />
        </button>
      </div>

      <h2 className="note-title">{note.title}</h2>

      <div className="chip-row">
        <span className="chip">
          <span className="dot" style={{ background: colorFor(index, note, 'type') }} />
          {type?.label ?? note.type}
        </span>
        <span className="chip chip-quiet">{statusLabel(index, note.status)}</span>
      </div>

      <CopyPath value={note.path} />

      {note.summary ? <p className="summary">{note.summary}</p> : null}
      {showExcerpt ? <p className="excerpt">{note.excerpt}</p> : null}

      {note.tags.length > 0 ? (
        <div className="tag-list">
          {note.tags.map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      <dl className="meta-grid">
        <div>
          <dt>Créée</dt>
          <dd>{formatDate(note.created)}</dd>
        </div>
        <div>
          <dt>Mise à jour</dt>
          <dd>{formatDate(note.updated)}</dd>
        </div>
        <div>
          <dt>Connexions</dt>
          <dd>{note.degree}</dd>
        </div>
        <div>
          <dt>Volume</dt>
          <dd>{note.wordCount} mots</dd>
        </div>
      </dl>

      <section className="panel-section">
        <h3>
          Liens sortants <span>{outgoing.length}</span>
        </h3>
        {outgoing.length === 0 ? (
          <p className="empty-line">Aucun lien sortant.</p>
        ) : (
          <div className="conn-list">
            {outgoing.map((connection) => (
              <ConnectionRow
                key={connection.note.id}
                index={index}
                connection={connection}
                direction="out"
                onSelect={onSelect}
              />
            ))}
          </div>
        )}
      </section>

      <section className="panel-section">
        <h3>
          Liens entrants <span>{incoming.length}</span>
        </h3>
        {incoming.length === 0 ? (
          <p className="empty-line">Aucune note ne pointe vers celle-ci.</p>
        ) : (
          <div className="conn-list">
            {incoming.map((connection) => (
              <ConnectionRow
                key={connection.note.id}
                index={index}
                connection={connection}
                direction="in"
                onSelect={onSelect}
              />
            ))}
          </div>
        )}
      </section>

      {issues.length > 0 ? (
        <section className="panel-section">
          <h3>
            Points d'attention <span>{issues.length}</span>
          </h3>
          <div className="issue-list">
            {issues.map((issue, position) => (
              <IssueRow key={`${issue.code}-${position}`} issue={issue} />
            ))}
          </div>
        </section>
      ) : null}

      <p className="panel-footnote">
        Source : <code>{note.path}</code> · {note.lines} lignes
      </p>
    </div>
  )
}

function ConnectionRow({
  index,
  connection,
  direction,
  onSelect,
}: {
  index: GraphIndex
  connection: NoteConnection
  direction: 'in' | 'out'
  onSelect: (id: string) => void
}) {
  const note = connection.note
  const category = index.categoryById.get(note.category)
  const typeName = typeLabel(index, note.type)
  const kind = category?.label === typeName ? typeName : `${category?.label ?? note.category} · ${typeName}`
  const relations = connection.kinds.length
    ? connection.kinds.map((entry) => (entry === 'related' ? 'relation' : 'mention')).join(' + ')
    : 'mention'
  return (
    <button type="button" className="conn-row" onClick={() => onSelect(note.id)}>
      <span className="conn-icon">
        {direction === 'out' ? <Icons.ArrowOut size={12} /> : <Icons.ArrowIn size={12} />}
      </span>
      <span className="conn-text">
        <strong>{note.title}</strong>
        <small>
          {kind} · {relations}
        </small>
      </span>
    </button>
  )
}

function IssueRow({ issue }: { issue: MemoryIssue }) {
  return (
    <div className={`issue issue-${issue.severity}`}>
      <Icons.Warning size={12} />
      <span>{issue.message}</span>
    </div>
  )
}

function CopyPath({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="path-row">
      <code>{value}</code>
      <button
        type="button"
        className="icon-button"
        onClick={() => void copy()}
        title={copied ? 'Chemin copié' : 'Copier le chemin'}
        aria-label="Copier le chemin du fichier"
      >
        {copied ? <Icons.Check size={12} /> : <Icons.Copy size={12} />}
      </button>
    </div>
  )
}
