import type { DeathEvent, LogEntry, Player, RoleDefinition } from '../types'

export interface DeathQueueState {
  queue: DeathEvent[]
  resolved: DeathEvent[]
}

export function createDeathQueue(initialDeaths: DeathEvent[]): DeathQueueState {
  return { queue: [...initialDeaths], resolved: [] }
}

function makeLogEntry(
  night: number,
  day: number,
  death: DeathEvent,
  id: string,
): LogEntry {
  return {
    id,
    night,
    day,
    phase: day > 0 ? 'day' : 'night',
    type: `death-${death.cause}`,
    playerIds: death.sourcePlayerId
      ? [death.playerId, death.sourcePlayerId]
      : [death.playerId],
  }
}

let logCounter = 0
function nextLogId() {
  logCounter += 1
  return `log-${logCounter}`
}

/**
 * Applies queued deaths one at a time, cascading chained effects (lovers,
 * hunter revenge). The Hunter's revenge target is a standing pre-commitment
 * (reconfirmed every night via the Hunter's own night step, see Night.tsx) —
 * so when a Hunter dies, the chained kill fires immediately using whatever
 * target they last locked in, with no GM prompt needed mid-queue. Revenge
 * only fires on a NIGHT death — a Hunter lynched during the day takes no one
 * with them.
 */
export function processDeathQueue(
  players: Player[],
  roles: Record<string, RoleDefinition>,
  state: DeathQueueState,
  night: number,
  day: number,
): { players: Player[]; state: DeathQueueState; logEntries: LogEntry[]; wolfSealedNextNight: number | null } {
  const workingPlayers = players.map((p) => ({ ...p }))
  const logEntries: LogEntry[] = []
  const queue = [...state.queue]
  const resolved = [...state.resolved]
  let wolfSealedNextNight: number | null = null

  while (queue.length > 0) {
    const death = queue.shift()!
    const player = workingPlayers.find((p) => p.id === death.playerId)
    if (!player || !player.alive) continue

    player.alive = false
    player.deathCause = death.cause
    if (night > 0) player.deathNight = night
    if (day > 0) player.deathDay = day
    resolved.push(death)
    logEntries.push(makeLogEntry(night, day, death, nextLogId()))

    if (player.loverId) {
      const lover = workingPlayers.find((p) => p.id === player.loverId)
      if (lover && lover.alive) {
        queue.push({
          playerId: lover.id,
          cause: 'heartbreak',
          sourcePlayerId: player.id,
        })
      }
    }

    const role = roles[player.roleId]

    if (night > 0 && death.cause === 'wolf' && role?.passive?.includes('sealsWolvesOnDeath')) {
      wolfSealedNextNight = night + 1
    }

    if (night > 0 && role?.passive?.includes('hunterRevenge') && player.hunterRevengeTargetId) {
      const target = workingPlayers.find((p) => p.id === player.hunterRevengeTargetId)
      if (target && target.alive) {
        queue.push({
          playerId: target.id,
          cause: 'hunterRevenge',
          sourcePlayerId: player.id,
        })
      }
    }
  }

  return {
    players: workingPlayers,
    state: { queue, resolved },
    logEntries,
    wolfSealedNextNight,
  }
}
