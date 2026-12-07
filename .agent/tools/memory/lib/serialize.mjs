/** Sérialise une valeur en scalaire YAML sur une ligne. */
export function yamlString(value) {
  return `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
}
