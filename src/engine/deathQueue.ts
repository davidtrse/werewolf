import type { DeathEvent, LogEntry, Player, RoleDefinition } from '../types'

export interface DeathQueueState {
  queue: DeathEvent[]
  resolved: DeathEvent[]
  awaitingHunterId: string | null
}

export function createDeathQueue(initialDeaths: DeathEvent[]): DeathQueueState {
  return { queue: [...initialDeaths], resolved: [], awaitingHunterId: null }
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
 * hunter revenge). Stops and reports `awaitingHunterId` whenever a Hunter
 * dies, since the GM must pick a revenge target before the queue can continue.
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

    if (role?.passive?.includes('hunterRevenge')) {
      return {
        players: workingPlayers,
        state: { queue, resolved, awaitingHunterId: player.id },
        logEntries,
        wolfSealedNextNight,
      }
    }
  }

  return {
    players: workingPlayers,
    state: { queue, resolved, awaitingHunterId: null },
    logEntries,
    wolfSealedNextNight,
  }
}

export function hunterRevengeDeath(hunterId: string, targetId: string): DeathEvent {
  return { playerId: targetId, cause: 'hunterRevenge', sourcePlayerId: hunterId }
}
