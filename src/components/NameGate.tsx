type Props = {
  onJoin: (name: string) => void
}

export function NameGate({ onJoin }: Props) {
  return (
    <div className="gate">
      <div className="gate__card">
        <div className="gate__logo" aria-hidden="true">
          <img src="/logo-sketches/Artboard%205.svg" alt="" />
        </div>
        <p className="gate__eyebrow">Design vote</p>
        <h1 className="gate__brand">Hernando&apos;s Hideaway</h1>
        <p className="gate__copy">
          Browse the mockups, logo sketches, and shirt colors — then heart your favorites so we
          know what to print.
        </p>
        <form
          className="gate__form"
          onSubmit={(e) => {
            e.preventDefault()
            const fd = new FormData(e.currentTarget)
            const name = String(fd.get('name') ?? '').trim()
            if (name.length < 1) return
            onJoin(name)
          }}
        >
          <label className="gate__label" htmlFor="voter-name">
            Your name
          </label>
          <input
            id="voter-name"
            name="name"
            className="gate__input"
            placeholder="e.g. Frank"
            autoComplete="nickname"
            autoFocus
            required
            maxLength={40}
          />
          <button type="submit" className="gate__btn">
            Enter the hideaway
          </button>
        </form>
      </div>
    </div>
  )
}
