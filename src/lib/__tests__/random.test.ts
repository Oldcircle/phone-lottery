import { describe, expect, it } from 'vitest'
import { sampleWithoutReplacement, unbiasedRandomInt } from '../random'

describe('unbiasedRandomInt', () => {
  it('returns values in [0, max)', () => {
    for (let i = 0; i < 1000; i++) {
      const v = unbiasedRandomInt(10)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(10)
      expect(Number.isInteger(v)).toBe(true)
    }
  })

  it('returns 0 when max is 1', () => {
    expect(unbiasedRandomInt(1)).toBe(0)
  })

  it('throws when max <= 0', () => {
    expect(() => unbiasedRandomInt(0)).toThrow()
    expect(() => unbiasedRandomInt(-1)).toThrow()
  })

  it('covers the full range over many samples', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 2000; i++) seen.add(unbiasedRandomInt(5))
    expect(seen).toEqual(new Set([0, 1, 2, 3, 4]))
  })
})

describe('sampleWithoutReplacement', () => {
  const pool = Array.from({ length: 100 }, (_, i) => `n${i}`)

  it('returns exactly k items when k < pool.length', () => {
    const out = sampleWithoutReplacement(pool, 10)
    expect(out).toHaveLength(10)
  })

  it('returns unique items (no duplicates)', () => {
    const out = sampleWithoutReplacement(pool, 30)
    expect(new Set(out).size).toBe(30)
  })

  it('returns empty for k <= 0', () => {
    expect(sampleWithoutReplacement(pool, 0)).toEqual([])
    expect(sampleWithoutReplacement(pool, -5)).toEqual([])
  })

  it('returns all items when k >= pool.length', () => {
    const out = sampleWithoutReplacement(pool, 200)
    expect(out).toHaveLength(100)
    expect(new Set(out)).toEqual(new Set(pool))
  })

  it('does not mutate the input array', () => {
    const snapshot = [...pool]
    sampleWithoutReplacement(pool, 20)
    expect(pool).toEqual(snapshot)
  })
})
