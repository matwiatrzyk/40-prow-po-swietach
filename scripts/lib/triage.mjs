import { matchesAny } from './pr-body.mjs'

export function triage(files, config, { author = '', updateType = '' } = {}) {
  const byId = Object.fromEntries(config.categories.map(c => [c.id, c]))
  const perFile = files.map(file => {
    const rule = config.rules.find(r =>
      matchesAny(file, r.paths) &&
      (!r.onlyAuthors || r.onlyAuthors.includes(author)) &&
      (!r.onlyUpdateTypes || r.onlyUpdateTypes.includes(updateType)))
    return { file, category: rule ? rule.category : config.default }
  })
  const top = perFile.reduce((best, f) => (byId[f.category].level > byId[best].level ? f.category : best),
    perFile.length ? perFile[0].category : config.default)
  return { category: byId[top], files: perFile }
}
