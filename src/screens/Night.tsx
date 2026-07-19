import { useMemo, useRef, useState } from 'react'
import type { GameState, LogEntry, NightActionState, Player, RoleDefinition } from '../types'
import { PlayerPicker } from '../components/PlayerPicker'
import { ScreenHeader } from '../components/ScreenHeader'
import { computeNightSteps } from '../engine/nightSteps'
import { buildNight1Steps } from '../engine/night1Assignment'
import { applyNightConversions, computeNightDeaths, resolveWolfVictimOutcome } from '../engine/resolveNight'
import { createDeathQueue, hunterRevengeDeath, processDeathQueue, type DeathQueueState } from '../engine/deathQueue'
import { suggestWinner } from '../engine/winCondition'
import { generateNightStory } from '../narrative/generate'

interface RenderStep {
  key: string
  actionType: string
  contributingRoles: RoleDefinition[]
  assignRoles: RoleDefinition[]
  needsAssignment: boolean
}

interface Props {
  game: GameState
  roles: Record<string, RoleDefinition>
  rolesInPlay: RoleDefinition[]
  onStop: (patch?: { players: Player[]; newLogEntries: LogEntry[] }) => void
  onCompleteNight: (patch: {
    players: Player[]
    newLogEntries: LogEntry[]
    witchPotions: { heal: boolean; poison: boolean }
    guardLastTargetId?: string
    wolfSealedNight?: number
    winnerText: string | null
  }) => void
}

export function Night({ game, roles, rolesInPlay, onStop, onCompleteNight }: Props) {
  const wolfSealedTonight = game.wolfSealedNight === game.nightNumber

  // Night 1 merges "who holds this role" with "what does this role do tonight" into
  // one wake-up per role, instead of a separate up-front roll call followed by a
  // second role-by-role wake for actions (see engine/night1Assignment.ts).
  const needsInitialAssignment = game.nightNumber === 1 && game.players.some((p) => p.roleId === '')

  const [assignments, setAssignments] = useState<Record<string, string>>({})
  const [stepDraft, setStepDraft] = useState<Record<string, (string | undefined)[]>>({})

  // Merge in the CURRENT step's in-progress picks too, not just committed assignments,
  // so the action UI below (e.g. the wolf-kill victim picker) reacts live as the GM
  // fills in who's who — no need to confirm assignment before acting on it.
  const effectivePlayers = useMemo(() => {
    const draftAssignments: Record<string, string> = {}
    for (const [roleId, slots] of Object.entries(stepDraft)) {
      for (const playerId of slots) {
        if (playerId) draftAssignments[playerId] = roleId
      }
    }
    return game.players.map((p) => ({ ...p, roleId: draftAssignments[p.id] ?? assignments[p.id] ?? p.roleId }))
  }, [game.players, assignments, stepDraft])

  const steps: RenderStep[] = needsInitialAssignment
    ? buildNight1Steps(game.selectedRoles, Object.values(roles)).map((s) => ({
        key: s.key,
        actionType: s.actionType,
        contributingRoles: s.contributingRoles,
        assignRoles: s.assignRoles,
        needsAssignment: s.needsAssignment,
      }))
    : computeNightSteps(effectivePlayers, roles, game.nightNumber, game.witchPotions, game.wolfSealedNight).map(
        (s) => ({
          key: s.actionType,
          actionType: s.actionType,
          contributingRoles: s.roleIds.map((id) => roles[id]).filter((r): r is RoleDefinition => Boolean(r)),
          assignRoles: [],
          needsAssignment: false,
        }),
      )

  const [stepIndex, setStepIndex] = useState(0)
  const [draft, setDraft] = useState<NightActionState>({})
  const [phase, setPhase] = useState<'stepping' | 'hunterPrompt' | 'result'>('stepping')
  const [workingPlayers, setWorkingPlayers] = useState<Player[]>(game.players)
  const [accLogs, setAccLogs] = useState<LogEntry[]>([])
  const [queueState, setQueueState] = useState<DeathQueueState | null>(null)
  const [hunterTarget, setHunterTarget] = useState<string | undefined>(undefined)
  const [finalLogs, setFinalLogs] = useState<LogEntry[]>([])
  const [finalPlayers, setFinalPlayers] = useState<Player[]>([])
  const [winnerText, setWinnerText] = useState<string | null>(null)
  const [wolfSealNext, setWolfSealNext] = useState<number | null>(null)
  // useRef, not useState: startResolution() -> runQueue() -> finalize() can all
  // run synchronously in the same call stack, and finalize() needs this value
  // before a state update from startResolution would have flushed.
  const conversionInfoRef = useRef<{ playerId: string; alpha: boolean } | null>(null)

  const nightStory = useMemo(
    () => generateNightStory(finalLogs, finalPlayers, game.nightNumber),
    [finalLogs, finalPlayers, game.nightNumber],
  )

  const alivePlayers = effectivePlayers.filter((p) => p.alive)

  function goToStep(index: number) {
    setStepIndex(index)
    setStepDraft({})
  }

  function countFor(roleId: string): number {
    return game.selectedRoles.find((sr) => sr.roleId === roleId)?.count ?? 1
  }

  function takenIds(currentRoleId: string, currentIndex: number): string[] {
    const committed = Object.keys(assignments)
    const draftTaken: string[] = []
    for (const [roleId, slots] of Object.entries(stepDraft)) {
      slots.forEach((id, idx) => {
        if (id && !(roleId === currentRoleId && idx === currentIndex)) draftTaken.push(id)
      })
    }
    return [...committed, ...draftTaken]
  }

  function updateDraftSlot(roleId: string, index: number, playerId: string | undefined) {
    setStepDraft((prev) => {
      const slots = [...(prev[roleId] ?? [])]
      slots[index] = playerId
      return { ...prev, [roleId]: slots }
    })
  }

  function allSlotsFilled(step: RenderStep): boolean {
    return step.assignRoles.every((role) => {
      const slots = stepDraft[role.id] ?? []
      return slots.length === countFor(role.id) && slots.every(Boolean)
    })
  }

  function runQueue(players: Player[], qState: DeathQueueState, logsSoFar: LogEntry[]) {
    const result = processDeathQueue(players, roles, qState, game.nightNumber, 0)
    const newLogs = [...logsSoFar, ...result.logEntries]
    if (result.wolfSealedNextNight) setWolfSealNext(result.wolfSealedNextNight)
    if (result.state.awaitingHunterId) {
      setWorkingPlayers(result.players)
      setQueueState(result.state)
      setAccLogs(newLogs)
      setPhase('hunterPrompt')
    } else {
      finalize(result.players, newLogs)
    }
  }

  function finalize(players: Player[], logs: LogEntry[]) {
    const allLogs = [...logs]
    if (draft.cupidLoverIds) {
      allLogs.unshift({
        id: `log-cupid-${Date.now()}`,
        night: game.nightNumber,
        day: 0,
        phase: 'night',
        type: 'cupid-pair',
        playerIds: [...draft.cupidLoverIds],
      })
    }
    if (wolfSealedTonight) {
      allLogs.unshift({
        id: `log-wolf-sealed-${Date.now()}`,
        night: game.nightNumber,
        day: 0,
        phase: 'night',
        type: 'wolf-sealed',
        playerIds: [],
      })
    }
    if (conversionInfoRef.current) {
      allLogs.unshift({
        id: `log-convert-${Date.now()}`,
        night: game.nightNumber,
        day: 0,
        phase: 'night',
        type: conversionInfoRef.current.alpha ? 'convert-alpha' : 'convert-cursed',
        playerIds: [conversionInfoRef.current.playerId],
      })
    }

    const suggestion = suggestWinner(players, roles)
    setFinalPlayers(players)
    setFinalLogs(allLogs)
    setWinnerText(suggestion)
    setPhase('result')
  }

  function startResolution(overrideAssignments?: Record<string, string>) {
    const effectiveAssignments = overrideAssignments ?? assignments
    let players = game.players.map((p) => ({ ...p, roleId: effectiveAssignments[p.id] ?? p.roleId }))

    if (draft.cupidLoverIds) {
      const [a, b] = draft.cupidLoverIds
      players = players.map((p) => {
        if (p.id === a) return { ...p, loverId: b }
        if (p.id === b) return { ...p, loverId: a }
        return p
      })
    }

    if (draft.alphaConvert) {
      const alpha = players.find(
        (p) => p.alive && roles[p.roleId]?.passive?.includes('alphaConvert') && !p.usedPowers.includes('alphaConvert'),
      )
      if (alpha) alpha.usedPowers = [...alpha.usedPowers, 'alphaConvert']
    }

    const { players: convertedPlayers, victimSurvivesByConversion } = applyNightConversions(players, roles, draft)
    conversionInfoRef.current =
      victimSurvivesByConversion && draft.wolfTargetId
        ? { playerId: draft.wolfTargetId, alpha: Boolean(draft.alphaConvert) }
        : null
    const { players: outcomePlayers, wolfVictimDiesNow } = resolveWolfVictimOutcome(
      convertedPlayers,
      roles,
      draft,
      victimSurvivesByConversion,
      game.nightNumber,
    )
    const deaths = computeNightDeaths(outcomePlayers, roles, draft, wolfVictimDiesNow, game.nightNumber)
    const qState = createDeathQueue(deaths)
    runQueue(outcomePlayers, qState, [])
  }

  function confirmHunterTarget() {
    if (!queueState || !hunterTarget) return
    const death = hunterRevengeDeath(queueState.awaitingHunterId!, hunterTarget)
    const nextQueueState = { ...queueState, queue: [...queueState.queue, death], awaitingHunterId: null }
    setHunterTarget(undefined)
    runQueue(workingPlayers, nextQueueState, accLogs)
  }

  if (phase === 'hunterPrompt' && queueState) {
    const hunter = workingPlayers.find((p) => p.id === queueState.awaitingHunterId)
    return (
      <div className="flex flex-1 flex-col gap-4 px-4 py-4">
        <ScreenHeader title={`Đêm ${game.nightNumber}`} rolesInPlay={rolesInPlay} onStop={onStop} />
        <div className="rounded-xl bg-slate-800 p-4">
          <p className="mb-3 text-slate-100">
            <strong>{hunter?.name}</strong> (Thợ săn) vừa qua đời. Chọn người bị bắn theo trước khi tắt thở:
          </p>
          <PlayerPicker
            players={workingPlayers}
            value={hunterTarget}
            onChange={setHunterTarget}
            excludeIds={hunter ? [hunter.id] : []}
          />
        </div>
        <button
          type="button"
          onClick={confirmHunterTarget}
          disabled={!hunterTarget}
          className="rounded-2xl bg-indigo-600 py-4 text-lg font-medium text-white disabled:opacity-40"
        >
          Xác nhận
        </button>
      </div>
    )
  }

  if (phase === 'result') {
    return (
      <div className="flex flex-1 flex-col gap-4 px-4 py-4">
        <ScreenHeader
          title={`Kết quả đêm ${game.nightNumber}`}
          rolesInPlay={rolesInPlay}
          onStop={() => onStop({ players: finalPlayers, newLogEntries: finalLogs })}
        />
        <div className="rounded-xl bg-slate-800 p-4">
          <p className="whitespace-pre-line text-base leading-relaxed text-slate-100">{nightStory}</p>
        </div>

        {winnerText && (
          <div className="rounded-xl border border-amber-700 bg-amber-950/40 p-4 text-amber-200">{winnerText}</div>
        )}

        <button
          type="button"
          onClick={() =>
            onCompleteNight({
              players: finalPlayers,
              newLogEntries: finalLogs,
              witchPotions: {
                heal: game.witchPotions.heal && !draft.witchHealUsed,
                poison: game.witchPotions.poison && !draft.witchPoisonTargetId,
              },
              guardLastTargetId: draft.guardTargetId,
              wolfSealedNight: wolfSealNext ?? undefined,
              winnerText,
            })
          }
          className="rounded-2xl bg-indigo-600 py-4 text-lg font-medium text-white"
        >
          Sang ban ngày
        </button>
      </div>
    )
  }

  if (steps.length === 0) {
    return (
      <div className="flex flex-1 flex-col gap-4 px-4 py-4">
        <ScreenHeader title={`Đêm ${game.nightNumber}`} rolesInPlay={rolesInPlay} onStop={onStop} />
        {wolfSealedTonight && (
          <div className="rounded-xl border border-slate-600 bg-slate-800/60 p-3 text-sm text-slate-300">
            🔒 Bầy Sói bị phong ấn đêm nay (do Con Bệnh) — không thể giết ai.
          </div>
        )}
        <p className="text-slate-300">Không còn vai nào cần thức dậy đêm nay.</p>
        <button
          type="button"
          onClick={() => startResolution()}
          className="rounded-2xl bg-indigo-600 py-4 text-lg font-medium text-white"
        >
          Xem kết quả đêm
        </button>
      </div>
    )
  }

  const step = steps[stepIndex]
  const isLastStep = stepIndex === steps.length - 1
  const canConfirm = step.needsAssignment ? allSlotsFilled(step) : true

  function confirmStep() {
    let nextAssignments = assignments
    if (step.needsAssignment) {
      nextAssignments = { ...assignments }
      for (const role of step.assignRoles) {
        for (const playerId of stepDraft[role.id] ?? []) {
          if (playerId) nextAssignments[playerId] = role.id
        }
      }
      setAssignments(nextAssignments)
    }

    if (isLastStep) {
      startResolution(nextAssignments)
    } else {
      goToStep(stepIndex + 1)
    }
  }

  // Target pickers below deliberately show the FULL roster (dead players included,
  // undistinguished from the living) rather than filtering to alivePlayers. If the
  // phone gets passed to a role for their own turn, a name quietly missing from the
  // list would out that player as dead before the GM has revealed it. Selecting an
  // already-dead player is a harmless no-op in the death queue.
  const wolfTeamAll = effectivePlayers.filter((p) => roles[p.roleId]?.team === 'wolf')
  const nonWolfAll = effectivePlayers.filter((p) => roles[p.roleId]?.team !== 'wolf')
  const alphaAvailable = alivePlayers.find(
    (p) => roles[p.roleId]?.passive?.includes('alphaConvert') && !p.usedPowers.includes('alphaConvert'),
  )

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4">
      <ScreenHeader
        title={`Đêm ${game.nightNumber}`}
        subtitle={`Bước ${stepIndex + 1}/${steps.length}: ${step.contributingRoles.map((r) => r.name).join(', ')}`}
        rolesInPlay={rolesInPlay}
        onStop={onStop}
      />

      {wolfSealedTonight && (
        <div className="rounded-xl border border-slate-600 bg-slate-800/60 p-3 text-sm text-slate-300">
          🔒 Bầy Sói bị phong ấn đêm nay (do Con Bệnh) — không thể giết ai.
        </div>
      )}

      {step.needsAssignment && (
        <div className="rounded-xl bg-slate-800 p-4">
          <p className="mb-3 text-slate-200">
            {step.assignRoles.some((r) => r.team === 'wolf')
              ? 'Cả phe Sói mở mắt nhận nhau:'
              : `${step.assignRoles.map((r) => r.name).join(', ')} thức dậy lần đầu. Xác nhận ai đang cầm vai này${
                  step.actionType !== 'none' ? ', rồi hành động luôn bên dưới' : ''
                }:`}
          </p>
          {step.assignRoles.map((role) => (
            <div key={role.id} className="mb-4 last:mb-0">
              <p className="mb-1 text-sm text-slate-400">
                {role.name} ({countFor(role.id)} người)
              </p>
              <div className="flex flex-col gap-2">
                {Array.from({ length: countFor(role.id) }).map((_, i) => (
                  <PlayerPicker
                    key={i}
                    players={game.players}
                    value={stepDraft[role.id]?.[i]}
                    onChange={(id) => updateDraftSlot(role.id, i, id)}
                    excludeIds={takenIds(role.id, i)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {step.actionType !== 'none' && (
        <>
          <div className="rounded-xl bg-slate-800 p-4">
            {step.actionType === 'cupid' && (
              <>
                <p className="mb-2 text-slate-200">Chọn 2 người trở thành một cặp đôi:</p>
                <div className="flex flex-col gap-2">
                  <PlayerPicker
                    players={effectivePlayers}
                    value={draft.cupidLoverIds?.[0]}
                    onChange={(id) =>
                      setDraft({ ...draft, cupidLoverIds: [id ?? '', draft.cupidLoverIds?.[1] ?? ''] })
                    }
                    excludeIds={draft.cupidLoverIds?.[1] ? [draft.cupidLoverIds[1]] : []}
                  />
                  <PlayerPicker
                    players={effectivePlayers}
                    value={draft.cupidLoverIds?.[1]}
                    onChange={(id) =>
                      setDraft({ ...draft, cupidLoverIds: [draft.cupidLoverIds?.[0] ?? '', id ?? ''] })
                    }
                    excludeIds={draft.cupidLoverIds?.[0] ? [draft.cupidLoverIds[0]] : []}
                  />
                </div>
              </>
            )}

            {step.actionType === 'whiteWolf' && (
              <>
                <p className="mb-2 text-slate-200">Sói Trắng chọn một Sói khác để giết:</p>
                <PlayerPicker
                  players={wolfTeamAll.filter((p) => !roles[p.roleId]?.everyOtherNight)}
                  value={draft.whiteWolfTargetId}
                  onChange={(id) => setDraft({ ...draft, whiteWolfTargetId: id })}
                />
              </>
            )}

            {step.actionType === 'guard' && (
              <>
                <p className="mb-2 text-slate-200">Bảo vệ chọn một người để che chắn đêm nay:</p>
                <PlayerPicker
                  players={effectivePlayers}
                  value={draft.guardTargetId}
                  onChange={(id) => setDraft({ ...draft, guardTargetId: id })}
                  excludeIds={game.guardLastTargetId ? [game.guardLastTargetId] : []}
                />
                {game.guardLastTargetId && (
                  <p className="mt-1 text-xs text-slate-500">Không thể chọn lại người vừa được bảo vệ đêm trước.</p>
                )}
              </>
            )}

            {step.actionType === 'wolfKill' && (
              <>
                <p className="mb-2 text-slate-200">Bầy Sói chọn nạn nhân đêm nay:</p>
                <PlayerPicker
                  players={nonWolfAll}
                  value={draft.wolfTargetId}
                  onChange={(id) => setDraft({ ...draft, wolfTargetId: id })}
                />
                {alphaAvailable && (
                  <label className="mt-3 flex items-center gap-2 text-sm text-slate-300">
                    <input
                      type="checkbox"
                      checked={Boolean(draft.alphaConvert)}
                      onChange={(e) => setDraft({ ...draft, alphaConvert: e.target.checked })}
                    />
                    Sói Chúa biến nạn nhân thành Sói thay vì giết (dùng 1 lần trong ván)
                  </label>
                )}
              </>
            )}

            {step.actionType === 'witch' && (
              <>
                <p className="mb-2 text-slate-200">
                  Sói vừa chọn: <strong>{effectivePlayers.find((p) => p.id === draft.wolfTargetId)?.name ?? '—'}</strong>
                </p>
                {game.witchPotions.heal && draft.wolfTargetId && (
                  <label className="mb-3 flex items-center gap-2 text-sm text-slate-300">
                    <input
                      type="checkbox"
                      checked={Boolean(draft.witchHealUsed)}
                      onChange={(e) => setDraft({ ...draft, witchHealUsed: e.target.checked })}
                    />
                    Dùng bình cứu để giải cứu nạn nhân
                  </label>
                )}
                {game.witchPotions.poison && (
                  <>
                    <p className="mb-1 text-sm text-slate-300">Dùng bình độc lên (tuỳ chọn):</p>
                    <PlayerPicker
                      players={effectivePlayers}
                      value={draft.witchPoisonTargetId}
                      onChange={(id) => setDraft({ ...draft, witchPoisonTargetId: id })}
                      noneLabel="Không dùng độc"
                    />
                  </>
                )}
              </>
            )}

            {step.actionType === 'seer' && (
              <>
                <p className="mb-2 text-slate-200">Tiên tri soi một người:</p>
                <PlayerPicker
                  players={effectivePlayers}
                  value={draft.seerTargetId}
                  onChange={(id) => setDraft({ ...draft, seerTargetId: id })}
                />
                {draft.seerTargetId && (
                  <p className="mt-2 text-sm text-amber-300">
                    → {effectivePlayers.find((p) => p.id === draft.seerTargetId)?.name} là{' '}
                    {roles[effectivePlayers.find((p) => p.id === draft.seerTargetId)!.roleId]?.team === 'wolf'
                      ? 'SÓI'
                      : 'KHÔNG phải Sói'}{' '}
                  </p>
                )}
              </>
            )}

            {step.actionType === 'harlot' && (
              <>
                <p className="mb-2 text-slate-200">Gái điếm bí mật đi thăm một người:</p>
                <PlayerPicker
                  players={effectivePlayers}
                  value={draft.harlotTargetId}
                  onChange={(id) => setDraft({ ...draft, harlotTargetId: id })}
                />
              </>
            )}

            {step.actionType === 'littleGirl' && (
              <>
                <p className="mb-3 text-slate-200">
                  Cô Bé Tí Hí đang hé mắt nhìn trộm bầy Sói. Sói có phát hiện ra không?
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, littleGirlCaught: false })}
                    className={`flex-1 rounded-xl border py-3 ${
                      draft.littleGirlCaught === false
                        ? 'border-indigo-500 bg-indigo-600 text-white'
                        : 'border-slate-600 text-slate-200'
                    }`}
                  >
                    Không bị phát hiện
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, littleGirlCaught: true })}
                    className={`flex-1 rounded-xl border py-3 ${
                      draft.littleGirlCaught === true
                        ? 'border-red-500 bg-red-700 text-white'
                        : 'border-slate-600 text-slate-200'
                    }`}
                  >
                    Bị Sói phát hiện!
                  </button>
                </div>
              </>
            )}
          </div>

        </>
      )}

      <button
        type="button"
        onClick={confirmStep}
        disabled={!canConfirm}
        className="rounded-2xl bg-indigo-600 py-4 text-lg font-medium text-white disabled:opacity-40"
      >
        {isLastStep ? 'Xong đêm nay — Xem kết quả' : step.actionType === 'none' ? 'Xác nhận vai trò' : 'Tiếp theo'}
      </button>
    </div>
  )
}
