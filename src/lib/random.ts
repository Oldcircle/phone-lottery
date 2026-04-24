/** 使用 crypto.getRandomValues 生成 [0, max) 的无偏整数 */
export function unbiasedRandomInt(max: number): number {
  if (max <= 0) throw new Error('max must be > 0')
  if (max === 1) return 0
  const maxUint32 = 0xffffffff
  const limit = Math.floor((maxUint32 + 1) / max) * max
  const buf = new Uint32Array(1)
  while (true) {
    crypto.getRandomValues(buf)
    if (buf[0] < limit) return buf[0] % max
  }
}

/** Fisher–Yates 抽取：原数组的前 k 个位置会被打乱为抽样结果 */
export function sampleWithoutReplacement<T>(pool: T[], k: number): T[] {
  const n = pool.length
  if (k <= 0) return []
  if (k >= n) return [...pool].sort(() => unbiasedRandomInt(2) - 0.5)
  const arr = [...pool]
  for (let i = 0; i < k; i++) {
    const j = i + unbiasedRandomInt(n - i)
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
  return arr.slice(0, k)
}
