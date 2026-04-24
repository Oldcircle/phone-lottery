import { create } from 'zustand'
import { db } from '@/lib/db'
import type { PhoneRecord } from '@/lib/db'
import { detectCarrier, isValidPhone, normalizePhone } from '@/lib/phone'

interface PoolState {
  phones: PhoneRecord[]
  loading: boolean
  load: () => Promise<void>
  addMany: (
    inputs: string[],
    opts?: { batch?: string; note?: string },
  ) => Promise<{ added: number; duplicated: number; invalid: number }>
  remove: (ids: number[]) => Promise<void>
  updateStatus: (ids: number[], status: PhoneRecord['status']) => Promise<void>
  clearAll: () => Promise<void>
  clearDrawn: () => Promise<void>
  restoreAll: () => Promise<void>
}

export const usePoolStore = create<PoolState>((set, get) => ({
  phones: [],
  loading: false,

  async load() {
    set({ loading: true })
    const phones = await db.phones.orderBy('createdAt').toArray()
    set({ phones, loading: false })
  },

  async addMany(inputs, opts) {
    let added = 0
    let duplicated = 0
    let invalid = 0
    const now = Date.now()
    const existing = new Set((await db.phones.toArray()).map((p) => p.phone))
    const toInsert: PhoneRecord[] = []
    const seenInBatch = new Set<string>()
    for (const raw of inputs) {
      const phone = normalizePhone(raw)
      if (!isValidPhone(phone)) {
        invalid++
        continue
      }
      if (existing.has(phone) || seenInBatch.has(phone)) {
        duplicated++
        continue
      }
      seenInBatch.add(phone)
      toInsert.push({
        phone,
        carrier: detectCarrier(phone),
        status: 'active',
        batch: opts?.batch,
        note: opts?.note,
        createdAt: now,
      })
      added++
    }
    if (toInsert.length > 0) {
      await db.phones.bulkAdd(toInsert)
      await get().load()
    }
    return { added, duplicated, invalid }
  },

  async remove(ids) {
    await db.phones.bulkDelete(ids)
    await get().load()
  },

  async updateStatus(ids, status) {
    await db.phones
      .where('id')
      .anyOf(ids)
      .modify((p) => {
        p.status = status
      })
    await get().load()
  },

  async clearAll() {
    await db.phones.clear()
    await get().load()
  },

  async clearDrawn() {
    await db.phones.where('status').equals('drawn').delete()
    await get().load()
  },

  async restoreAll() {
    await db.phones
      .where('status')
      .anyOf(['drawn', 'disabled'])
      .modify((p) => {
        p.status = 'active'
        delete p.drawnAt
        delete p.drawSessionId
      })
    await get().load()
  },
}))
