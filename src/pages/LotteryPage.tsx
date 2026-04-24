import { useEffect, useMemo, useRef, useState } from 'react'
import { usePoolStore } from '@/store/pool'
import { useSessionStore } from '@/store/session'
import { useToast } from '@/components/Toast'
import { CarrierBadge } from '@/components/CarrierBadge'
import type { Carrier } from '@/lib/phone'
import { CARRIER_LABEL } from '@/lib/phone'
import type { PhoneRecord } from '@/lib/db'
import clsx from 'clsx'

const CARRIERS: Carrier[] = ['CM', 'CU', 'CT', 'VNO']

export default function LotteryPage() {
  const { phones } = usePoolStore()
  const { draw } = useSessionStore()
  const toast = useToast()

  const [count, setCount] = useState(1)
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [carrierFilter, setCarrierFilter] = useState<Carrier[]>([])
  const [prefixFilter, setPrefixFilter] = useState('')
  const [winners, setWinners] = useState<PhoneRecord[]>([])
  const [rolling, setRolling] = useState(false)
  const [rollDigits, setRollDigits] = useState('')
  const rollTimer = useRef<number | null>(null)

  const activePhones = useMemo(() => phones.filter((p) => p.status === 'active'), [phones])
  const drawnCount = phones.length - activePhones.length

  const filteredCount = useMemo(() => {
    return activePhones.filter((p) => {
      if (carrierFilter.length > 0 && !carrierFilter.includes(p.carrier as Carrier)) return false
      if (prefixFilter && !p.phone.startsWith(prefixFilter)) return false
      return true
    }).length
  }, [activePhones, carrierFilter, prefixFilter])

  useEffect(() => {
    return () => {
      if (rollTimer.current) clearInterval(rollTimer.current)
    }
  }, [])

  const startRoll = () => {
    setRolling(true)
    rollTimer.current = window.setInterval(() => {
      const d = Array.from({ length: 11 }, () => Math.floor(Math.random() * 10)).join('')
      setRollDigits(d)
    }, 50)
  }

  const stopRoll = () => {
    if (rollTimer.current) {
      clearInterval(rollTimer.current)
      rollTimer.current = null
    }
    setRolling(false)
  }

  const handleDraw = async () => {
    if (filteredCount === 0) {
      toast.push('当前筛选条件下没有可抽号码', 'warning')
      return
    }
    if (count < 1) {
      toast.push('请输入抽取数量', 'warning')
      return
    }
    if (count > filteredCount) {
      toast.push(`可抽 ${filteredCount} 个，不足 ${count}`, 'warning')
      return
    }
    setWinners([])
    startRoll()
    await new Promise((r) => setTimeout(r, 1500 + Math.min(count, 10) * 120))
    try {
      const { winners: w } = await draw({
        count,
        title: title || `抽奖-${new Date().toLocaleString('zh-CN')}`,
        note,
        carrierFilter,
        prefixFilter: prefixFilter || undefined,
      })
      stopRoll()
      setWinners(w)
      toast.push(`成功抽出 ${w.length} 个号码`, 'success')
    } catch (err) {
      stopRoll()
      toast.push(err instanceof Error ? err.message : '抽奖失败', 'error')
    }
  }

  const toggleCarrier = (c: Carrier) => {
    setCarrierFilter((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* 控制面板 */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-gray-900">号码池概况</h2>
            <div className="grid grid-cols-3 gap-4">
              <Stat label="总数" value={phones.length} />
              <Stat label="剩余可抽" value={activePhones.length} accent="text-brand-600" />
              <Stat label="已抽中" value={drawnCount} accent="text-gray-500" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-gray-900">抽奖设置</h2>
            <div className="space-y-4">
              <Field label="本场标题">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：2026 春季客户答谢会"
                  className="input"
                />
              </Field>
              <Field label="抽取数量">
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, filteredCount)}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value) || 1)}
                  className="input"
                />
                <div className="mt-1 text-xs text-gray-500">
                  当前筛选后可抽 <span className="font-semibold text-gray-700">{filteredCount}</span> 个
                </div>
              </Field>
              <Field label="运营商筛选">
                <div className="flex flex-wrap gap-2">
                  {CARRIERS.map((c) => {
                    const active = carrierFilter.includes(c)
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleCarrier(c)}
                        className={clsx(
                          'rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset transition',
                          active
                            ? 'bg-brand-600 text-white ring-brand-600'
                            : 'bg-white text-gray-700 ring-gray-200 hover:bg-gray-50',
                        )}
                      >
                        {CARRIER_LABEL[c]}
                      </button>
                    )
                  })}
                  {carrierFilter.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCarrierFilter([])}
                      className="rounded-full px-3 py-1 text-xs text-gray-500 hover:text-gray-800"
                    >
                      清除
                    </button>
                  )}
                </div>
              </Field>
              <Field label="前缀筛选（可选）">
                <input
                  type="text"
                  value={prefixFilter}
                  onChange={(e) => setPrefixFilter(e.target.value.replace(/\D/g, ''))}
                  placeholder="例如 138"
                  className="input"
                />
              </Field>
              <Field label="备注（可选）">
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="本场备注..."
                  className="input"
                />
              </Field>
              <button
                type="button"
                onClick={handleDraw}
                disabled={rolling}
                className="w-full rounded-lg bg-gradient-to-r from-brand-500 to-brand-700 px-4 py-3 text-base font-semibold text-white shadow-md transition hover:shadow-lg disabled:opacity-60"
              >
                {rolling ? '正在抽取...' : '🎲 开始抽奖'}
              </button>
            </div>
          </div>
        </div>

        {/* 结果展示 */}
        <div className="space-y-6">
          <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gradient-to-br from-brand-50 via-white to-white p-8 shadow-sm">
            <div className="text-sm font-medium text-brand-700">抽奖中 · 号码滚动</div>
            <div className="mt-4 font-mono text-5xl font-bold tracking-wider text-gray-900 number-tabular md:text-6xl">
              {rolling ? rollDigits : winners[0]?.phone ?? '— — — — — — — — — — —'}
            </div>
            <div className="mt-3 text-xs text-gray-500">
              {rolling
                ? '正在从号码池中抽取...'
                : winners.length > 0
                  ? `最新一场共抽出 ${winners.length} 个号码`
                  : '点击「开始抽奖」开始一场新的抽取'}
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-900">中奖名单</h2>
              {winners.length > 0 && (
                <span className="text-xs text-gray-500">共 {winners.length} 个</span>
              )}
            </div>
            {winners.length === 0 ? (
              <div className="py-12 text-center text-sm text-gray-400">暂无中奖号码</div>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {winners.map((w, idx) => (
                  <li
                    key={w.phone}
                    className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 animate-roll-in"
                    style={{ animationDelay: `${idx * 40}ms` }}
                  >
                    <span className="font-mono text-base font-semibold text-gray-900 number-tabular">
                      {w.phone}
                    </span>
                    <CarrierBadge carrier={w.carrier} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  accent = 'text-gray-900',
}: {
  label: string
  value: number
  accent?: string
}) {
  return (
    <div>
      <div className={clsx('text-2xl font-bold number-tabular', accent)}>{value}</div>
      <div className="mt-1 text-xs text-gray-500">{label}</div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1 text-xs font-medium text-gray-600">{label}</div>
      {children}
    </label>
  )
}
