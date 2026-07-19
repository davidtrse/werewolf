import { useState } from 'react'
import { createPortal } from 'react-dom'
import type { RoleDefinition } from '../types'
import { RoleInfoModal } from './RoleInfoModal'

interface Props {
  title: string
  subtitle?: string
  rolesInPlay?: RoleDefinition[]
  onStop?: () => void
}

export function ScreenHeader({ title, subtitle, rolesInPlay, onStop }: Props) {
  const [confirmingStop, setConfirmingStop] = useState(false)

  return (
    <header className="sticky top-0 z-40 flex flex-col gap-2 border-b border-slate-800 bg-slate-950/95 px-4 py-3 backdrop-blur">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold text-slate-100">{title}</h1>
          {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {rolesInPlay && <RoleInfoModal roles={rolesInPlay} />}
          {onStop && (
            <button
              type="button"
              onClick={() => setConfirmingStop(true)}
              className="rounded-full border border-red-800 px-3 py-1.5 text-sm text-red-300"
            >
              Dừng ván
            </button>
          )}
        </div>
      </div>

      {confirmingStop &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-6">
            <div className="w-full max-w-[380px] rounded-2xl bg-slate-900 p-5 text-center">
              <p className="mb-4 text-slate-100">Dừng ván đấu ngay bây giờ? Bạn sẽ chuyển tới màn hình tổng kết.</p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmingStop(false)}
                  className="flex-1 rounded-xl border border-slate-700 py-2.5 text-slate-200"
                >
                  Huỷ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingStop(false)
                    onStop?.()
                  }}
                  className="flex-1 rounded-xl bg-red-700 py-2.5 font-medium text-white"
                >
                  Dừng ván
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </header>
  )
}
