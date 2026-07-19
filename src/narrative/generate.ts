import type { LogEntry, Player } from '../types'
import { TEMPLATES } from './templates'

function pick(list: string[]): string {
  return list[Math.floor(Math.random() * list.length)]
}

function fill(template: string, names: string[], n?: number): string {
  let out = template.replace('{a}', names[0] ?? 'ai đó').replace('{b}', names[1] ?? 'ai đó')
  if (n !== undefined) out = out.replace('{n}', String(n))
  return out
}

function narrateEntries(entries: LogEntry[], nameOf: (id: string) => string): string[] {
  return entries
    .map((entry) => {
      const templates = TEMPLATES[entry.type]
      if (!templates) return null
      return fill(pick(templates), entry.playerIds.map(nameOf))
    })
    .filter((s): s is string => Boolean(s))
}

/** Narrates a single night's events — used right after a night resolves, not just at game end. */
export function generateNightStory(entries: LogEntry[], players: Player[], nightNumber: number): string {
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? 'một người chơi'
  const sentences: string[] = []

  if (nightNumber === 1) sentences.push(pick(TEMPLATES['game-start']))
  sentences.push(fill(pick(TEMPLATES['night-start']), [], nightNumber))

  const deathEntries = entries.filter((e) => e.type.startsWith('death-'))
  const hasCupid = entries.some((e) => e.type === 'cupid-pair')
  const hasWolfSeal = entries.some((e) => e.type === 'wolf-sealed')
  const hasConvert = entries.some((e) => e.type.startsWith('convert-'))
  if (deathEntries.length === 0 && !hasCupid && !hasWolfSeal && !hasConvert) {
    sentences.push(pick(TEMPLATES['no-death-night']))
  }

  sentences.push(...narrateEntries(entries, nameOf))
  return sentences.join(' ')
}

/** Narrates a single day's vote/lynch outcome — used right after a day resolves. */
export function generateDayStory(entries: LogEntry[], players: Player[], dayNumber: number): string {
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? 'một người chơi'
  const sentences: string[] = [fill(pick(TEMPLATES['day-start']), [], dayNumber)]
  sentences.push(...narrateEntries(entries, nameOf))
  return sentences.join(' ')
}

const SUMMARY_LABEL: Record<string, string> = {
  'death-wolf': '{a} bị Sói cắn chết.',
  'death-poison': '{a} trúng độc.',
  'death-heartbreak': '{a} chết theo người yêu.',
  'death-hunterRevenge': '{a} bị Thợ săn bắn theo.',
  'death-whiteWolf': '{a} bị Sói Trắng giết.',
  'death-delayedWolf': '{a} qua đời vì vết cắn từ đêm trước (Lực Sỹ).',
  'death-caught': '{a} bị Sói phát hiện khi đang rình xem.',
  'death-lynch': '{a} bị dân làng treo cổ.',
  'death-custom': '{a} qua đời.',
  'cupid-pair': '{a} và {b} được Cupid se duyên.',
  'convert-cursed': '{a} bị Sói cắn nhưng hoá Sói thay vì chết.',
  'convert-alpha': '{a} bị Sói Chúa biến thành Sói thay vì bị giết.',
  'wolf-sealed': 'Bầy Sói bị phong ấn, không giết được ai đêm nay.',
  'lynch-none': 'Không ai bị treo cổ.',
}

const NIGHT_FILLER = 'Không có ai bị hại.'
const DAY_FILLER = 'Không ai bị treo cổ.'

/**
 * Plain, skimmable timeline for the end-of-game screen — no prose, just the
 * facts. One line per night/day that actually happened (including a filler
 * line for uneventful ones, e.g. Night 1 with no deaths), instead of one line
 * per log entry — otherwise a night with three events would repeat its own
 * "Đêm N:" prefix three times in a row.
 */
export function generateQuickSummary(
  log: LogEntry[],
  players: Player[],
  nightNumber: number,
  dayNumber: number,
  winnerText?: string | null,
): string[] {
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? 'một người chơi'

  function sentencesFor(entries: LogEntry[]): string[] {
    return entries
      .map((entry) => {
        const label = SUMMARY_LABEL[entry.type]
        return label ? fill(label, entry.playerIds.map(nameOf)) : null
      })
      .filter((s): s is string => Boolean(s))
  }

  const lines: string[] = []
  for (let n = 1; n <= nightNumber; n++) {
    const nightEntries = log.filter((e) => e.phase === 'night' && e.night === n)
    const nightText = sentencesFor(nightEntries).join(' ') || NIGHT_FILLER
    lines.push(`Đêm ${n}: ${nightText}`)

    if (n <= dayNumber) {
      const dayEntries = log.filter((e) => e.phase === 'day' && e.day === n)
      const dayText = sentencesFor(dayEntries).join(' ') || DAY_FILLER
      lines.push(`Ngày ${n}: ${dayText}`)
    }
  }

  if (winnerText) lines.push(winnerText)
  return lines
}
