import { useState } from 'react'
import { useAuthStore } from '@/store/auth'
import { usePoolStore } from '@/store/pool'
import { useSessionStore } from '@/store/session'
import { useToast } from '@/components/Toast'
import { db } from '@/lib/db'

export default function AdminPage() {
  const { authed, initialized, login, logout, changePassword } = useAuthStore()
  const toast = useToast()
  const [password, setPassword] = useState('')

  if (!initialized) return null

  if (!authed) {
    return (
      <div className="mx-auto max-w-md px-6 py-16">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-gray-900">管理员登录</h1>
          <p className="mt-1 text-sm text-gray-500">
            首次使用默认密码为 <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs">admin123</code>，登录后请立即修改。
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              const ok = await login(password)
              if (ok) toast.push('登录成功', 'success')
              else toast.push('密码错误', 'error')
              setPassword('')
            }}
            className="mt-6 space-y-4"
          >
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              placeholder="管理员密码"
              autoFocus
            />
            <button type="submit" className="btn btn-primary w-full">
              登录
            </button>
          </form>
        </div>
      </div>
    )
  }

  return <AdminPanel onLogout={logout} onChangePassword={changePassword} />
}

function AdminPanel({
  onLogout,
  onChangePassword,
}: {
  onLogout: () => void
  onChangePassword: (oldPwd: string, newPwd: string) => Promise<boolean>
}) {
  const { phones, clearAll, clearDrawn, restoreAll } = usePoolStore()
  const { sessions, clearAll: clearSessions } = useSessionStore()
  const toast = useToast()
  const [oldPwd, setOldPwd] = useState('')
  const [newPwd, setNewPwd] = useState('')

  const drawn = phones.filter((p) => p.status === 'drawn').length

  const handleChangePwd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPwd.length < 4) {
      toast.push('新密码至少 4 位', 'warning')
      return
    }
    const ok = await onChangePassword(oldPwd, newPwd)
    if (ok) {
      toast.push('密码已更新', 'success')
      setOldPwd('')
      setNewPwd('')
    } else {
      toast.push('旧密码错误', 'error')
    }
  }

  const handleBackup = async () => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      phones: await db.phones.toArray(),
      sessions: await db.sessions.toArray(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `phone-lottery-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleRestore = async (file: File) => {
    try {
      const text = await file.text()
      const data = JSON.parse(text) as {
        phones?: Array<Record<string, unknown>>
        sessions?: Array<Record<string, unknown>>
      }
      if (!confirm('恢复备份将覆盖当前所有号码与历史数据，确认继续？')) return
      await db.transaction('rw', db.phones, db.sessions, async () => {
        await db.phones.clear()
        await db.sessions.clear()
        if (data.phones) await db.phones.bulkAdd(data.phones as never)
        if (data.sessions) await db.sessions.bulkAdd(data.sessions as never)
      })
      toast.push('恢复成功，刷新后生效', 'success')
      setTimeout(() => window.location.reload(), 800)
    } catch (err) {
      toast.push(err instanceof Error ? err.message : '备份文件无效', 'error')
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">管理后台</h1>
          <p className="mt-1 text-sm text-gray-500">数据维护、备份与账号设置</p>
        </div>
        <button type="button" onClick={onLogout} className="btn">
          退出登录
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 数据管理 */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-semibold text-gray-900">数据管理</h2>
          <div className="grid grid-cols-3 gap-4 rounded-lg bg-gray-50 p-4 text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900 number-tabular">{phones.length}</div>
              <div className="mt-1 text-xs text-gray-500">号码总数</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-amber-600 number-tabular">{drawn}</div>
              <div className="mt-1 text-xs text-gray-500">已抽</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-brand-600 number-tabular">{sessions.length}</div>
              <div className="mt-1 text-xs text-gray-500">历史场次</div>
            </div>
          </div>

          <div className="space-y-2">
            <DangerRow
              label="清除已抽号码"
              hint="从号码池移除已抽中号码，历史记录保留"
              button="执行"
              onClick={async () => {
                if (!confirm(`确定清除 ${drawn} 个已抽号码？`)) return
                await clearDrawn()
                toast.push('已清除', 'success')
              }}
            />
            <DangerRow
              label="恢复所有号码为可抽"
              hint="将已抽/停用号码重新标记为可抽"
              button="执行"
              onClick={async () => {
                if (!confirm('确认将所有号码状态重置为可抽？')) return
                await restoreAll()
                toast.push('已恢复', 'success')
              }}
            />
            <DangerRow
              label="清空所有历史记录"
              hint="删除全部抽奖场次（不影响号码池）"
              button="执行"
              danger
              onClick={async () => {
                if (!confirm('确认清空所有历史记录？不可撤销！')) return
                await clearSessions()
                toast.push('已清空', 'success')
              }}
            />
            <DangerRow
              label="清空号码池"
              hint="删除所有号码（历史记录中的数据仍保留）"
              button="清空"
              danger
              onClick={async () => {
                if (!confirm('确认清空号码池？不可撤销！')) return
                await clearAll()
                toast.push('已清空', 'success')
              }}
            />
          </div>
        </div>

        {/* 备份 & 密码 */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-semibold text-gray-900">备份与恢复</h2>
            <p className="text-sm text-gray-500">
              所有数据存储在浏览器 IndexedDB，换设备或清理浏览器前请先导出备份。
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleBackup} className="btn btn-primary">
                导出备份 (JSON)
              </button>
              <label className="btn cursor-pointer">
                导入备份
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    if (f) await handleRestore(f)
                    e.target.value = ''
                  }}
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-gray-900">修改密码</h2>
            <form onSubmit={handleChangePwd} className="mt-4 space-y-3">
              <input
                type="password"
                value={oldPwd}
                onChange={(e) => setOldPwd(e.target.value)}
                placeholder="旧密码"
                className="input"
              />
              <input
                type="password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="新密码（≥ 4 位）"
                className="input"
              />
              <button type="submit" className="btn btn-primary w-full">
                更新密码
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

function DangerRow({
  label,
  hint,
  button,
  danger,
  onClick,
}: {
  label: string
  hint: string
  button: string
  danger?: boolean
  onClick: () => void | Promise<void>
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 px-4 py-3">
      <div>
        <div className="text-sm font-medium text-gray-900">{label}</div>
        <div className="text-xs text-gray-500">{hint}</div>
      </div>
      <button
        type="button"
        onClick={() => void onClick()}
        className={danger ? 'btn btn-danger' : 'btn'}
      >
        {button}
      </button>
    </div>
  )
}
