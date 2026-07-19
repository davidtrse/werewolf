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

export function generateStory(
  log: LogEntry[],
  players: Player[],
  winnerText?: string | null,
): string {
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? 'một người chơi'
  const paragraphs: string[] = [pick(TEMPLATES['game-start'])]

  const order: string[] = []
  const byPeriod = new Map<string, LogEntry[]>()
  for (const entry of log) {
    const key = entry.phase === 'night' ? `night-${entry.night}` : `day-${entry.day}`
    if (!byPeriod.has(key)) {
      byPeriod.set(key, [])
      order.push(key)
    }
    byPeriod.get(key)!.push(entry)
  }

  for (const key of order) {
    const entries = byPeriod.get(key)!
    const isNight = key.startsWith('night')
    const num = Number(key.split('-')[1])
    const sentences: string[] = []

    if (isNight) sentences.push(fill(pick(TEMPLATES['night-start']), [], num))

    const deathEntries = entries.filter((e) => e.type.startsWith('death-'))
    const hasCupid = entries.some((e) => e.type === 'cupid-pair')
    if (isNight && deathEntries.length === 0 && !hasCupid) {
      sentences.push(pick(TEMPLATES['no-death-night']))
    }

    for (const entry of entries) {
      const templates = TEMPLATES[entry.type]
      if (!templates) continue
      sentences.push(fill(pick(templates), entry.playerIds.map(nameOf)))
    }

    if (sentences.length > 0) paragraphs.push(sentences.join(' '))
  }

  if (winnerText) paragraphs.push(winnerText)

  return paragraphs.join('\n\n')
}
