import { describe, expect, it } from 'vitest'
import type { Player } from '../types'
import { suggestWinner } from './winCondition'
import { byId, makePlayer, resolveDayForTest, resolveNightForTest, roles } from './testGameHelpers'

/**
 * Replays another real 13-player table, this time exercising Già Làng's
 * immunity against Witch poison (not just a wolf bite — see the fix in
 * resolveNight.ts's applyElderImmunity) and a Chán Đời (Tanner) win via
 * daytime lynch.
 *
 * The GM's notes label the day right after night N as "Ngày N+1" (a night-1
 * intro day before any night happened, apparently uncounted) — one ahead of
 * this app's own dayNumber (which equals nightNumber). So their "Ngày 5" is
 * the day phase that follows night 4, with no night 5 ever happening — the
 * game ends on that lynch.
 */

function freshPlayers(): Player[] {
  return [
    makePlayer('tri', 'Trí', 'wolf'),
    makePlayer('dien', 'Điền', 'witch'),
    makePlayer('tan', 'Tấn', 'tanner'),
    makePlayer('ancao', 'An Cao', 'elder'),
    makePlayer('bap', 'Bắp', 'wolf'),
    makePlayer('vudoan', 'Vũ Đoàn', 'villager'),
    makePlayer('viet', 'Việt', 'strongman'),
    makePlayer('vu', 'Vũ', 'seer'),
    makePlayer('kiet', 'Kiệt', 'sick-patient'),
    makePlayer('quan', 'a Quân', 'wolf'),
    makePlayer('thien', 'Thiện', 'wolf'),
    makePlayer('phuong', 'Phương', 'guard'),
    makePlayer('hien', 'Hiền', 'hunter'),
  ]
}

describe('13-player table: Già Làng survives poison + Chán Đời wins by lynch', () => {
  it('reproduces the recorded night-by-night outcome', () => {
    let players = freshPlayers()

    // Night 1: wolves bite An Cao (Già Làng), but Phương's guard pick lands on him too — saved
    // by the guard, not by his own one-time immunity (still unused).
    let result = resolveNightForTest(players, 1, {
      wolfTargetId: 'ancao',
      guardTargetId: 'ancao',
      seerTargetId: 'tan',
    })
    players = result.players
    expect(byId(players, 'ancao').alive).toBe(true)
    expect(byId(players, 'ancao').usedPowers).not.toContain('elderImmunity')
    expect(result.logEntries.filter((e) => e.type.startsWith('death-'))).toHaveLength(0)

    // Night 2: wolves bite Phương (Bảo vệ), who self-protects — survives.
    result = resolveNightForTest(players, 2, {
      wolfTargetId: 'phuong',
      guardTargetId: 'phuong',
      seerTargetId: 'phuong',
    })
    players = result.players
    expect(byId(players, 'phuong').alive).toBe(true)
    expect(result.logEntries.filter((e) => e.type.startsWith('death-'))).toHaveLength(0)

    // Night 3: wolves bite Vũ (Tiên tri). The guard's pick that night (Bắp, a wolf) doesn't help
    // her — she dies.
    result = resolveNightForTest(players, 3, {
      wolfTargetId: 'vu',
      guardTargetId: 'bap',
      seerTargetId: 'dien',
    })
    players = result.players
    expect(byId(players, 'vu').alive).toBe(false)
    expect(byId(players, 'vu').deathCause).toBe('wolf')
    expect(byId(players, 'vu').deathNight).toBe(3)
    expect(result.logEntries.filter((e) => e.type.startsWith('death-'))).toHaveLength(1)

    // Night 4: wolves bite Phương again — Điền (Phù thủy) heals him, so he survives. In the same
    // night she also poisons An Cao; his one-time immunity (still unused) absorbs it instead —
    // this is the elder-immunity-vs-poison fix under test. Nobody dies.
    result = resolveNightForTest(players, 4, {
      wolfTargetId: 'phuong',
      guardTargetId: 'hien',
      witchHealUsed: true,
      witchPoisonTargetId: 'ancao',
    })
    players = result.players
    expect(byId(players, 'phuong').alive).toBe(true)
    expect(byId(players, 'ancao').alive).toBe(true)
    expect(byId(players, 'ancao').usedPowers).toContain('elderImmunity')
    expect(result.logEntries.filter((e) => e.type.startsWith('death-'))).toHaveLength(0)

    // Day after night 4 ("Ngày 5" in the GM's notes): villagers lynch Tấn (Chán Đời) — he wins
    // outright regardless of how the wolf/village head count stands.
    const dayResult = resolveDayForTest(players, 4, 'tan')
    players = dayResult.players
    expect(byId(players, 'tan').alive).toBe(false)
    expect(byId(players, 'tan').deathCause).toBe('lynch')

    const winnerText = suggestWinner(players, roles)
    expect(winnerText).toBe('Tấn (Chán Đời) đã bị dân làng treo cổ đúng như mong muốn — Chán Đời thắng!')

    const deadNames = players.filter((p) => !p.alive).map((p) => p.name).sort()
    expect(deadNames).toEqual(['Tấn', 'Vũ'].sort())
  })
})
