/**
 * Rend `memory/INDEX.md`, le point d'entrée que tout agent lit en premier.
 */
export function renderIndex(graph) {
  const { config } = graph
  const typeLabels = new Map(config.types.map((type) => [type.id, type.label]))
  const statusLabels = new Map(config.statuses.map((status) => [status.id, status.label]))
  const lines = []

  lines.push('<!-- Fichier généré par `npm --prefix .agent run memory:index`. Ne pas éditer à la main. -->', '')
  lines.push('# Mémoire du projet — index', '')
  lines.push(
    "> Point d'entrée unique de la mémoire partagée. Une note = un fichier Markdown dans `.agent/memory/`,",
    '> identifiable par son nom de fichier sans `.md` et citable avec `[[identifiant]]`.',
    '>',
    '> Conventions : [README.md](./README.md) · schéma : [SCHEMA.md](./SCHEMA.md) ·',
    '> graphe : `npm --prefix .agent run dev` (interface de visualisation).',
    '>',
    `> ${graph.stats.notes} notes · ${graph.stats.mentions} mentions · ${graph.stats.related} référence(s) liée(s) · ` +
      `${graph.stats.links} liens uniques · ${graph.stats.brokenLinks} lien(s) cassé(s) · ${graph.stats.orphans.length} orpheline(s)`,
    '',
  )

  for (const category of config.categories) {
    const notes = graph.notes.filter((note) => note.category === category.id)
    lines.push(`## ${category.id} — ${category.label} (${notes.length})`, '')
    if (category.description) {
      lines.push(`_${category.description}_`, '')
    }
    if (notes.length === 0) {
      lines.push('_Aucune note pour le moment._', '')
      continue
    }
    lines.push('| Note | Titre | Type | Statut | Mise à jour | Liens |', '| --- | --- | --- | --- | --- | --- |')
    for (const note of notes) {
      lines.push(
        `| [[${note.id}]] | ${cell(note.title)} | ${cell(typeLabels.get(note.type) ?? note.type)} | ` +
          `${cell(statusLabels.get(note.status) ?? note.status)} | ${note.updated || '—'} | ${note.degree} |`,
      )
    }
    lines.push('')
  }

  const hubs = graph.notes.filter((note) => note.degree > 1).sort((left, right) => right.degree - left.degree).slice(0, 5)
  if (hubs.length > 0) {
    lines.push('## Notes les plus connectées', '')
    for (const note of hubs) {
      lines.push(`- [[${note.id}]] — ${note.degree} connexion(s) · ${cell(note.summary || note.title)}`)
    }
    lines.push('')
  }

  if (graph.stats.orphans.length > 0) {
    lines.push('## Notes orphelines', '')
    lines.push('_Aucun lien entrant ou sortant : à relier ou à trier._', '')
    for (const id of graph.stats.orphans) {
      const note = graph.notes.find((entry) => entry.id === id)
      lines.push(`- [[${id}]]${note ? ` — ${cell(note.title)}` : ''}`)
    }
    lines.push('')
  }

  lines.push('## Santé de la mémoire', '')
  if (graph.issues.length === 0) {
    lines.push('- Aucun problème détecté.', '')
  } else {
    const shown = graph.issues.slice(0, 40)
    for (const issue of shown) {
      const location = issue.path ? ` \`${issue.path}\`` : ''
      lines.push(`- **${issue.severity}** \`${issue.code}\`${location} — ${cell(issue.message)}`)
    }
    if (graph.issues.length > shown.length) {
      lines.push(`- … et ${graph.issues.length - shown.length} autre(s), voir \`npm --prefix .agent run memory:check\`.`)
    }
    lines.push('')
  }

  lines.push('## Ajouter une note', '')
  lines.push('```bash', 'npm --prefix .agent run memory:new -- --title "Titre de la note" --type decision --category 01_Architecture', 'npm --prefix .agent run memory:index', '```', '')
  lines.push('Modèle minimal :', '')
  lines.push('```markdown', '---', 'title: Titre de la note', 'type: note', 'status: draft', 'created: 2026-01-31', 'updated: 2026-01-31', 'tags: [sujet]', 'related: []', '---', '', 'Corps de la note, avec des mentions [[autre-note]].', '```', '')
  lines.push('_Ce fichier est régénéré à chaque `npm --prefix .agent run memory:index` ; toute édition manuelle sera perdue._', '')

  return lines.join('\n')
}

function cell(value) {
  return String(value ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim()
}


