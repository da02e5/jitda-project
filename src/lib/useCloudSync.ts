import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { cloud } from './cloud'
import { applyChanges, changes, emptyDocument, type SyncDocument } from './syncMerge'

export function useCloudSync<T extends SyncDocument>(userId: string | undefined, value: T, setValue: Dispatch<SetStateAction<T>>) {
  const latest = useRef(value)
  latest.current = value
  const base = useRef<SyncDocument>(emptyDocument)
  const running = useRef(false)
  const alive = useRef(true)
  const [ready, setReady] = useState(!userId)
  const [status, setStatus] = useState(userId ? '연결 중…' : '이 기기에 저장 중')
  const key = userId ? 'jitda-cloud-base:' + userId : ''
  const sync = useCallback(async () => {
    if (!cloud || !userId || running.current || !alive.current) return
    running.current = true
    const sent = latest.current
    setStatus('동기화 중…')
    try {
      if (!navigator.onLine) throw new Error('offline')
      const { data, error } = await cloud.rpc('sync_wardrobe', { p_patch: changes(base.current, sent) })
      if (error) throw error
      if (!alive.current) return
      const remote = { ...emptyDocument, ...data } as T
      const merged = applyChanges(remote, changes(sent, latest.current))
      base.current = remote
      localStorage.setItem(key, JSON.stringify(remote))
      latest.current = merged
      setValue((current) => JSON.stringify(current) === JSON.stringify(merged) ? current : merged)
      setReady(true)
      setStatus(Object.keys(changes(remote, merged)).length ? '변경사항 저장 대기' : '동기화 완료')
    } catch {
      if (alive.current) setStatus('연결을 확인해 주세요 · 변경사항은 이 기기에 보관 중')
    } finally { running.current = false }
  }, [userId, key, setValue])

  useEffect(() => {
    alive.current = true
    if (!userId) return
    try {
      const cached = localStorage.getItem(key)
      base.current = cached ? JSON.parse(cached) : emptyDocument
      if (cached) setReady(true)
    } catch { base.current = emptyDocument }
    void sync()
    const interval = window.setInterval(() => void sync(), 10000)
    const refresh = () => { if (!document.hidden) void sync() }
    window.addEventListener('online', refresh)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      alive.current = false
      window.clearInterval(interval)
      window.removeEventListener('online', refresh)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [userId, key, sync])

  useEffect(() => {
    if (!userId || !ready || !Object.keys(changes(base.current, value)).length) return
    setStatus('변경사항 저장 대기')
    const timer = window.setTimeout(() => void sync(), 500)
    return () => window.clearTimeout(timer)
  }, [value, ready, userId, sync])
  return { ready, status, retry: sync }
}
