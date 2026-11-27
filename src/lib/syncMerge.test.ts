import { describe, it, expect } from 'vitest'
import { applyChanges, changes, emptyDocument } from './syncMerge'
describe('cross-device merge', () => {
  it('retains independent additions from two devices', () => {
    const local = { ...emptyDocument, closet: [{ id: 'phone' }] }
    const remote = { ...emptyDocument, closet: [{ id: 'desktop' }] }
    expect(applyChanges(remote, changes(emptyDocument, local)).closet.map((x) => x.id)).toEqual(['desktop', 'phone'])
  })
  it('does not resurrect a remotely deleted item which stayed unchanged locally', () => {
    const base = { ...emptyDocument, closet: [{ id: 'old' }] }
    const local = { ...base, closet: [{ id: 'old' }, { id: 'new' }] }
    expect(applyChanges(emptyDocument, changes(base, local)).closet).toEqual([{ id: 'new' }])
  })
  it('propagates explicit deletion without deleting another device addition', () => {
    const base = { ...emptyDocument, closet: [{ id: 'old' }] }
    const remote = { ...base, closet: [{ id: 'old' }, { id: 'new' }] }
    expect(applyChanges(remote, changes(base, emptyDocument)).closet).toEqual([{ id: 'new' }])
  })
  it('retains edits made while a request was in flight', () => {
    const sent = { ...emptyDocument, references: [{ id: 'photo', category: '출근룩' }] }
    const current = { ...sent, references: [{ id: 'photo', category: '데이트룩' }], lookCategories: ['데이트룩'] }
    const remote = { ...sent, closet: [{ id: 'other-device' }] }
    expect(applyChanges(remote, changes(sent, current))).toEqual({ ...current, closet: remote.closet })
  })
})
