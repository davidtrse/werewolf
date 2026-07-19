import { useState } from 'react'
import { createPortal } from 'react-dom'
import type { RoleDefinition } from '../types'

const TEAM_LABEL: Record<string, string> = {
  wolf: 'Phe Sói',
  village: 'Phe Dân làng',
  neutral: 'Trung lập',
}

export function RoleInfoModal({ roles }: { roles: RoleDefinition[] }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full border border-slate-600 px-3 py-1.5 text-sm text-slate-200"
        aria-label="Xem vai trò"
      >
        Xem vai trò
      </button>
      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60"
            onClick={() => setOpen(false)}
          >
            <div
              className="max-h-[80vh] w-full max-w-[480px] overflow-y-auto rounded-t-2xl bg-slate-900 p-4 pb-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-100">Các vai trò trong ván</h2>
                <button type="button" onClick={() => setOpen(false)} className="rounded-full px-3 py-1 text-slate-400">
                  Đóng
                </button>
              </div>
              <ul className="flex flex-col gap-3">
                {roles.map((role) => (
                  <li key={role.id} className="rounded-xl bg-slate-800 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-100">{role.name}</span>
                      <span className="text-xs text-slate-400">{TEAM_LABEL[role.team]}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-300">{role.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
