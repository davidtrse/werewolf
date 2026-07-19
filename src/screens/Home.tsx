interface Props {
  hasSavedGame: boolean
  onNewGame: () => void
  onContinue: () => void
  onRoleLibrary: () => void
}

export function Home({ hasSavedGame, onNewGame, onContinue, onRoleLibrary }: Props) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-4 px-6 py-10">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-slate-100">🐺 Ma Sói</h1>
        <p className="mt-1 text-slate-400">Trợ lý cho Quản trò</p>
      </div>

      {hasSavedGame && (
        <button
          type="button"
          onClick={onContinue}
          className="rounded-2xl bg-amber-600 py-4 text-lg font-medium text-white shadow-lg"
        >
          Tiếp tục ván đang chơi
        </button>
      )}

      <button
        type="button"
        onClick={onNewGame}
        className="rounded-2xl bg-indigo-600 py-4 text-lg font-medium text-white shadow-lg"
      >
        Ván mới
      </button>

      <button
        type="button"
        onClick={onRoleLibrary}
        className="rounded-2xl border border-slate-700 py-4 text-lg font-medium text-slate-200"
      >
        Quản lý vai trò
      </button>
    </div>
  )
}
