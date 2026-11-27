import { useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { cloud, signInWithGoogle } from './lib/cloud'

export function CloudAccount({ user, status, ready, onRetry, onImport }: { user?: User; status: string; ready: boolean; onRetry: () => Promise<void>; onImport: () => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  if (!cloud) return null
  async function action(task: () => Promise<void>) { setBusy(true); setMessage(''); try { await task() } catch (error) { setMessage(error instanceof Error ? error.message : '다시 시도해 주세요.') } finally { setBusy(false) } }
  return <section className="cloud-account" aria-label="계정과 동기화">
    <div className="cloud-account-summary"><div><strong>{user ? (user.user_metadata?.full_name || user.email || 'Google 계정') : '휴대폰과 컴퓨터에서 같은 옷장'}</strong><p role="status">{user ? status : 'Google 계정으로 로그인하면 옷장·참고 이미지·카테고리가 동기화돼요.'}</p></div><button type="button" onClick={() => setOpen(!open)}>{open ? '닫기' : user ? '동기화 관리' : 'Google 로그인'}</button></div>
    {open && (user ? <div className="cloud-account-actions"><p>다른 기기에서 같은 Google 계정으로 로그인하면 저장한 옷과 참고 코디를 불러올 수 있어요.</p><button type="button" disabled={busy || !ready} onClick={() => void action(onImport)}>다른 기기 데이터 가져오기</button><button type="button" disabled={busy} onClick={() => void action(onRetry)}>지금 동기화</button><button type="button" disabled={busy} onClick={() => void action(async () => { await onRetry(); const result = await cloud!.auth.signOut({ scope: 'local' }); if (result.error) throw result.error })}>로그아웃</button></div> : <div className="cloud-login"><button type="button" className="google-sign-in" disabled={busy} onClick={() => void action(signInWithGoogle)}>Google로 계속하기</button><small>휴대폰과 컴퓨터에서 같은 Google 계정을 선택해 주세요.</small></div>)}
    {message && <p role="status">{message}</p>}
  </section>
}
