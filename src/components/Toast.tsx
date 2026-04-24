import { createContext, useCallback, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import clsx from 'clsx'

type ToastKind = 'info' | 'success' | 'error' | 'warning'
interface ToastItem {
  id: number
  kind: ToastKind
  message: string
}
interface ToastCtx {
  push: (message: string, kind?: ToastKind) => void
}

const Ctx = createContext<ToastCtx | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const push = useCallback((message: string, kind: ToastKind = 'info') => {
    const id = Date.now() + Math.random()
    setItems((prev) => [...prev, { id, kind, message }])
    setTimeout(() => {
      setItems((prev) => prev.filter((i) => i.id !== id))
    }, 3500)
  }, [])
  return (
    <Ctx.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed right-6 top-6 z-50 flex flex-col gap-2">
        {items.map((i) => (
          <div
            key={i.id}
            className={clsx(
              'pointer-events-auto rounded-lg px-4 py-2 text-sm shadow-lg ring-1 ring-inset animate-roll-in',
              i.kind === 'success' && 'bg-green-50 text-green-800 ring-green-200',
              i.kind === 'error' && 'bg-red-50 text-red-800 ring-red-200',
              i.kind === 'warning' && 'bg-amber-50 text-amber-800 ring-amber-200',
              i.kind === 'info' && 'bg-gray-900 text-white ring-gray-900',
            )}
          >
            {i.message}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
