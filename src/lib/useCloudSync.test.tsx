// @vitest-environment jsdom
import { useState } from 'react'
import { act, renderHook, waitFor, cleanup } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useCloudSync } from './useCloudSync'
import { emptyDocument, type SyncDocument } from './syncMerge'
const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }))
vi.mock('./cloud', () => ({ cloud: { rpc } }))
beforeEach(() => { localStorage.clear(); rpc.mockReset() })
afterEach(cleanup)
it('loads a cloud account without sending guest data and retries pending local edits', async () => {
  const remote = { ...emptyDocument, closet: [{ id: 'cloud-item' }] }
  rpc.mockResolvedValue({data:remote,error:null})
  const {result} = renderHook(() => {
    const [value,setValue] = useState<SyncDocument>(emptyDocument)
    return {value,setValue,sync:useCloudSync('account-a',value,setValue)}
  })
  await waitFor(() => expect(result.current.sync.ready).toBe(true))
  expect(rpc.mock.calls[0][1]).toEqual({p_patch:{}})
  expect(result.current.value.closet).toEqual(remote.closet)
  rpc.mockResolvedValueOnce({data:null,error:new Error('offline')})
  act(() => result.current.setValue({...remote,closet:[...remote.closet,{id:'offline-add'}]}))
  await act(async () => { await result.current.sync.retry() })
  expect(result.current.value.closet).toHaveLength(2)
  expect(result.current.sync.status).toContain('이 기기에 보관')
  rpc.mockResolvedValueOnce({data:{...remote,closet:[...remote.closet,{id:'offline-add'}]},error:null})
  await act(async () => { await result.current.sync.retry() })
  expect(rpc.mock.calls.at(-1)?.[1].p_patch.closet.upsert).toEqual([{id:'offline-add'}])
  expect(result.current.sync.status).toBe('동기화 완료')
})
it('merges a local edit made during a request without losing the server result', async () => {
  let resolve!: (value: unknown) => void
  rpc.mockImplementationOnce(() => new Promise((done) => {resolve=done}))
  const {result} = renderHook(() => {
    const [value,setValue] = useState<SyncDocument>(emptyDocument)
    return {value,setValue,sync:useCloudSync('account-b',value,setValue)}
  })
  act(() => result.current.setValue({...emptyDocument,closet:[{id:'local'}]}))
  await act(async () => resolve({data:{...emptyDocument,closet:[{id:'remote'}]},error:null}))
  expect(result.current.value.closet).toEqual([{id:'remote'},{id:'local'}])
})
