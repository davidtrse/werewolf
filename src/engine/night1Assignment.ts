import type { ActionType, RoleDefinition, SelectedRole } from '../types'

/**
 * Night 1 merges "who holds this role" with "what does this role do tonight"
 * into a single wake-up per role — the GM says "wolves, open your eyes and
 * choose a victim" once, and records both pieces of information together,
 * instead of a separate roll call followed by a second role-by-role wake.
 *
 * Every role — even ones with no recurring action (actionType: 'none') — gets
 * placed into ONE combined sequence ordered by nightOrder, so a silent role's
 * nightOrder actually controls when it gets called, same as an active one.
 *
 * The wolf team is the one exception worth tracking carefully: whichever
 * wolf-aligned action happens earliest in the night (usually the pack's own
 * kill, but Sói Trắng if it wakes first) carries the "recognize each other"
 * step for the WHOLE pack, since Sói Trắng needs to already know who its
 * pack-mates are to pick one as a target. Every later wolf action already
 * knows who's who and skips straight to its own decision.
 */
export interface Night1Step {
  key: string
  actionType: ActionType
  /** Roles whose own action this step performs — drives the action UI/labels. */
  contributingRoles: RoleDefinition[]
  /** Roles to assign in this step — may exceed contributingRoles for the merged wolf-pack step. */
  assignRoles: RoleDefinition[]
  needsAssignment: boolean
}

const UNORDERED_FALLBACK = 999

export function buildNight1Steps(
  selectedRoles: SelectedRole[],
  roleLibrary: RoleDefinition[],
): Night1Step[] {
  const roleById = Object.fromEntries(roleLibrary.map((r) => [r.id, r]))
  const selected = selectedRoles
    .filter((sr) => sr.count > 0)
    .map((sr) => roleById[sr.roleId])
    .filter((r): r is RoleDefinition => Boolean(r))

  const wolfTeamRoles = selected.filter((r) => r.team === 'wolf')
  const wolfActionRoles = wolfTeamRoles.filter((r) => r.actionType !== 'none')

  // Roles whose action only kicks in from a later night (e.g. Cô Bé Tí Hí, night 2+)
  // still need to be assigned to a player tonight — just with no action UI yet.
  const isDeferred = (r: RoleDefinition) => (r.activeFromNight ?? 1) > 1

  const activeRoles = selected.filter((r) => r.actionType !== 'none' && !isDeferred(r))
  const groups = new Map<ActionType, RoleDefinition[]>()
  for (const role of activeRoles) {
    if (!groups.has(role.actionType)) groups.set(role.actionType, [])
    groups.get(role.actionType)!.push(role)
  }

  let assignmentActionType: ActionType | null = null
  if (wolfActionRoles.length > 0) {
    const wolfGroups = Array.from(groups.entries()).filter(([, groupRoles]) =>
      groupRoles.every((r) => r.team === 'wolf'),
    )
    wolfGroups.sort((a, b) => {
      const orderA = Math.min(...a[1].map((r) => r.nightOrder ?? UNORDERED_FALLBACK))
      const orderB = Math.min(...b[1].map((r) => r.nightOrder ?? UNORDERED_FALLBACK))
      return orderA - orderB
    })
    assignmentActionType = wolfGroups[0]?.[0] ?? null
  }

  const steps: Array<Night1Step & { order: number }> = []

  for (const [actionType, groupRoles] of groups) {
    const isWolfGroup = groupRoles.every((r) => r.team === 'wolf')
    const carriesWolfAssignment = isWolfGroup && actionType === assignmentActionType
    steps.push({
      key: actionType,
      actionType,
      contributingRoles: groupRoles,
      assignRoles: carriesWolfAssignment ? wolfActionRoles : groupRoles,
      needsAssignment: carriesWolfAssignment || !isWolfGroup,
      order: Math.min(...groupRoles.map((r) => r.nightOrder ?? UNORDERED_FALLBACK)),
    })
  }

  for (const role of selected.filter((r) => r.actionType === 'none' || isDeferred(r))) {
    steps.push({
      key: role.id,
      actionType: 'none',
      contributingRoles: [role],
      assignRoles: [role],
      needsAssignment: true,
      order: role.nightOrder ?? UNORDERED_FALLBACK,
    })
  }

  // Everything — silent roles included — shares one sequence ordered by nightOrder,
  // so a silent role's nightOrder genuinely controls when the GM calls it.
  steps.sort((a, b) => a.order - b.order)

  return steps.map(({ order: _order, ...step }) => step)
}
