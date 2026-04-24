import { useMemo, useRef, useState } from 'react'
import { usePoolStore } from '@/store/pool'
import { useToast } from '@/components/Toast'
import { CarrierBadge } from '@/components/CarrierBadge'
import { CARRIER_LABEL, generateNumbersByRange } from '@/lib/phone'
import type { Carrier } from '@/lib/phone'
import { exportPhonesToExcel, parsePhonesFromFile } from '@/lib/excel'
import clsx from 'clsx'

type ImportMode = 'manual' | 'file' | 'generate'

const PAGE_SIZE = 50

export default function PoolPage() {
  const { phones, addMany, remove, updateStatus } = usePoolStore()
  const toast = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [mode, setMode] = useState<ImportMode>('manual')
  const [manualText, setManualText] = useState('')
  const [batch, setBatch] = useState('')
  const [genPrefix, setGenPrefix] = useState('1388888')
  const [genSuffixLen, setGenSuffixLen] = useState(4)
  const [genStart, setGenStart] = useState(0)
  const [genEnd, setGenEnd] = useState(99)

  const [filterCarriers, setFilterCarriers] = useState<Carrier[]>([])
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'drawn'>('all')
  const [filterSearch, setFilterSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Set<number>>(new Set())

  const filtered = useMemo(() => {
    return phones.filter((p) => {
      if (filterStatus !== 'all' && p.status !== filterStatus) return false
      if (filterCarriers.length > 0 && !filterCarriers.includes(p.carrier as Carrier)) return false
      if (filterSearch && !p.phone.includes(filterSearch.replace(/\D/g, ''))) return false
      return true
    })
  }, [phones, filterStatus, filterCarriers, filterSearch])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const carrierStats = useMemo(() => {
    const counts: Record<string, number> = { CM: 0, CU: 0, CT: 0, VNO: 0, UNKNOWN: 0 }
    for (const p of phones) counts[p.carrier] = (counts[p.carrier] ?? 0) + 1
    return counts
  }, [phones])

  const handleImportManual = async () => {
    const lines = manualText
      .split(/[\s,;\n\r\t]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (lines.length === 0) {
      toast.push('请输入号码', 'warning')
      return
    }
    const res = await addMany(lines, { batch })
    setManualText('')
    toast.push(
      `导入完成：新增 ${res.added}，重复 ${res.duplicated}，无效 ${res.invalid}`,
      res.added > 0 ? 'success' : 'warning',
    )
  }

  const handleImportFile = async (file: File) => {
    try {
      toast.push('正在解析文件...', 'info')
      const phones = await parsePhonesFromFile(file)
      if (phones.length === 0) {
        toast.push('文件中未识别到有效手机号', 'warning')
        return
      }
      const res = await addMany(phones, { batch: batch || file.name })
      toast.push(
        `导入完成：新增 ${res.added}，重复 ${res.duplicated}`,
        res.added > 0 ? 'success' : 'warning',
      )
    } catch (err) {
      toast.push(err instanceof Error ? err.message : '文件解析失败', 'error')
    }
  }

  const handleGenerate = async () => {
    if (!/^\d+$/.test(genPrefix)) {
      toast.push('前缀必须为数字', 'warning')
      return
    }
    if (genPrefix.length + genSuffixLen !== 11) {
      toast.push(`前缀(${genPrefix.length}) + 尾号(${genSuffixLen}) 必须等于 11`, 'warning')
      return
    }
    const range = Math.abs(genEnd - genStart) + 1
    if (range > 100000) {
      toast.push('单次生成不能超过 10 万个', 'warning')
      return
    }
    const list = generateNumbersByRange(genPrefix, genSuffixLen, genStart, genEnd)
    const res = await addMany(list, { batch: batch || `生成-${genPrefix}` })
    toast.push(
      `生成 ${list.length} 个，新增 ${res.added}，重复 ${res.duplicated}`,
      res.added > 0 ? 'success' : 'warning',
    )
  }

  const toggleSelect = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const togglePageSelect = () => {
    const ids = pageItems.map((p) => p.id!).filter(Boolean)
    const allSelected = ids.every((id) => selected.has(id))
    setSelected((prev) => {
      const next = new Set(prev)
      if (allSelected) ids.forEach((id) => next.delete(id))
      else ids.forEach((id) => next.add(id))
      return next
    })
  }

  const handleBulkRemove = async () => {
    if (selected.size === 0) return
    if (!confirm(`确定删除 ${selected.size} 个号码？`)) return
    await remove([...selected])
    setSelected(new Set())
    toast.push('删除成功', 'success')
  }

  const handleBulkRestore = async () => {
    if (selected.size === 0) return
    await updateStatus([...selected], 'active')
    setSelected(new Set())
    toast.push('已恢复为可抽状态', 'success')
  }

  const handleExport = () => {
    const data = (filtered.length > 0 ? filtered : phones).map((p) => ({
      phone: p.phone,
      carrier: CARRIER_LABEL[p.carrier as Carrier] ?? p.carrier,
      batch: p.batch,
      drawnAt: p.drawnAt ? new Date(p.drawnAt).toLocaleString('zh-CN') : '',
      note: p.note,
    }))
    if (data.length === 0) {
      toast.push('没有可导出的号码', 'warning')
      return
    }
    exportPhonesToExcel(data, `号码池-${new Date().toISOString().slice(0, 10)}.xlsx`)
  }

  const toggleFilterCarrier = (c: Carrier) => {
    setFilterCarriers((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    )
    setPage(1)
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
      {/* 概览 */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">号码池管理</h1>
            <p className="mt-1 text-sm text-gray-500">导入、生成、维护用于抽奖的手机号</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Stat label="总数" value={phones.length} />
            <Stat label="可抽" value={phones.filter((p) => p.status === 'active').length} accent="text-brand-600" />
            <Stat label="已抽" value={phones.filter((p) => p.status === 'drawn').length} accent="text-gray-500" />
            <div className="hidden h-10 w-px bg-gray-200 md:block" />
            <div className="flex flex-wrap gap-2 text-xs">
              {(['CM', 'CU', 'CT', 'VNO'] as Carrier[]).map((c) => (
                <span key={c} className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-gray-700">
                  {CARRIER_LABEL[c]} <span className="font-semibold">{carrierStats[c] ?? 0}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 导入区 */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2 border-b border-gray-100 pb-3">
          {(['manual', 'file', 'generate'] as ImportMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={clsx(
                'rounded-md px-3 py-1.5 text-sm font-medium transition',
                mode === m
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900',
              )}
            >
              {m === 'manual' ? '手动输入' : m === 'file' ? 'Excel/CSV 导入' : '前缀批量生成'}
            </button>
          ))}
          <div className="ml-auto">
            <input
              type="text"
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
              placeholder="批次标记（可选）"
              className="input w-48"
            />
          </div>
        </div>

        {mode === 'manual' && (
          <div className="space-y-3">
            <textarea
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              rows={6}
              className="input font-mono"
              placeholder={'每行一个或用空格/逗号分隔，例如：\n13800138000\n13912345678 13888888888'}
            />
            <button type="button" onClick={handleImportManual} className="btn btn-primary">
              导入
            </button>
          </div>
        )}

        {mode === 'file' && (
          <div className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.txt"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (f) await handleImportFile(f)
                if (fileInputRef.current) fileInputRef.current.value = ''
              }}
            />
            <div
              className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center transition hover:border-brand-400 hover:bg-brand-50/40"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={async (e) => {
                e.preventDefault()
                const f = e.dataTransfer.files?.[0]
                if (f) await handleImportFile(f)
              }}
            >
              <div className="text-3xl">📄</div>
              <div className="mt-2 text-sm font-medium text-gray-700">点击或拖入 .xlsx / .xls / .csv 文件</div>
              <div className="mt-1 text-xs text-gray-500">
                自动识别所有单元格中的 11 位手机号，跳过非法和重复
              </div>
            </div>
          </div>
        )}

        {mode === 'generate' && (
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="前缀">
              <input
                type="text"
                value={genPrefix}
                onChange={(e) => setGenPrefix(e.target.value.replace(/\D/g, ''))}
                className="input font-mono"
              />
            </Field>
            <Field label="尾号位数">
              <input
                type="number"
                min={1}
                max={11}
                value={genSuffixLen}
                onChange={(e) => setGenSuffixLen(Math.max(1, Math.min(11, Number(e.target.value) || 1)))}
                className="input"
              />
            </Field>
            <Field label="起始尾号">
              <input
                type="number"
                min={0}
                value={genStart}
                onChange={(e) => setGenStart(Math.max(0, Number(e.target.value) || 0))}
                className="input number-tabular"
              />
            </Field>
            <Field label="结束尾号">
              <input
                type="number"
                min={0}
                value={genEnd}
                onChange={(e) => setGenEnd(Math.max(0, Number(e.target.value) || 0))}
                className="input number-tabular"
              />
            </Field>
            <div className="sm:col-span-4 flex items-center justify-between">
              <div className="text-xs text-gray-500">
                即将生成 <span className="font-semibold text-gray-700">{Math.abs(genEnd - genStart) + 1}</span> 个号码，示例：
                <span className="ml-2 font-mono text-gray-700">
                  {genPrefix}
                  {String(genStart).padStart(genSuffixLen, '0')}
                </span>
              </div>
              <button type="button" onClick={handleGenerate} className="btn btn-primary">
                生成并导入
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 列表区 */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 p-4">
          <input
            type="text"
            value={filterSearch}
            onChange={(e) => {
              setFilterSearch(e.target.value)
              setPage(1)
            }}
            placeholder="搜索号码片段"
            className="input w-48"
          />
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value as 'all' | 'active' | 'drawn')
              setPage(1)
            }}
            className="input w-32"
          >
            <option value="all">全部状态</option>
            <option value="active">仅可抽</option>
            <option value="drawn">仅已抽</option>
          </select>
          <div className="flex flex-wrap gap-1.5">
            {(['CM', 'CU', 'CT', 'VNO'] as Carrier[]).map((c) => {
              const active = filterCarriers.includes(c)
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleFilterCarrier(c)}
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
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={handleExport} className="btn">
              导出 Excel
            </button>
            {selected.size > 0 && (
              <>
                <span className="text-xs text-gray-500">已选 {selected.size}</span>
                <button type="button" onClick={handleBulkRestore} className="btn">
                  恢复
                </button>
                <button type="button" onClick={handleBulkRemove} className="btn btn-danger">
                  删除
                </button>
              </>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="w-10 px-4 py-2.5">
                  <input
                    type="checkbox"
                    checked={
                      pageItems.length > 0 &&
                      pageItems.every((p) => selected.has(p.id!))
                    }
                    onChange={togglePageSelect}
                  />
                </th>
                <th className="px-4 py-2.5">号码</th>
                <th className="px-4 py-2.5">运营商</th>
                <th className="px-4 py-2.5">状态</th>
                <th className="px-4 py-2.5">批次</th>
                <th className="px-4 py-2.5">添加时间</th>
                <th className="px-4 py-2.5">抽中时间</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    暂无数据
                  </td>
                </tr>
              ) : (
                pageItems.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5">
                      <input
                        type="checkbox"
                        checked={selected.has(p.id!)}
                        onChange={() => toggleSelect(p.id!)}
                      />
                    </td>
                    <td className="px-4 py-2.5 font-mono number-tabular text-gray-900">
                      {p.phone}
                    </td>
                    <td className="px-4 py-2.5">
                      <CarrierBadge carrier={p.carrier} />
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-500">{p.batch ?? '—'}</td>
                    <td className="px-4 py-2.5 text-xs text-gray-500">
                      {new Date(p.createdAt).toLocaleString('zh-CN')}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-500">
                      {p.drawnAt ? new Date(p.drawnAt).toLocaleString('zh-CN') : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 text-sm text-gray-600">
          <div>
            共 {filtered.length} 条 · 第 {page} / {totalPages} 页
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="btn"
            >
              上一页
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="btn"
            >
              下一页
            </button>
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
    <div className="text-right">
      <div className={clsx('text-2xl font-bold leading-none number-tabular', accent)}>{value}</div>
      <div className="mt-1 text-xs text-gray-500">{label}</div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: 'bg-green-50 text-green-700 ring-green-200',
    drawn: 'bg-amber-50 text-amber-700 ring-amber-200',
    disabled: 'bg-gray-100 text-gray-500 ring-gray-200',
  }
  const label: Record<string, string> = {
    active: '可抽',
    drawn: '已抽',
    disabled: '已停用',
  }
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        map[status] ?? map.disabled,
      )}
    >
      {label[status] ?? status}
    </span>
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
