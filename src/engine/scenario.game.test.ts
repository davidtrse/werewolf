import { describe, expect, it } from 'vitest'
import type { Player } from '../types'
import { suggestWinner } from './winCondition'
import { byId, makePlayer, resolveNightForTest, roles } from './testGameHelpers'

/**
 * Replays a real 13-player table (roles + night-by-night targets reconstructed
 * from the GM's post-game notes) through the actual night-resolution pipeline
 * used by screens/Night.tsx, and checks it reproduces the recorded outcome:
 * deaths on nights 1, 2, 4 (x2) and 5, nobody on night 3, wolves winning on
 * parity after night 5.
 */

function freshPlayers(): Player[] {
  return [
    makePlayer('tri', 'Trí', 'tanner'),
    makePlayer('dien', 'Điền', 'wolf'),
    makePlayer('tan', 'Tấn', 'wolf'),
    makePlayer('ancao', 'An Cao', 'wolf'),
    makePlayer('bap', 'Bắp', 'villager'),
    makePlayer('vudoan', 'Vũ Đoàn', 'sick-patient'),
    makePlayer('viet', 'Việt', 'wolf'),
    makePlayer('vu', 'Vũ', 'witch'),
    makePlayer('kiet', 'Kiệt', 'strongman'),
    makePlayer('quan', 'a Quân', 'guard'),
    makePlayer('thien', 'Thiện', 'elder'),
    makePlayer('phuong', 'Phương', 'hunter'),
    makePlayer('hien', 'Hiền', 'seer'),
  ]
}

describe('13-player table: Cứng Cỏi delayed death + Con Bệnh seal + wolf-parity win', () => {
  it('reproduces the recorded night-by-night outcome', () => {
    let players = freshPlayers()

    // Night 1: wolves bite Vũ (Phù thủy). She has no protection and doesn't heal herself — dies.
    let result = resolveNightForTest(players, 1, {
      wolfTargetId: 'vu',
      guardTargetId: 'quan', // Bảo vệ self-protects
      seerTargetId: 'quan',
    })
    players = result.players
    expect(byId(players, 'vu').alive).toBe(false)
    expect(byId(players, 'vu').deathCause).toBe('wolf')
    expect(byId(players, 'vu').deathNight).toBe(1)

    // Night 2: wolves bite Phương (Thợ săn) instead of the guard's actual pick (Vũ Đoàn) — dies,
    // and since no revenge target was locked in, nobody dies with him.
    result = resolveNightForTest(players, 2, {
      wolfTargetId: 'phuong',
      guardTargetId: 'vudoan',
      seerTargetId: 'ancao',
    })
    players = result.players
    expect(byId(players, 'phuong').alive).toBe(false)
    expect(byId(players, 'phuong').deathCause).toBe('wolf')
    expect(byId(players, 'phuong').deathNight).toBe(2)

    // Night 3: wolves bite Kiệt (Người cứng cỏi) — he doesn't die tonight, only queued to die
    // when night 4 resolves. Nobody dies this night.
    result = resolveNightForTest(players, 3, {
      wolfTargetId: 'kiet',
      guardTargetId: 'quan',
    })
    players = result.players
    const deathsOnNight3 = result.logEntries.filter((e) => e.type.startsWith('death-'))
    expect(deathsOnNight3).toHaveLength(0)
    expect(byId(players, 'kiet').alive).toBe(true)
    expect(byId(players, 'kiet').pendingWolfDeathNight).toBe(4)

    // Night 4: wolves bite a Quân (Bảo vệ) directly — he protected Vũ Đoàn instead of himself,
    // so he dies. Kiệt's delayed bite from night 3 finalizes the same night — both die at once.
    result = resolveNightForTest(players, 4, {
      wolfTargetId: 'quan',
      guardTargetId: 'vudoan',
      seerTargetId: 'vudoan',
    })
    players = result.players
    expect(byId(players, 'quan').alive).toBe(false)
    expect(byId(players, 'quan').deathCause).toBe('wolf')
    expect(byId(players, 'quan').deathNight).toBe(4)
    expect(byId(players, 'kiet').alive).toBe(false)
    expect(byId(players, 'kiet').deathCause).toBe('delayedWolf')
    expect(byId(players, 'kiet').deathNight).toBe(4)

    // Night 5: the guard is dead, so nobody shields Vũ Đoàn (Con Bệnh) — wolves win on parity.
    result = resolveNightForTest(players, 5, {
      wolfTargetId: 'vudoan',
    })
    players = result.players
    expect(byId(players, 'vudoan').alive).toBe(false)
    expect(byId(players, 'vudoan').deathCause).toBe('wolf')
    expect(byId(players, 'vudoan').deathNight).toBe(5)
    // Con Bệnh's death-by-wolf would seal the pack next night — moot, since the game ends here.
    expect(result.wolfSealedNextNight).toBe(6)

    const aliveNames = players.filter((p) => p.alive).map((p) => p.name).sort()
    expect(aliveNames).toEqual(['An Cao', 'Bắp', 'Điền', 'Hiền', 'Tấn', 'Thiện', 'Trí', 'Việt'].sort())

    const winnerText = suggestWinner(players, roles)
    expect(winnerText).toMatch(/Sói.*thắng/)
  })
})
