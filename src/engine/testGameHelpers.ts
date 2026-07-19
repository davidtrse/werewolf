import type { NightActionState, Player, RoleDefinition } from '../types'
import { DEFAULT_ROLES } from '../data/roles'
import { applyNightConversions, computeNightDeaths, resolveWolfVictimOutcome } from './resolveNight'
import { createDeathQueue, processDeathQueue } from './deathQueue'

/** Full DEFAULT_ROLES library keyed by id, as screens key it for the engine. */
export const roles: Record<string, RoleDefinition> = Object.fromEntries(DEFAULT_ROLES.map((r) => [r.id, r]))

export function makePlayer(id: string, name: string, roleId: string): Player {
  return { id, name, roleId, alive: true, usedPowers: [] }
}

/** Mirrors Night.tsx's startResolution()+runQueue(), minus UI-only concerns (cupid, alpha convert). */
export function resolveNightForTest(players: Player[], nightNumber: number, actions: NightActionState) {
  const withRevengeTarget = players.map((p) => {
    if (p.alive && roles[p.roleId]?.passive?.includes('hunterRevenge')) {
      return { ...p, hunterRevengeTargetId: actions.hunterRevengeTargetId }
    }
    return p
  })

  const { players: converted, victimSurvivesByConversion } = applyNightConversions(withRevengeTarget, roles, actions)
  const { players: outcomePlayers, wolfVictimDiesNow } = resolveWolfVictimOutcome(
    converted,
    roles,
    actions,
    victimSurvivesByConversion,
    nightNumber,
  )
  const { deaths, players: playersAfterDeaths } = computeNightDeaths(
    outcomePlayers,
    roles,
    actions,
    wolfVictimDiesNow,
    nightNumber,
  )
  const queueResult = processDeathQueue(playersAfterDeaths, roles, createDeathQueue(deaths), nightNumber, 0)

  return {
    players: queueResult.players,
    logEntries: queueResult.logEntries,
    wolfSealedNextNight: queueResult.wolfSealedNextNight,
  }
}

/** Mirrors Day.tsx's submitVote()+runQueue(): a day-phase lynch, or nobody if lynchTargetId is undefined. */
export function resolveDayForTest(players: Player[], dayNumber: number, lynchTargetId: string | undefined) {
  const deaths = lynchTargetId ? [{ playerId: lynchTargetId, cause: 'lynch' as const }] : []
  const queueResult = processDeathQueue(
    players.map((p) => ({ ...p })),
    roles,
    createDeathQueue(deaths),
    0,
    dayNumber,
  )
  return { players: queueResult.players, logEntries: queueResult.logEntries }
}

export function byId(players: Player[], id: string): Player {
  const player = players.find((p) => p.id === id)
  if (!player) throw new Error(`no such player: ${id}`)
  return player
}
