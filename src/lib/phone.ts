export type Carrier = 'CM' | 'CU' | 'CT' | 'VNO' | 'UNKNOWN'

export const CARRIER_LABEL: Record<Carrier, string> = {
  CM: '中国移动',
  CU: '中国联通',
  CT: '中国电信',
  VNO: '虚拟运营商',
  UNKNOWN: '未知',
}

export const CARRIER_COLOR: Record<Carrier, string> = {
  CM: 'bg-red-50 text-red-700 ring-red-200',
  CU: 'bg-rose-50 text-rose-700 ring-rose-200',
  CT: 'bg-sky-50 text-sky-700 ring-sky-200',
  VNO: 'bg-violet-50 text-violet-700 ring-violet-200',
  UNKNOWN: 'bg-gray-100 text-gray-600 ring-gray-200',
}

const CM_PREFIXES = [
  '134', '135', '136', '137', '138', '139',
  '147', '148', '150', '151', '152', '157', '158', '159',
  '172', '178',
  '182', '183', '184', '187', '188',
  '195', '197', '198',
]
const CU_PREFIXES = [
  '130', '131', '132',
  '145', '146',
  '155', '156',
  '166', '167',
  '171', '175', '176',
  '185', '186',
  '196',
]
const CT_PREFIXES = [
  '133',
  '149',
  '153',
  '173', '174', '177',
  '180', '181', '189',
  '190', '191', '193', '199',
]
const VNO_PREFIXES = ['162', '165', '167', '170', '171']

export function detectCarrier(phone: string): Carrier {
  const p = phone.trim()
  if (!/^1\d{10}$/.test(p)) return 'UNKNOWN'
  const prefix3 = p.slice(0, 3)
  const prefix4 = p.slice(0, 4)
  if (prefix4.startsWith('170') || prefix4 === '1700' || prefix4 === '1705' || prefix4 === '1709') {
    return 'VNO'
  }
  if (VNO_PREFIXES.includes(prefix3)) {
    if (CM_PREFIXES.includes(prefix3)) return 'CM'
    if (CU_PREFIXES.includes(prefix3)) return 'CU'
    if (CT_PREFIXES.includes(prefix3)) return 'CT'
    return 'VNO'
  }
  if (CM_PREFIXES.includes(prefix3)) return 'CM'
  if (CU_PREFIXES.includes(prefix3)) return 'CU'
  if (CT_PREFIXES.includes(prefix3)) return 'CT'
  return 'UNKNOWN'
}

export function isValidPhone(phone: string): boolean {
  return /^1\d{10}$/.test(phone.trim())
}

export function normalizePhone(raw: string): string {
  return String(raw ?? '').replace(/\D/g, '').replace(/^0+/, '').replace(/^86/, '').trim()
}

export function maskPhone(phone: string): string {
  if (phone.length !== 11) return phone
  return phone.slice(0, 3) + '****' + phone.slice(7)
}

/**
 * 生成号码：prefix + 指定范围的尾号段
 * - prefix: 前缀（如 "1388888"）
 * - suffixLength: 尾号位数
 * - start/end: 尾号起止（数值）
 */
export function generateNumbersByRange(
  prefix: string,
  suffixLength: number,
  start: number,
  end: number,
): string[] {
  const numbers: string[] = []
  const lo = Math.min(start, end)
  const hi = Math.max(start, end)
  for (let i = lo; i <= hi; i++) {
    const suffix = String(i).padStart(suffixLength, '0')
    numbers.push(prefix + suffix)
  }
  return numbers
}
