import { describe, expect, it } from 'vitest'
import {
  detectCarrier,
  generateNumbersByRange,
  isValidPhone,
  maskPhone,
  normalizePhone,
} from '../phone'

describe('isValidPhone', () => {
  it('accepts valid 11-digit numbers starting with 1', () => {
    expect(isValidPhone('13800138000')).toBe(true)
    expect(isValidPhone('19912345678')).toBe(true)
  })

  it('rejects non-11-digit, non-1-prefix, or non-numeric', () => {
    expect(isValidPhone('1380013800')).toBe(false)
    expect(isValidPhone('23800138000')).toBe(false)
    expect(isValidPhone('13800 138000')).toBe(false)
    expect(isValidPhone('abc')).toBe(false)
    expect(isValidPhone('')).toBe(false)
  })

  it('trims surrounding whitespace', () => {
    expect(isValidPhone(' 13800138000 ')).toBe(true)
  })
})

describe('normalizePhone', () => {
  it('strips non-digits, leading zeros, and +86/86 prefix', () => {
    expect(normalizePhone('138-0013-8000')).toBe('13800138000')
    expect(normalizePhone('+86 13800138000')).toBe('13800138000')
    expect(normalizePhone('86 13800138000')).toBe('13800138000')
    expect(normalizePhone('013800138000')).toBe('13800138000')
  })

  it('handles null/undefined gracefully', () => {
    // @ts-expect-error test runtime robustness
    expect(normalizePhone(null)).toBe('')
    // @ts-expect-error test runtime robustness
    expect(normalizePhone(undefined)).toBe('')
  })
})

describe('detectCarrier', () => {
  it('identifies China Mobile (CM)', () => {
    expect(detectCarrier('13800138000')).toBe('CM')
    expect(detectCarrier('15912345678')).toBe('CM')
    expect(detectCarrier('19812345678')).toBe('CM')
  })

  it('identifies China Unicom (CU)', () => {
    expect(detectCarrier('13012345678')).toBe('CU')
    expect(detectCarrier('18612345678')).toBe('CU')
  })

  it('identifies China Telecom (CT)', () => {
    expect(detectCarrier('18912345678')).toBe('CT')
    expect(detectCarrier('19912345678')).toBe('CT')
  })

  it('returns UNKNOWN for invalid prefixes', () => {
    expect(detectCarrier('12012345678')).toBe('UNKNOWN')
    expect(detectCarrier('invalid')).toBe('UNKNOWN')
  })
})

describe('maskPhone', () => {
  it('masks middle 4 digits', () => {
    expect(maskPhone('13800138000')).toBe('138****8000')
  })

  it('returns input unchanged when not 11 chars', () => {
    expect(maskPhone('138')).toBe('138')
  })
})

describe('generateNumbersByRange', () => {
  it('generates numbers in the given range inclusive', () => {
    const result = generateNumbersByRange('1388888', 4, 0, 4)
    expect(result).toEqual([
      '13888880000',
      '13888880001',
      '13888880002',
      '13888880003',
      '13888880004',
    ])
  })

  it('handles reversed range by normalizing min→max', () => {
    const result = generateNumbersByRange('1388888', 4, 5, 3)
    expect(result).toHaveLength(3)
    expect(result[0]).toBe('13888880003')
    expect(result[2]).toBe('13888880005')
  })

  it('pads suffix with leading zeros to specified length', () => {
    const result = generateNumbersByRange('1388888888', 1, 0, 2)
    expect(result).toEqual(['13888888880', '13888888881', '13888888882'])
  })
})
