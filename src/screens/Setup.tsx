import { useState } from 'react'
import type { RoleDefinition, SelectedRole } from '../types'

const TEAM_LABEL: Record<string, string> = {
  wolf: 'Phe Sói',
  village: 'Phe Dân làng',
  neutral: 'Trung lập',
}

interface Props {
  roleLibrary: RoleDefinition[]
  initialPlayerNames?: string[]
  initialSelectedRoles?: SelectedRole[]
  onBack: () => void
  onContinue: (playerNames: string[], selectedRoles: SelectedRole[]) => void
}

export function Setup({ roleLibrary, initialPlayerNames, initialSelectedRoles, onBack, onContinue }: Props) {
  const [playerNames, setPlayerNames] = useState<string[]>(
    initialPlayerNames && initialPlayerNames.length > 0 ? initialPlayerNames : ['', '', ''],
  )
  const [counts, setCounts] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {}
    for (const sr of initialSelectedRoles ?? []) initial[sr.roleId] = sr.count
    return initial
  })

  const validPlayerNames = playerNames.map((n) => n.trim()).filter(Boolean)
  const totalRoles = Object.values(counts).reduce((sum, c) => sum + c, 0)
  const canContinue = validPlayerNames.length >= 3 && totalRoles === validPlayerNames.length

  function updateName(index: number, value: string) {
    const next = [...playerNames]
    next[index] = value
    setPlayerNames(next)
  }

  function addPlayer() {
    setPlayerNames([...playerNames, ''])
  }

  function removePlayer(index: number) {
    setPlayerNames(playerNames.filter((_, i) => i !== index))
  }

  function setCount(roleId: string, count: number) {
    setCounts({ ...counts, [roleId]: Math.max(0, count) })
  }

  function submit() {
    const selectedRoles: SelectedRole[] = Object.entries(counts)
      .filter(([, count]) => count > 0)
      .map(([roleId, count]) => ({ roleId, count }))
    onContinue(validPlayerNames, selectedRoles)
  }

  return (
    <div className="flex flex-1 flex-col gap-6 px-4 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-100">Thiết lập ván mới</h1>
        <button type="button" onClick={onBack} className="text-slate-400">
          ← Huỷ
        </button>
      </div>

      <section>
        <h2 className="mb-2 font-medium text-slate-200">Người chơi ({validPlayerNames.length})</h2>
        <div className="flex flex-col gap-2">
          {playerNames.map((name, i) => (
            <div key={i} className="flex gap-2">
              <input
                className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-slate-100"
                placeholder={`Người chơi ${i + 1}`}
                value={name}
                onChange={(e) => updateName(i, e.target.value)}
              />
              <button
                type="button"
                onClick={() => removePlayer(i)}
                className="rounded-xl border border-slate-700 px-3 text-red-400"
              >
                Xoá
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={addPlayer} className="mt-2 text-sm text-indigo-400">
          + Thêm người chơi
        </button>
      </section>

      <section>
        <h2 className="mb-2 font-medium text-slate-200">
          Chọn vai trò cho ván này — đã chọn {totalRoles}/{validPlayerNames.length}
        </h2>
        <div className="flex flex-col gap-2">
          {roleLibrary.map((role) => (
            <div key={role.id} className="flex items-center justify-between rounded-xl bg-slate-800 px-3 py-2.5">
              <div>
                <div className="text-slate-100">{role.name}</div>
                <div className="text-xs text-slate-400">{TEAM_LABEL[role.team]}</div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCount(role.id, (counts[role.id] ?? 0) - 1)}
                  className="h-8 w-8 rounded-full border border-slate-600 text-slate-200"
                >
                  −
                </button>
                <span className="w-4 text-center text-slate-100">{counts[role.id] ?? 0}</span>
                <button
                  type="button"
                  onClick={() => setCount(role.id, (counts[role.id] ?? 0) + 1)}
                  className="h-8 w-8 rounded-full border border-slate-600 text-slate-200"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={submit}
        disabled={!canContinue}
        className="rounded-2xl bg-indigo-600 py-4 text-lg font-medium text-white shadow-lg disabled:opacity-40"
      >
        Bắt đầu Đêm 1
      </button>
      {!canContinue && (
        <p className="text-center text-sm text-slate-500">
          Cần tối thiểu 3 người chơi, và tổng số vai đã chọn phải khớp với số người chơi.
        </p>
      )}
    </div>
  )
}
