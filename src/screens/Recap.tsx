import { useMemo, useState } from 'react'
import type { GameState, RoleDefinition } from '../types'
import { generateQuickSummary } from '../narrative/generate'

interface Props {
  game: GameState
  roles: Record<string, RoleDefinition>
  onPlayAgain: () => void
  onHome: () => void
}

export function Recap({ game, roles, onPlayAgain, onHome }: Props) {
  const summaryLines = useMemo(
    () => generateQuickSummary(game.log, game.players, game.nightNumber, game.dayNumber, game.winnerText),
    [game.log, game.players, game.nightNumber, game.dayNumber, game.winnerText],
  )
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(summaryLines.join('\n'))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard unavailable — silently ignore, text is still selectable on screen
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4">
      <h1 className="text-xl font-semibold text-slate-100">
        {game.stoppedEarly ? 'Ván đấu đã dừng' : 'Kết thúc ván đấu'}
      </h1>

      <div className="rounded-xl bg-slate-800 p-4">
        <h2 className="mb-2 font-medium text-slate-300">Tóm tắt ván đấu</h2>
        {summaryLines.length === 0 ? (
          <p className="text-sm text-slate-400">Chưa có sự kiện nào xảy ra.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {summaryLines.map((line, i) => (
              <li key={i} className="text-sm text-slate-200">
                {line}
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={copy}
        className="rounded-2xl border border-slate-700 py-3 text-slate-200"
      >
        {copied ? 'Đã sao chép!' : 'Sao chép nội dung'}
      </button>

      <details className="rounded-xl bg-slate-800 p-4">
        <summary className="cursor-pointer font-medium text-slate-300">Xem lại vai trò từng người</summary>
        <ul className="mt-3 flex flex-col gap-2">
          {game.players.map((p) => (
            <li key={p.id} className="flex items-center justify-between text-sm text-slate-200">
              <span>{p.name}</span>
              <span className="flex items-center gap-2">
                <span className="text-slate-300">{roles[p.roleId]?.name ?? '—'}</span>
                <span className={p.alive ? 'text-emerald-400' : 'text-slate-500'}>
                  {p.alive ? 'Còn sống' : 'Đã chết'}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </details>

      <div className="mt-2 flex flex-col gap-3">
        <button
          type="button"
          onClick={onPlayAgain}
          className="rounded-2xl bg-indigo-600 py-4 text-lg font-medium text-white"
        >
          Chơi lại (giữ danh sách người chơi)
        </button>
        <button type="button" onClick={onHome} className="rounded-2xl border border-slate-700 py-4 text-slate-200">
          Về trang chủ
        </button>
      </div>
    </div>
  )
}
