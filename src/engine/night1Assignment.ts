import type { ActionType, RoleDefinition, SelectedRole } from '../types'

/**
 * Night 1 merges "who holds this role" with "what does this role do tonight"
 * into a single wake-up per role, instead of a separate pre-game roll call
 * followed by a second role-by-role wake for actions.
 *
 * The one exception is the wolf team: all wolf-aligned roles (Sói, Sói Chúa,
 * Sói Trắng) reveal themselves to each other in one combined moment first —
 * exactly like real play — so that later wolf-only steps (e.g. Sói Trắng
 * choosing a pack-mate to kill) already know who the other wolves are.
 */
export interface Night1Step {
  key: string
  actionType: ActionType
  contributingRoles: RoleDefinition[]
  needsAssignment: boolean
}

export function buildNight1Steps(
  selectedRoles: SelectedRole[],
  roleLibrary: RoleDefinition[],
): Night1Step[] {
  const roleById = Object.fromEntries(roleLibrary.map((r) => [r.id, r]))
  const selected = selectedRoles
    .filter((sr) => sr.count > 0)
    .map((sr) => roleById[sr.roleId])
    .filter((r): r is RoleDefinition => Boolean(r))

  const steps: Night1Step[] = []

  const wolfTeamRoles = selected.filter((r) => r.team === 'wolf')
  if (wolfTeamRoles.length > 0) {
    steps.push({
      key: 'wolf-team-reveal',
      actionType: 'none',
      contributingRoles: wolfTeamRoles,
      needsAssignment: true,
    })
  }

  const silentNonWolfRoles = selected.filter((r) => r.team !== 'wolf' && r.actionType === 'none')
  for (const role of silentNonWolfRoles) {
    steps.push({ key: role.id, actionType: 'none', contributingRoles: [role], needsAssignment: true })
  }

  const activeRoles = selected.filter((r) => r.actionType !== 'none')
  const groups = new Map<ActionType, RoleDefinition[]>()
  for (const role of activeRoles) {
    if (!groups.has(role.actionType)) groups.set(role.actionType, [])
    groups.get(role.actionType)!.push(role)
  }

  const activeSteps = Array.from(groups.entries()).map(([actionType, roles]) => ({
    key: actionType,
    actionType,
    contributingRoles: roles,
    // Wolf-team action types were already assigned in the wolf reveal above.
    needsAssignment: !roles.every((r) => r.team === 'wolf'),
  }))
  activeSteps.sort((a, b) => {
    const orderA = Math.min(...a.contributingRoles.map((r) => r.nightOrder ?? 999))
    const orderB = Math.min(...b.contributingRoles.map((r) => r.nightOrder ?? 999))
    return orderA - orderB
  })

  steps.push(...activeSteps)
  return steps
}
