export type Entity = { id: string }
export type SyncDocument = {
  closet: Entity[]
  references?: Entity[]
  lookCategories?: string[]
  outing?: unknown
  skippedIntro?: boolean
  demoCloset?: boolean
}
export type Patch = {
  closet?: { upsert: Entity[]; remove: string[] }
  references?: { upsert: Entity[]; remove: string[] }
  lookCategories?: string[]
  outing?: unknown
  skippedIntro?: boolean
  demoCloset?: boolean
}
export const emptyDocument: SyncDocument = { closet: [], references: [], lookCategories: [], skippedIntro: false, demoCloset: false }
export function changes(base: SyncDocument, next: SyncDocument): Patch {
  const patch: Patch = {}
  for (const field of ['closet', 'references'] as const) {
    const before = new Map((base[field] ?? []).map((item) => [item.id, item]))
    const after = new Map((next[field] ?? []).map((item) => [item.id, item]))
    const upsert = [...after.values()].filter((item) => JSON.stringify(before.get(item.id)) !== JSON.stringify(item))
    const remove = [...before.keys()].filter((id) => !after.has(id))
    if (upsert.length || remove.length) patch[field] = { upsert, remove }
  }
  const added = (next.lookCategories ?? []).filter((name) => !(base.lookCategories ?? []).includes(name))
  if (added.length) patch.lookCategories = added
  for (const field of ['outing', 'skippedIntro', 'demoCloset'] as const) {
    if (next[field] !== undefined && JSON.stringify(next[field]) !== JSON.stringify(base[field])) Object.assign(patch, { [field]: next[field] })
  }
  return patch
}
export function applyChanges<T extends SyncDocument>(remote: T, patch: Patch): T {
  const result = { ...remote }
  for (const field of ['closet', 'references'] as const) {
    const edits = patch[field]
    if (!edits) continue
    const items = new Map((remote[field] ?? []).map((item) => [item.id, item]))
    edits.remove.forEach((id) => items.delete(id))
    edits.upsert.forEach((item) => items.set(item.id, item))
    Object.assign(result, { [field]: [...items.values()] })
  }
  if (patch.lookCategories) result.lookCategories = [...new Set([...(remote.lookCategories ?? []), ...patch.lookCategories])]
  for (const field of ['outing', 'skippedIntro', 'demoCloset'] as const) {
    if (patch[field] !== undefined) Object.assign(result, { [field]: patch[field] })
  }
  return result
}
