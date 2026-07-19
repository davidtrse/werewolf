import { DEFAULT_ROLES } from './data/roles'
import type { GameState, RoleDefinition } from './types'

const ROLE_LIBRARY_KEY = 'werewolf.roleLibrary.v1'
const GAME_STATE_KEY = 'werewolf.gameState.v1'
const LAST_SETUP_KEY = 'werewolf.lastSetup.v1'

export function loadRoleLibrary(): RoleDefinition[] {
  const raw = localStorage.getItem(ROLE_LIBRARY_KEY)
  if (!raw) return DEFAULT_ROLES
  try {
    const parsed = JSON.parse(raw) as RoleDefinition[]
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_ROLES
    return parsed
  } catch {
    return DEFAULT_ROLES
  }
}

export function saveRoleLibrary(roles: RoleDefinition[]) {
  localStorage.setItem(ROLE_LIBRARY_KEY, JSON.stringify(roles))
}

export function loadGameState(): GameState | null {
  const raw = localStorage.getItem(GAME_STATE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as GameState
  } catch {
    return null
  }
}

export function saveGameState(state: GameState) {
  localStorage.setItem(GAME_STATE_KEY, JSON.stringify(state))
}

export function clearGameState() {
  localStorage.removeItem(GAME_STATE_KEY)
}

export interface LastSetup {
  playerNames: string[]
  selectedRoles: { roleId: string; count: number }[]
}

export function loadLastSetup(): LastSetup | null {
  const raw = localStorage.getItem(LAST_SETUP_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as LastSetup
  } catch {
    return null
  }
}

export function saveLastSetup(setup: LastSetup) {
  localStorage.setItem(LAST_SETUP_KEY, JSON.stringify(setup))
}
