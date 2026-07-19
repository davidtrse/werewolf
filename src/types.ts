export type Team = 'wolf' | 'village' | 'neutral'

// Drives which night-step UI renders. Multiple alive players can share one
// collective step (e.g. all wolf-team roles contribute to a single 'wolfKill' step).
export type ActionType =
  | 'none'
  | 'cupid'
  | 'whiteWolf'
  | 'guard'
  | 'wolfKill'
  | 'witch'
  | 'seer'
  | 'harlot'
  | 'littleGirl'
  | 'hunter'

// Reactive powers resolved by the death-queue or wolf-victim resolution, not by a dedicated night step.
export type PassiveEffect =
  | 'hunterRevenge'
  | 'cursedConvert'
  | 'alphaConvert'
  | 'elderImmunity'
  | 'delayedWolfBite'
  | 'sealsWolvesOnDeath'
  | 'winsIfLynched'

export interface RoleDefinition {
  id: string
  name: string
  team: Team
  description: string
  actionType: ActionType
  /** Lower runs first at night. null = never gets an automatic step. */
  nightOrder: number | null
  oncePerGame?: boolean
  /** e.g. white wolf only wakes every other night. */
  everyOtherNight?: boolean
  /** Step only appears starting this night number (e.g. Cô Bé Tí Hí from night 2). */
  activeFromNight?: number
  passive?: PassiveEffect[]
  isCustom?: boolean
}

export interface Player {
  id: string
  name: string
  /** Empty string = not yet assigned. Filled in role-by-role during Night 1. */
  roleId: string
  alive: boolean
  loverId?: string
  usedPowers: string[]
  deathNight?: number
  deathDay?: number
  deathCause?: DeathCause
  /** Lực Sỹ: night number at which a delayed wolf-bite death should finalize. */
  pendingWolfDeathNight?: number
  /** Thợ săn: standing pre-commitment — who to shoot if they die, reconfirmed every night. */
  hunterRevengeTargetId?: string
}

export type DeathCause =
  | 'wolf'
  | 'poison'
  | 'lynch'
  | 'heartbreak'
  | 'hunterRevenge'
  | 'whiteWolf'
  | 'delayedWolf'
  | 'caught'
  | 'custom'

export interface DeathEvent {
  playerId: string
  cause: DeathCause
  sourcePlayerId?: string
}

export interface LogEntry {
  id: string
  night: number
  day: number
  phase: 'night' | 'day'
  type: string
  playerIds: string[]
  text?: string
}

export interface SelectedRole {
  roleId: string
  count: number
}

export type Screen = 'home' | 'roleLibrary' | 'setup' | 'night' | 'day' | 'recap'

export interface NightActionState {
  cupidLoverIds?: [string, string]
  whiteWolfTargetId?: string
  guardTargetId?: string
  wolfTargetId?: string
  alphaConvert?: boolean
  witchHealUsed?: boolean
  witchPoisonTargetId?: string
  seerTargetId?: string
  harlotTargetId?: string
  littleGirlCaught?: boolean
  hunterRevengeTargetId?: string
}

export interface GameState {
  screen: Screen
  players: Player[]
  selectedRoles: SelectedRole[]
  nightNumber: number
  dayNumber: number
  phase: 'night' | 'day' | 'ended'
  witchPotions: { heal: boolean; poison: boolean }
  guardLastTargetId?: string
  /** Con Bệnh: wolves cannot kill during this night number. */
  wolfSealedNight?: number
  log: LogEntry[]
  winnerText?: string | null
  stoppedEarly?: boolean
}
