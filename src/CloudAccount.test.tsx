// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { CloudAccount } from './CloudAccount'
const { google } = vi.hoisted(() => ({ google: vi.fn() }))
vi.mock('./lib/cloud', () => ({ cloud: { auth: { signOut: vi.fn() } }, signInWithGoogle: google }))
afterEach(() => { cleanup(); vi.clearAllMocks() })
it('starts Google login without email or password', async () => {
  google.mockResolvedValue(undefined)
  const user = userEvent.setup()
  render(<CloudAccount ready status="" onRetry={async () => {}} onImport={async () => {}} />)
  await user.click(screen.getByRole('button', { name: 'Google 로그인' }))
  await user.click(screen.getByRole('button', { name: 'Google로 계속하기' }))
  expect(google).toHaveBeenCalledTimes(1)
})
it('shows Google setup failures and allows another attempt', async () => {
  google.mockRejectedValue(new Error('Google 설정을 확인해 주세요.'))
  const user = userEvent.setup()
  render(<CloudAccount ready status="" onRetry={async () => {}} onImport={async () => {}} />)
  await user.click(screen.getByRole('button', { name: 'Google 로그인' }))
  await user.click(screen.getByRole('button', { name: 'Google로 계속하기' }))
  expect(await screen.findByText('Google 설정을 확인해 주세요.')).toBeTruthy()
  expect((screen.getByRole('button', { name: 'Google로 계속하기' }) as HTMLButtonElement).disabled).toBe(false)
})
