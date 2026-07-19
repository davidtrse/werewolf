import type { DeathEvent, NightActionState, Player, RoleDefinition } from '../types'

/**
 * Applies role-conversion effects (Alpha Wolf biting a villager into a wolf,
 * Cursed turning into a wolf when bitten) BEFORE death resolution, since a
 * converted player survives the night entirely.
 */
export function applyNightConversions(
  players: Player[],
  roles: Record<string, RoleDefinition>,
  actions: NightActionState,
): { players: Player[]; victimSurvivesByConversion: boolean } {
  const workingPlayers = players.map((p) => ({ ...p }))
  let victimSurvivesByConversion = false

  const wolfRole = Object.values(roles).find(
    (r) => r.team === 'wolf' && r.actionType === 'wolfKill',
  )

  if (actions.wolfTargetId) {
    const victim = workingPlayers.find((p) => p.id === actions.wolfTargetId)
    const victimRole = victim ? roles[victim.roleId] : undefined

    if (victim && actions.alphaConvert) {
      victim.roleId = wolfRole?.id ?? victim.roleId
      victimSurvivesByConversion = true
    } else if (victim && victimRole?.passive?.includes('cursedConvert')) {
      victim.roleId = wolfRole?.id ?? victim.roleId
      victimSurvivesByConversion = true
    }
  }

  return { players: workingPlayers, victimSurvivesByConversion }
}

/**
 * Decides whether the wolves' chosen victim actually dies tonight, applying
 * protections in priority order: guard > witch heal > Già Làng's one-time
 * immunity > Lực Sỹ's delayed death (dies when the FOLLOWING night resolves).
 */
export function resolveWolfVictimOutcome(
  players: Player[],
  roles: Record<string, RoleDefinition>,
  actions: NightActionState,
  victimSurvivesByConversion: boolean,
  nightNumber: number,
): { players: Player[]; wolfVictimDiesNow: boolean } {
  const workingPlayers = players.map((p) => ({ ...p }))
  const wolfVictimId = actions.wolfTargetId

  if (!wolfVictimId || victimSurvivesByConversion) {
    return { players: workingPlayers, wolfVictimDiesNow: false }
  }
  if (actions.guardTargetId && actions.guardTargetId === wolfVictimId) {
    return { players: workingPlayers, wolfVictimDiesNow: false }
  }
  if (actions.witchHealUsed) {
    return { players: workingPlayers, wolfVictimDiesNow: false }
  }

  const victim = workingPlayers.find((p) => p.id === wolfVictimId)
  const victimRole = victim ? roles[victim.roleId] : undefined

  if (
    victim &&
    victimRole?.passive?.includes('elderImmunity') &&
    !victim.usedPowers.includes('elderImmunity')
  ) {
    victim.usedPowers = [...victim.usedPowers, 'elderImmunity']
    return { players: workingPlayers, wolfVictimDiesNow: false }
  }

  if (
    victim &&
    victimRole?.passive?.includes('delayedWolfBite') &&
    victim.pendingWolfDeathNight === undefined
  ) {
    victim.pendingWolfDeathNight = nightNumber + 1
    return { players: workingPlayers, wolfVictimDiesNow: false }
  }

  return { players: workingPlayers, wolfVictimDiesNow: true }
}

/**
 * Già Làng's one-time immunity guards the wolf pack's own bite upstream, in
 * resolveWolfVictimOutcome, before a death ever reaches this function — but a
 * kill that lands here directly (Witch's poison, Sói Trắng, Cô Bé Tí Hí being
 * caught, a Lực Sỹ's delayed bite finalizing) bypassed it entirely. The
 * immunity is meant to shield against any single night-kill, not just teeth,
 * so it's applied uniformly here too, still consumed only once.
 */
function applyElderImmunity(
  deaths: DeathEvent[],
  players: Player[],
  roles: Record<string, RoleDefinition>,
): { deaths: DeathEvent[]; players: Player[] } {
  const workingPlayers = players.map((p) => ({ ...p }))
  const survivingDeaths = deaths.filter((death) => {
    const victim = workingPlayers.find((p) => p.id === death.playerId)
    const victimRole = victim ? roles[victim.roleId] : undefined
    if (
      victim &&
      victimRole?.passive?.includes('elderImmunity') &&
      !victim.usedPowers.includes('elderImmunity')
    ) {
      victim.usedPowers = [...victim.usedPowers, 'elderImmunity']
      return false
    }
    return true
  })
  return { deaths: survivingDeaths, players: workingPlayers }
}

export function computeNightDeaths(
  players: Player[],
  roles: Record<string, RoleDefinition>,
  actions: NightActionState,
  wolfVictimDiesNow: boolean,
  nightNumber: number,
): { deaths: DeathEvent[]; players: Player[] } {
  const deaths: DeathEvent[] = []
  const wolfVictimId = actions.wolfTargetId

  if (wolfVictimId && wolfVictimDiesNow) {
    deaths.push({ playerId: wolfVictimId, cause: 'wolf' })
  }

  if (actions.witchPoisonTargetId) {
    deaths.push({ playerId: actions.witchPoisonTargetId, cause: 'poison' })
  }

  if (actions.whiteWolfTargetId) {
    deaths.push({ playerId: actions.whiteWolfTargetId, cause: 'whiteWolf' })
  }

  if (
    actions.harlotTargetId &&
    wolfVictimId &&
    actions.harlotTargetId === wolfVictimId &&
    wolfVictimDiesNow
  ) {
    const harlot = players.find(
      (p) => roles[p.roleId]?.actionType === 'harlot' && p.alive && p.id !== wolfVictimId,
    )
    if (harlot) {
      deaths.push({ playerId: harlot.id, cause: 'wolf' })
    }
  }

  if (actions.littleGirlCaught) {
    const littleGirl = players.find((p) => roles[p.roleId]?.actionType === 'littleGirl' && p.alive)
    if (littleGirl) {
      deaths.push({ playerId: littleGirl.id, cause: 'caught' })
    }
  }

  for (const p of players) {
    if (p.alive && p.pendingWolfDeathNight === nightNumber) {
      deaths.push({ playerId: p.id, cause: 'delayedWolf' })
    }
  }

  return applyElderImmunity(deaths, players, roles)
}
