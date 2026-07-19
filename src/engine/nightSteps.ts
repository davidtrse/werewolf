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

  // Recurring roles keep getting "called" every night even after their holder
  // has died — the GM still announces the role and waits, purely so the
  // absence of a call doesn't out that player as dead to the rest of the
  // table. Roles with actionType 'none' (villager, and every once-per-game
  // passive-only role: cursed, hunter, strongman, sick-patient,
  // village-chief, elder) never had a nightly call to begin with, and Cupid
  // is excluded below by the night-1-only check — so no separate "once only"
  // exclusion list is needed here.
  for (const p of players) {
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
