import type { Player, RoleDefinition } from '../types'

/**
 * Best-effort suggestion only — the GM always has final say via a manual
 * "declare winner" control, since house-rule variants disagree on edge cases.
 */
export function suggestWinner(
  players: Player[],
  roles: Record<string, RoleDefinition>,
): string | null {
  const lynchedTanner = players.find(
    (p) => !p.alive && p.deathCause === 'lynch' && roles[p.roleId]?.passive?.includes('winsIfLynched'),
  )
  if (lynchedTanner) {
    const roleName = roles[lynchedTanner.roleId].name
    return `${lynchedTanner.name} (${roleName}) đã bị dân làng treo cổ đúng như mong muốn — ${roleName} thắng!`
  }

  const alive = players.filter((p) => p.alive)
  if (alive.length === 0) return 'Không còn ai sống sót — ván đấu hoà.'

  if (alive.length === 1 && roles[alive[0].roleId]?.id === 'white-wolf') {
    return 'Sói Trắng là người duy nhất còn sống sót — Sói Trắng thắng!'
  }

  const aliveWolfTeam = alive.filter((p) => roles[p.roleId]?.team === 'wolf')
  const aliveOthers = alive.filter((p) => roles[p.roleId]?.team !== 'wolf')

  if (aliveWolfTeam.length === 0) return 'Phe Sói đã bị tiêu diệt hoàn toàn — Dân làng thắng!'
  if (aliveWolfTeam.length >= aliveOthers.length)
    return 'Số Sói còn sống đã bằng hoặc vượt số Dân làng — phe Sói thắng!'

  return null
}
