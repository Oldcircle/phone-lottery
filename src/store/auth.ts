import { create } from 'zustand'
import { getSetting, setSetting } from '@/lib/db'

const ADMIN_KEY = 'admin_password_hash'
const SESSION_KEY = 'phone-lottery-admin-session'
const DEFAULT_PASSWORD = 'admin123'

async function sha256(input: string): Promise<string> {
  const buf = new TextEncoder().encode(input)
  const hash = await crypto.subtle.digest('SHA-256', buf)
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function getStoredHash(): Promise<string> {
  let h = await getSetting(ADMIN_KEY)
  if (!h) {
    h = await sha256(DEFAULT_PASSWORD)
    await setSetting(ADMIN_KEY, h)
  }
  return h
}

interface AuthState {
  authed: boolean
  initialized: boolean
  init: () => void
  login: (password: string) => Promise<boolean>
  logout: () => void
  changePassword: (oldPwd: string, newPwd: string) => Promise<boolean>
}

export const useAuthStore = create<AuthState>((set) => ({
  authed: false,
  initialized: false,

  init() {
    const token = sessionStorage.getItem(SESSION_KEY)
    set({ authed: token === '1', initialized: true })
  },

  async login(password) {
    const stored = await getStoredHash()
    const hash = await sha256(password)
    if (hash === stored) {
      sessionStorage.setItem(SESSION_KEY, '1')
      set({ authed: true })
      return true
    }
    return false
  },

  logout() {
    sessionStorage.removeItem(SESSION_KEY)
    set({ authed: false })
  },

  async changePassword(oldPwd, newPwd) {
    const stored = await getStoredHash()
    const oldHash = await sha256(oldPwd)
    if (oldHash !== stored) return false
    const newHash = await sha256(newPwd)
    await setSetting(ADMIN_KEY, newHash)
    return true
  },
}))
