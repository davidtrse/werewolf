import { useState } from 'react'
import type { GameState, Player, RoleDefinition, Screen, SelectedRole } from './types'
import { loadGameState, loadLastSetup, loadRoleLibrary, saveGameState, saveLastSetup, saveRoleLibrary, clearGameState } from './storage'
import { Home } from './screens/Home'
import { RoleLibrary } from './screens/RoleLibrary'
import { Setup } from './screens/Setup'
import { Night } from './screens/Night'
import { Day } from './screens/Day'
import { Recap } from './screens/Recap'

interface SetupDraft {
  playerNames: string[]
  selectedRoles: SelectedRole[]
}

function App() {
  const [roleLibrary, setRoleLibraryState] = useState<RoleDefinition[]>(() => loadRoleLibrary())
  const [game, setGameState] = useState<GameState | null>(() => loadGameState())
  const [lastSetup, setLastSetup] = useState(() => loadLastSetup())
  const [screen, setScreen] = useState<Screen>('home')
  const [setupDraft, setSetupDraft] = useState<SetupDraft | null>(null)

  const rolesById = Object.fromEntries(roleLibrary.map((r) => [r.id, r]))

  function updateRoleLibrary(roles: RoleDefinition[]) {
    setRoleLibraryState(roles)
    saveRoleLibrary(roles)
  }

  function updateGame(next: GameState) {
    setGameState(next)
    saveGameState(next)
    setScreen(next.screen)
  }

  function goHome() {
    setScreen('home')
  }

  function handleSetupContinue(playerNames: string[], selectedRoles: SelectedRole[]) {
    saveLastSetup({ playerNames, selectedRoles })
    setLastSetup({ playerNames, selectedRoles })

    const players: Player[] = playerNames.map((name) => ({
      id: crypto.randomUUID(),
      name,
      roleId: '',
      alive: true,
      usedPowers: [],
    }))
    const newGame: GameState = {
      screen: 'night',
      players,
      selectedRoles,
      nightNumber: 1,
      dayNumber: 0,
      phase: 'night',
      witchPotions: { heal: true, poison: true },
      log: [],
      winnerText: null,
      stoppedEarly: false,
    }
    updateGame(newGame)
  }

  function handleCompleteNight(patch: {
    players: Player[]
    newLogEntries: GameState['log']
    witchPotions: { heal: boolean; poison: boolean }
    guardLastTargetId?: string
    wolfSealedNight?: number
    winnerText: string | null
  }) {
    if (!game) return
    updateGame({
      ...game,
      players: patch.players,
      log: [...game.log, ...patch.newLogEntries],
      witchPotions: patch.witchPotions,
      guardLastTargetId: patch.guardLastTargetId ?? game.guardLastTargetId,
      wolfSealedNight: patch.wolfSealedNight ?? game.wolfSealedNight,
      dayNumber: game.nightNumber,
      phase: 'day',
      screen: 'day',
      winnerText: patch.winnerText,
    })
  }

  function handleCompleteDay(patch: { players: Player[]; newLogEntries: GameState['log'] }) {
    if (!game) return
    updateGame({
      ...game,
      players: patch.players,
      log: [...game.log, ...patch.newLogEntries],
      nightNumber: game.nightNumber + 1,
      phase: 'night',
      screen: 'night',
    })
  }

  function handleDeclareWinner(patch: { players: Player[]; newLogEntries: GameState['log']; winnerText: string }) {
    if (!game) return
    updateGame({
      ...game,
      players: patch.players,
      log: [...game.log, ...patch.newLogEntries],
      winnerText: patch.winnerText,
      phase: 'ended',
      screen: 'recap',
    })
  }

  function handleStopGame(patch?: { players: Player[]; newLogEntries: GameState['log'] }) {
    if (!game) return
    updateGame({
      ...game,
      players: patch?.players ?? game.players,
      log: patch ? [...game.log, ...patch.newLogEntries] : game.log,
      stoppedEarly: true,
      phase: 'ended',
      screen: 'recap',
    })
  }

  function handlePlayAgain() {
    if (!game) return
    setSetupDraft({
      playerNames: game.players.map((p) => p.name),
      selectedRoles: game.selectedRoles,
    })
    clearGameState()
    setGameState(null)
    setScreen('setup')
  }

  function handleReturnHome() {
    clearGameState()
    setGameState(null)
    setScreen('home')
  }

  const rolesInPlay = game ? roleLibrary.filter((r) => game.selectedRoles.some((sr) => sr.roleId === r.id)) : []

  return (
    <div className="flex flex-1 flex-col">
      {screen === 'home' && (
        <Home
          hasSavedGame={Boolean(game) && game?.phase !== 'ended'}
          onNewGame={() => setScreen('setup')}
          onContinue={() => game && setScreen(game.screen)}
          onRoleLibrary={() => setScreen('roleLibrary')}
        />
      )}

      {screen === 'roleLibrary' && <RoleLibrary roles={roleLibrary} onChange={updateRoleLibrary} onBack={goHome} />}

      {screen === 'setup' && (
        <Setup
          roleLibrary={roleLibrary}
          initialPlayerNames={setupDraft?.playerNames ?? lastSetup?.playerNames}
          initialSelectedRoles={setupDraft?.selectedRoles ?? lastSetup?.selectedRoles}
          onBack={goHome}
          onContinue={handleSetupContinue}
        />
      )}

      {screen === 'night' && game && (
        <Night
          game={game}
          roles={rolesById}
          rolesInPlay={rolesInPlay}
          onStop={handleStopGame}
          onCompleteNight={handleCompleteNight}
        />
      )}

      {screen === 'day' && game && (
        <Day
          game={game}
          roles={rolesById}
          rolesInPlay={rolesInPlay}
          onStop={handleStopGame}
          onDeclareWinner={handleDeclareWinner}
          onCompleteDay={handleCompleteDay}
        />
      )}

      {screen === 'recap' && game && (
        <Recap game={game} roles={rolesById} onPlayAgain={handlePlayAgain} onHome={handleReturnHome} />
      )}
    </div>
  )
}

export default App
