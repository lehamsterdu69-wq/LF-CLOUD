/**
 * Parseur YAML minimal, volontairement limité au sous-ensemble utilisé par les
 * notes de mémoire : scalaires, tableaux inline `[a, b]` et listes à puces.
 * Aucune dépendance externe, comportement stable dans tous les agents.
 */
export function parseFrontmatter(source) {
  const normalized = source.replace(/^\uFEFF/, '')
  const lines = normalized.split(/\r?\n/)
  const errors = []

  if (lines[0]?.trim() !== '---') {
    return { data: {}, hasFrontmatter: false, errors, body: normalized, frontmatterLines: 0 }
  }

  let end = -1
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index].trim() === '---') {
      end = index
      break
    }
  }

  if (end === -1) {
    errors.push('Bloc de métadonnées ouvert par --- mais jamais refermé.')
    return {
      data: {},
      hasFrontmatter: false,
      errors,
      body: lines.slice(1).join('\n'),
      frontmatterLines: 1,
    }
  }

  const data = {}
  let openListKey = null

  for (let index = 1; index < end; index += 1) {
    const line = lines[index]
    const lineNumber = index + 1
    if (!line.trim() || line.trim().startsWith('#')) continue

    const listItem = line.match(/^\s*-\s+(.*)$/)
    if (listItem) {
      if (!openListKey) {
        errors.push(`Ligne ${lineNumber} : élément de liste sans clé parente.`)
        continue
      }
      if (!Array.isArray(data[openListKey])) data[openListKey] = []
      const value = parseScalar(listItem[1])
      if (value !== '' && value !== null) data[openListKey].push(value)
      continue
    }

    const pair = line.match(/^([A-Za-z0-9_.-]+)\s*:\s*(.*)$/)
    if (!pair) {
      errors.push(`Ligne ${lineNumber} : « ${line.trim()} » n'est pas une paire clé/valeur valide.`)
      openListKey = null
      continue
    }

    const key = pair[1]
    const rawValue = pair[2].trim()

    if (rawValue === '') {
      data[key] = ''
      openListKey = key
      continue
    }

    if (rawValue.startsWith('[')) {
      if (!rawValue.endsWith(']')) {
        errors.push(`Ligne ${lineNumber} : tableau inline non fermé pour « ${key} ».`)
      }
      data[key] = splitInlineArray(rawValue.replace(/^\[/, '').replace(/\]$/, ''))
      openListKey = null
      continue
    }

    data[key] = parseScalar(rawValue)
    openListKey = null
  }

  return {
    data,
    hasFrontmatter: true,
    errors,
    body: lines.slice(end + 1).join('\n'),
    frontmatterLines: end + 1,
  }
}

function splitInlineArray(text) {
  const parts = []
  let buffer = ''
  let quote = null

  for (const char of text) {
    if (quote) {
      buffer += char
      if (char === quote) quote = null
      continue
    }
    if (char === '"' || char === "'") {
      quote = char
      buffer += char
      continue
    }
    if (char === ',') {
      parts.push(buffer)
      buffer = ''
      continue
    }
    buffer += char
  }
  parts.push(buffer)

  return parts
    .map((part) => parseScalar(part))
    .filter((value) => value !== '' && value !== null && value !== undefined)
}

function parseScalar(raw) {
  let value = String(raw).trim()
  if (value === '') return ''

  if (value.length > 1 && value.startsWith('"') && value.endsWith('"')) {
    return value.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, '\n')
  }
  if (value.length > 1 && value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1)
  }
  if (value === 'true') return true
  if (value === 'false') return false
  if (value === 'null' || value === '~') return null
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value)

  const comment = value.indexOf(' #')
  if (comment > 0) value = value.slice(0, comment).trim()
  return value
}
