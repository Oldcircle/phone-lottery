import { useState } from 'react'
import { useSessionStore } from '@/store/session'
import { usePoolStore } from '@/store/pool'
import { useToast } from '@/components/Toast'
import { exportPhonesToExcel } from '@/lib/excel'
import { CARRIER_LABEL, detectCarrier } from '@/lib/phone'
import type { Carrier } from '@/lib/phone'
import clsx from 'clsx'

export default function HistoryPage() {
  const { sessions, remove } = useSessionStore()
  const { phones } = usePoolStore()
  const toast = useToast()
  const [expanded, setExpanded] = useState<number | null>(
    sessions[0]?.id ?? null,
  )

  const exportSession = (sessionId: number) => {
    const s = sessions.find((x) => x.id === sessionId)
    if (!s) return
    const data = s.phones.map((phone) => {
      const rec = phones.find((p) => p.phone === phone)
      const carrier = rec?.carrier ?? detectCarrier(phone)
      return {
        phone,
        carrier: CARRIER_LABEL[carrier as Carrier] ?? carrier,
        batch: rec?.batch ?? '',
        drawnAt: new Date(s.createdAt).toLocaleString('zh-CN'),
        note: s.note ?? '',
      }
    })
    exportPhonesToExcel(
      data,
      `${s.title}-${new Date(s.createdAt).toISOString().slice(0, 10)}.xlsx`,
    )
  }

  const deleteSession = async (id: number) => {
    if (!confirm('删除这场抽奖记录？号码状态不会被回滚，可在管理后台操作。')) return
    await remove([id])
    toast.push('已删除', 'success')
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">历史记录</h1>
          <p className="mt-1 text-sm text-gray-500">查看所有抽奖场次与中奖名单</p>
        </div>
        <span className="text-sm text-gray-500">共 {sessions.length} 场</span>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center text-sm text-gray-400">
          还没有抽奖记录
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => {
            const open = expanded === s.id
            return (
              <div
                key={s.id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setExpanded(open ? null : s.id!)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-gray-50"
                >
                  <div>
                    <div className="text-base font-semibold text-gray-900">{s.title}</div>
                    <div className="mt-1 text-xs text-gray-500">
                      {new Date(s.createdAt).toLocaleString('zh-CN')} · 共 {s.count} 个
                      {s.note && <span className="ml-2 text-gray-400">{s.note}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        exportSession(s.id!)
                      }}
                      className="btn"
                    >
                      导出
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        void deleteSession(s.id!)
                      }}
                      className="btn btn-danger"
                    >
                      删除
                    </button>
                    <span className={clsx('text-gray-400 transition', open && 'rotate-180')}>▾</span>
                  </div>
                </button>
                {open && (
                  <div className="border-t border-gray-100 bg-gray-50 p-4">
                    <ul className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                      {s.phones.map((p, idx) => (
                        <li
                          key={p}
                          className="flex items-center justify-between rounded-md bg-white px-3 py-2 text-sm ring-1 ring-gray-200"
                        >
                          <span className="text-xs text-gray-400">#{idx + 1}</span>
                          <span className="font-mono font-semibold text-gray-900 number-tabular">
                            {p}
                          </span>
                          <span className="text-xs text-gray-500">
                            {CARRIER_LABEL[detectCarrier(p)]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
