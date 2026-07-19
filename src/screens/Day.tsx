import { useMemo, useState } from 'react'
import type { GameState, LogEntry, Player, RoleDefinition } from '../types'
import { PlayerPicker } from '../components/PlayerPicker'
import { ScreenHeader } from '../components/ScreenHeader'
import { createDeathQueue, processDeathQueue, type DeathQueueState } from '../engine/deathQueue'
import { suggestWinner } from '../engine/winCondition'
import { generateDayStory } from '../narrative/generate'

interface CompletionPatch {
  players: Player[]
  newLogEntries: LogEntry[]
}

interface Props {
  game: GameState
  roles: Record<string, RoleDefinition>
  rolesInPlay: RoleDefinition[]
  onStop: (patch?: CompletionPatch) => void
  onDeclareWinner: (patch: CompletionPatch & { winnerText: string }) => void
  onCompleteDay: (patch: CompletionPatch) => void
}

export function Day({ game, roles, rolesInPlay, onStop, onDeclareWinner, onCompleteDay }: Props) {
  const [lynchTargetId, setLynchTargetId] = useState<string | undefined>(undefined)
  const [submitted, setSubmitted] = useState(false)
  const [phase, setPhase] = useState<'voting' | 'result'>('voting')
  const [finalPlayers, setFinalPlayers] = useState<Player[]>([])
  const [finalLogs, setFinalLogs] = useState<LogEntry[]>([])
  const [winnerText, setWinnerText] = useState<string | null>(null)

  const alivePlayers = game.players.filter((p) => p.alive)
  const dayStory = useMemo(
    () => generateDayStory(finalLogs, finalPlayers, game.dayNumber),
    [finalLogs, finalPlayers, game.dayNumber],
  )

  function runQueue(players: Player[], qState: DeathQueueState, logsSoFar: LogEntry[]) {
    const result = processDeathQueue(players, roles, qState, 0, game.dayNumber)
    const newLogs = [...logsSoFar, ...result.logEntries]
    finalize(result.players, newLogs)
  }

  function finalize(players: Player[], logs: LogEntry[]) {
    const allLogs =
      logs.length === 0 && !lynchTargetId
        ? [
            {
              id: `log-no-lynch-${Date.now()}`,
              night: 0,
              day: game.dayNumber,
              phase: 'day' as const,
              type: 'lynch-none',
              playerIds: [],
            },
          ]
        : logs
    setFinalPlayers(players)
    setFinalLogs(allLogs)
    setWinnerText(suggestWinner(players, roles))
    setPhase('result')
  }

  function submitVote() {
    setSubmitted(true)
    const deaths = lynchTargetId ? [{ playerId: lynchTargetId, cause: 'lynch' as const }] : []
    runQueue(
      game.players.map((p) => ({ ...p })),
      createDeathQueue(deaths),
      [],
    )
  }

  if (phase === 'result') {
    return (
      <div className="flex flex-1 flex-col gap-4 px-4 py-4">
        <ScreenHeader
          title={`Kết quả ngày ${game.dayNumber}`}
          rolesInPlay={rolesInPlay}
          onStop={() => onStop({ players: finalPlayers, newLogEntries: finalLogs })}
        />
        <div className="rounded-xl bg-slate-800 p-4">
          <p className="whitespace-pre-line text-base leading-relaxed text-slate-100">{dayStory}</p>
        </div>

        {winnerText && (
          <div className="rounded-xl border border-amber-700 bg-amber-950/40 p-4 text-amber-200">{winnerText}</div>
        )}

        <div className="flex flex-col gap-3">
          {winnerText && (
            <button
              type="button"
              onClick={() => onDeclareWinner({ players: finalPlayers, newLogEntries: finalLogs, winnerText })}
              className="rounded-2xl bg-amber-600 py-4 text-lg font-medium text-white"
            >
              Kết thúc & xem tổng kết
            </button>
          )}
          <button
            type="button"
            onClick={() => onCompleteDay({ players: finalPlayers, newLogEntries: finalLogs })}
            className="rounded-2xl bg-indigo-600 py-4 text-lg font-medium text-white"
          >
            Sang đêm tiếp theo
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4">
      <ScreenHeader title={`Ngày ${game.dayNumber}`} rolesInPlay={rolesInPlay} onStop={onStop} />

      <section className="rounded-xl bg-slate-800 p-4">
        <h2 className="mb-2 font-medium text-slate-200">Người chơi còn sống ({alivePlayers.length})</h2>
        <ul className="flex flex-wrap gap-2">
          {alivePlayers.map((p) => (
            <li key={p.id} className="rounded-full bg-slate-700 px-3 py-1 text-sm text-slate-100">
              {p.name}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl bg-slate-800 p-4">
        <h2 className="mb-2 font-medium text-slate-200">Ai bị dân làng vote treo cổ hôm nay?</h2>
        <PlayerPicker
          players={game.players}
          value={lynchTargetId}
          onChange={setLynchTargetId}
          noneLabel="Không ai bị treo (hoà phiếu)"
          disabled={submitted}
        />
      </section>

      <button
        type="button"
        onClick={submitVote}
        disabled={submitted}
        className="rounded-2xl bg-indigo-600 py-4 text-lg font-medium text-white disabled:opacity-40"
      >
        Xác nhận kết quả ngày
      </button>
    </div>
  )
}
