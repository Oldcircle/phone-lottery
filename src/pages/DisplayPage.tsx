import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePoolStore } from '@/store/pool'
import { useSessionStore } from '@/store/session'
import type { PhoneRecord } from '@/lib/db'
import { CARRIER_LABEL } from '@/lib/phone'
import type { Carrier } from '@/lib/phone'
import clsx from 'clsx'

export default function DisplayPage() {
  const { phones, load } = usePoolStore()
  const { draw, load: loadSessions } = useSessionStore()

  const [count, setCount] = useState(1)
  const [title, setTitle] = useState('')
  const [winners, setWinners] = useState<PhoneRecord[]>([])
  const [rolling, setRolling] = useState(false)
  const [rollText, setRollText] = useState('— — — — — — — — — — —')
  const rollTimer = useRef<number | null>(null)

  const active = useMemo(() => phones.filter((p) => p.status === 'active'), [phones])

  useEffect(() => {
    void load()
    void loadSessions()
  }, [load, loadSessions])

  useEffect(() => {
    return () => {
      if (rollTimer.current) clearInterval(rollTimer.current)
    }
  }, [])

  const handleDraw = async () => {
    if (active.length === 0 || count < 1 || count > active.length) return
    setWinners([])
    setRolling(true)
    rollTimer.current = window.setInterval(() => {
      const d = Array.from({ length: 11 }, () => Math.floor(Math.random() * 10)).join('')
      setRollText(d)
    }, 40)
    await new Promise((r) => setTimeout(r, 1800 + Math.min(count, 20) * 150))
    try {
      const { winners: w } = await draw({
        count,
        title: title || `大屏抽奖-${new Date().toLocaleString('zh-CN')}`,
      })
      setWinners(w)
      setRollText(w[0]?.phone ?? '')
    } catch {
      setRollText('— 无法抽取 —')
    } finally {
      if (rollTimer.current) {
        clearInterval(rollTimer.current)
        rollTimer.current = null
      }
      setRolling(false)
    }
  }

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => null)
    } else {
      document.exitFullscreen().catch(() => null)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-900 via-brand-900 to-slate-900 text-white">
      <div className="flex items-center justify-between px-10 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 font-bold">
            摇
          </div>
          <div>
            <div className="text-lg font-semibold">号码摇号 · 大屏展示</div>
            <div className="text-xs text-white/60">活动现场专用</div>
          </div>
        </div>
        <div className="flex gap-3 text-sm">
          <button type="button" onClick={handleFullscreen} className="rounded-md bg-white/10 px-3 py-1.5 hover:bg-white/20">
            全屏
          </button>
          <Link to="/" className="rounded-md bg-white/10 px-3 py-1.5 hover:bg-white/20">
            返回
          </Link>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 pb-10">
        <div className="mb-6 flex flex-wrap justify-center gap-6 text-center">
          <Stat label="号码池总数" value={phones.length} />
          <Stat label="剩余" value={active.length} accent="text-brand-300" />
          <Stat label="本场抽取" value={count} />
        </div>

        <div className="relative w-full max-w-5xl rounded-3xl bg-white/5 p-12 text-center shadow-2xl ring-1 ring-white/10 backdrop-blur">
          <div
            className={clsx(
              'font-mono font-bold tracking-widest number-tabular',
              'text-[clamp(3rem,12vw,10rem)]',
              rolling ? 'text-brand-200' : 'text-white',
            )}
          >
            {winners.length > 0 && !rolling ? winners[0]!.phone : rollText}
          </div>
          {winners.length > 0 && !rolling && (
            <div className="mt-3 text-xl text-brand-200">
              {CARRIER_LABEL[(winners[0]!.carrier as Carrier) ?? 'UNKNOWN']}
            </div>
          )}
        </div>

        {winners.length > 1 && (
          <div className="mt-8 grid max-w-6xl gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {winners.slice(1).map((w, idx) => (
              <div
                key={w.phone}
                style={{ animationDelay: `${idx * 60}ms` }}
                className="animate-roll-in rounded-xl bg-white/10 px-4 py-3 text-center font-mono text-xl font-semibold ring-1 ring-white/20 number-tabular"
              >
                {w.phone}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-3 border-t border-white/10 bg-black/20 px-10 py-5">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="本场标题"
          className="w-64 rounded-lg bg-white/10 px-3 py-2 text-sm text-white placeholder-white/50 outline-none ring-1 ring-white/10 focus:ring-brand-400"
        />
        <input
          type="number"
          min={1}
          max={Math.max(1, active.length)}
          value={count}
          onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))}
          className="w-24 rounded-lg bg-white/10 px-3 py-2 text-center text-sm font-semibold text-white outline-none ring-1 ring-white/10 focus:ring-brand-400"
        />
        <button
          type="button"
          onClick={handleDraw}
          disabled={rolling || active.length === 0}
          className="rounded-lg bg-gradient-to-r from-brand-400 to-brand-600 px-8 py-2.5 text-lg font-bold text-white shadow-lg transition hover:shadow-2xl disabled:opacity-50"
        >
          {rolling ? '抽取中...' : '🎲 开始摇号'}
        </button>
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  accent = 'text-white',
}: {
  label: string
  value: number
  accent?: string
}) {
  return (
    <div>
      <div className={clsx('text-3xl font-bold number-tabular', accent)}>{value}</div>
      <div className="mt-1 text-xs text-white/60">{label}</div>
    </div>
  )
}
