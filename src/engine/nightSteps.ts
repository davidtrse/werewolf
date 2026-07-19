import type { ActionType, Player, RoleDefinition } from '../types'

export interface NightStep {
  actionType: ActionType
  roleIds: string[]
  roleNames: string[]
}

export function computeNightSteps(
  players: Player[],
  roles: Record<string, RoleDefinition>,
  nightNumber: number,
  witchPotions: { heal: boolean; poison: boolean },
  wolfSealedNight?: number,
): NightStep[] {
  const contributing = new Map<ActionType, Set<string>>()

  for (const p of players) {
    if (!p.alive) continue
    const role = roles[p.roleId]
    if (!role || role.actionType === 'none') continue
    if (role.actionType === 'cupid' && nightNumber !== 1) continue
    if (role.everyOtherNight && nightNumber % 2 === 0) continue
    if (role.actionType === 'witch' && !witchPotions.heal && !witchPotions.poison) continue
    if (role.actionType === 'wolfKill' && wolfSealedNight === nightNumber) continue
    if (role.activeFromNight !== undefined && nightNumber < role.activeFromNight) continue

    if (!contributing.has(role.actionType)) contributing.set(role.actionType, new Set())
    contributing.get(role.actionType)!.add(role.id)
  }

  const orderOf: Partial<Record<ActionType, number>> = {}
  for (const roleId of new Set(players.map((p) => p.roleId))) {
    const role = roles[roleId]
    if (!role || role.nightOrder === null) continue
    const current = orderOf[role.actionType]
    if (current === undefined || role.nightOrder < current) {
      orderOf[role.actionType] = role.nightOrder
    }
  }

  return Array.from(contributing.entries())
    .map(([actionType, roleIds]) => ({
      actionType,
      roleIds: Array.from(roleIds),
      roleNames: Array.from(roleIds).map((id) => roles[id]?.name ?? id),
    }))
    .sort((a, b) => (orderOf[a.actionType] ?? 999) - (orderOf[b.actionType] ?? 999))
}
