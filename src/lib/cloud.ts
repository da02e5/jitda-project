import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
export const cloud = url && key && import.meta.env.MODE !== 'test' ? createClient(url, key) : null
let owner: string | null = null
export function setImageOwner(id: string | null) { owner = id }
export function getImageOwner() { return owner }
export const imageBucket = 'wardrobe-images'

export async function signInWithGoogle() {
  if (!cloud) throw new Error('로그인 서비스를 연결하지 못했어요.')
  const response = await fetch(url + '/auth/v1/settings', { headers: { apikey: key } })
  if (!response.ok) throw new Error('로그인 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.')
  const settings = await response.json()
  if (!settings.external?.google) throw new Error('구글 로그인 연결 설정을 마무리 중이에요. 잠시 후 다시 시도해 주세요.')
  const { error } = await cloud.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin, queryParams: { prompt: 'select_account' } },
  })
  if (error) throw new Error('구글 로그인을 시작하지 못했어요. 다시 시도해 주세요.')
}
