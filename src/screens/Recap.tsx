import { useMemo, useState } from 'react'
import type { GameState } from '../types'
import { generateStory } from '../narrative/generate'

interface Props {
  game: GameState
  onPlayAgain: () => void
  onHome: () => void
}

export function Recap({ game, onPlayAgain, onHome }: Props) {
  const story = useMemo(
    () => generateStory(game.log, game.players, game.winnerText),
    [game.log, game.players, game.winnerText],
  )
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(story)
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
        <h2 className="mb-2 font-medium text-slate-300">📖 Kể chuyện</h2>
        <p className="whitespace-pre-line text-base leading-relaxed text-slate-100">{story}</p>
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
            <li key={p.id} className="flex justify-between text-sm text-slate-200">
              <span>{p.name}</span>
              <span className="text-slate-400">{p.alive ? 'Còn sống' : 'Đã chết'}</span>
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
