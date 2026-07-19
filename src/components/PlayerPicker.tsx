import type { Player } from '../types'

interface Props {
  players: Player[]
  value: string | undefined
  onChange: (id: string | undefined) => void
  excludeIds?: string[]
  noneLabel?: string
  disabled?: boolean
}

export function PlayerPicker({ players, value, onChange, excludeIds = [], noneLabel = '— Không chọn —', disabled }: Props) {
  const options = players.filter((p) => !excludeIds.includes(p.id))

  return (
    <select
      className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-3 text-base text-slate-100"
      value={value ?? ''}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value || undefined)}
    >
      <option value="">{noneLabel}</option>
      {options.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </select>
  )
}
