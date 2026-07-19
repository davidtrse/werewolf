import { useState } from 'react'
import type { ActionType, RoleDefinition, Team } from '../types'

const TEAM_LABEL: Record<Team, string> = {
  wolf: 'Sói',
  village: 'Dân làng',
  neutral: 'Trung lập',
}

const ACTION_LABEL: Record<ActionType, string> = {
  none: 'Không có (hoặc tự ghi chú)',
  cupid: 'Cupid (chỉ đêm 1, chọn 2 người)',
  whiteWolf: 'Sói Trắng (cách đêm, giết 1 Sói)',
  guard: 'Bảo vệ (chọn 1 người để che chắn)',
  wolfKill: 'Sói (chọn 1 nạn nhân chung)',
  witch: 'Phù thủy (cứu / độc)',
  seer: 'Tiên tri (soi 1 người)',
  harlot: 'Gái điếm (thăm 1 người)',
  littleGirl: 'Cô Bé Tí Hí (từ đêm 2, có thể bị Sói phát hiện)',
  hunter: 'Thợ săn (mỗi đêm chọn trước người bắn theo nếu chết)',
}

function blankRole(): RoleDefinition {
  return {
    id: `custom-${Date.now()}`,
    name: '',
    team: 'village',
    description: '',
    actionType: 'none',
    nightOrder: null,
    isCustom: true,
  }
}

interface Props {
  roles: RoleDefinition[]
  onChange: (roles: RoleDefinition[]) => void
  onBack: () => void
}

export function RoleLibrary({ roles, onChange, onBack }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<RoleDefinition | null>(null)

  function startEdit(role: RoleDefinition) {
    setEditingId(role.id)
    setDraft({ ...role })
  }

  function startAdd() {
    const role = blankRole()
    setEditingId(role.id)
    setDraft(role)
  }

  function save() {
    if (!draft || !draft.name.trim()) return
    const exists = roles.some((r) => r.id === draft.id)
    const next = exists
      ? roles.map((r) => (r.id === draft.id ? draft : r))
      : [...roles, draft]
    onChange(next)
    setEditingId(null)
    setDraft(null)
  }

  function remove(id: string) {
    onChange(roles.filter((r) => r.id !== id))
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-100">Quản lý vai trò</h1>
        <button type="button" onClick={onBack} className="text-slate-400">
          ← Về trang chủ
        </button>
      </div>

      <button
        type="button"
        onClick={startAdd}
        className="rounded-xl border border-dashed border-slate-600 py-3 text-slate-300"
      >
        + Thêm vai trò mới
      </button>

      <ul className="flex flex-col gap-3">
        {roles.map((role) => (
          <li key={role.id} className="rounded-xl bg-slate-800 p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-medium text-slate-100">
                  {role.name} <span className="text-xs text-slate-400">({TEAM_LABEL[role.team]})</span>
                </div>
                <p className="mt-1 text-sm text-slate-300">{role.description}</p>
              </div>
              <div className="flex shrink-0 flex-col gap-1">
                <button type="button" onClick={() => startEdit(role)} className="text-sm text-indigo-400">
                  Sửa
                </button>
                <button type="button" onClick={() => remove(role.id)} className="text-sm text-red-400">
                  Xoá
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {draft && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60">
          <div className="max-h-[85vh] w-full max-w-[480px] overflow-y-auto rounded-t-2xl bg-slate-900 p-4 pb-8">
            <h2 className="mb-3 text-lg font-semibold text-slate-100">
              {editingId && roles.some((r) => r.id === editingId) ? 'Sửa vai trò' : 'Vai trò mới'}
            </h2>

            <label className="mb-1 block text-sm text-slate-400">Tên vai trò</label>
            <input
              className="mb-3 w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-slate-100"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />

            <label className="mb-1 block text-sm text-slate-400">Mô tả / khả năng</label>
            <textarea
              className="mb-3 w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-slate-100"
              rows={3}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />

            <label className="mb-1 block text-sm text-slate-400">Phe</label>
            <select
              className="mb-3 w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-slate-100"
              value={draft.team}
              onChange={(e) => setDraft({ ...draft, team: e.target.value as Team })}
            >
              {Object.entries(TEAM_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <label className="mb-1 block text-sm text-slate-400">Hành động ban đêm</label>
            <select
              className="mb-4 w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-slate-100"
              value={draft.actionType}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  actionType: e.target.value as ActionType,
                  nightOrder: e.target.value === 'none' ? null : (draft.nightOrder ?? 45),
                })
              }
            >
              {Object.entries(ACTION_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingId(null)
                  setDraft(null)
                }}
                className="flex-1 rounded-xl border border-slate-700 py-2.5 text-slate-200"
              >
                Huỷ
              </button>
              <button
                type="button"
                onClick={save}
                disabled={!draft.name.trim()}
                className="flex-1 rounded-xl bg-indigo-600 py-2.5 font-medium text-white disabled:opacity-40"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
