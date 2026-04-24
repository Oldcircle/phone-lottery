import { create } from 'zustand'
import { db } from '@/lib/db'
import type { DrawSession, PhoneRecord } from '@/lib/db'
import { sampleWithoutReplacement } from '@/lib/random'
import { usePoolStore } from './pool'

interface SessionState {
  sessions: DrawSession[]
  loading: boolean
  load: () => Promise<void>
  draw: (opts: {
    count: number
    title: string
    note?: string
    carrierFilter?: string[]
    prefixFilter?: string
  }) => Promise<{ session: DrawSession; winners: PhoneRecord[] }>
  remove: (ids: number[]) => Promise<void>
  clearAll: () => Promise<void>
}

export const useSessionStore = create<SessionState>((set, get) => ({
  sessions: [],
  loading: false,

  async load() {
    set({ loading: true })
    const sessions = await db.sessions.orderBy('createdAt').reverse().toArray()
    set({ sessions, loading: false })
  },

  async draw({ count, title, note, carrierFilter, prefixFilter }) {
    if (count <= 0) throw new Error('抽取数量必须 ≥ 1')

    const candidates = await db.phones
      .where('status')
      .equals('active')
      .and((p) => {
        if (carrierFilter && carrierFilter.length > 0 && !carrierFilter.includes(p.carrier)) {
          return false
        }
        if (prefixFilter && !p.phone.startsWith(prefixFilter)) {
          return false
        }
        return true
      })
      .toArray()

    if (candidates.length === 0) throw new Error('号码池为空或筛选后无可抽号码')
    if (count > candidates.length) {
      throw new Error(`号码池仅剩 ${candidates.length} 个，少于目标 ${count}`)
    }

    const winners = sampleWithoutReplacement(candidates, count)
    const now = Date.now()

    const sessionId = await db.sessions.add({
      title,
      note,
      count: winners.length,
      phones: winners.map((w) => w.phone),
      createdAt: now,
    })

    const winnerIds = winners.map((w) => w.id!).filter(Boolean)
    await db.phones
      .where('id')
      .anyOf(winnerIds)
      .modify((p) => {
        p.status = 'drawn'
        p.drawnAt = now
        p.drawSessionId = sessionId as number
      })

    const session = (await db.sessions.get(sessionId))!
    await get().load()
    await usePoolStore.getState().load()
    return { session, winners }
  },

  async remove(ids) {
    await db.sessions.bulkDelete(ids)
    await get().load()
  },

  async clearAll() {
    await db.sessions.clear()
    await get().load()
  },
}))
