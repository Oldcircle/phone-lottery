import Dexie from 'dexie'
import type { EntityTable } from 'dexie'

export type NumberStatus = 'active' | 'drawn' | 'disabled'

export interface PhoneRecord {
  id?: number
  phone: string
  carrier: string
  status: NumberStatus
  batch?: string
  note?: string
  createdAt: number
  drawnAt?: number
  drawSessionId?: number
}

export interface DrawSession {
  id?: number
  title: string
  count: number
  phones: string[]
  createdAt: number
  note?: string
}

export interface AppSetting {
  key: string
  value: string
}

class PhoneLotteryDB extends Dexie {
  phones!: EntityTable<PhoneRecord, 'id'>
  sessions!: EntityTable<DrawSession, 'id'>
  settings!: EntityTable<AppSetting, 'key'>

  constructor() {
    super('PhoneLotteryDB')
    this.version(1).stores({
      phones: '++id, &phone, carrier, status, batch, createdAt, drawnAt',
      sessions: '++id, title, createdAt',
      settings: '&key',
    })
  }
}

export const db = new PhoneLotteryDB()

export async function getSetting(key: string): Promise<string | undefined> {
  const row = await db.settings.get(key)
  return row?.value
}

export async function setSetting(key: string, value: string): Promise<void> {
  await db.settings.put({ key, value })
}
