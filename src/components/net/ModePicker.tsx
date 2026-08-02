import { Mascot } from '../Mascot'

export function ModePicker({
  onPickLocal,
  onPickNetworked,
}: {
  onPickLocal: () => void
  onPickNetworked: () => void
}) {
  return (
    <div className="min-h-screen px-4 py-10 poster-grain flex items-center justify-center">
      <div className="w-full max-w-md text-center">
        <Mascot px={100} className="mx-auto mb-3" />
        <h1 className="font-display text-5xl text-ink tracking-tighter leading-none mb-1">KHALBOUS</h1>
        <p className="font-arabic font-black text-3xl text-blood leading-none mb-7">خلبوص</p>

        <div className="space-y-3">
          <button
            onClick={onPickLocal}
            className="focus-ring w-full text-left bg-paper border-[3px] border-ink shadow-panel px-5 py-5 hover:bg-paper-dim transition-colors"
          >
            <span className="font-display text-ink text-lg uppercase tracking-tight block">
              One phone, pass it around
            </span>
            <span className="text-ink-soft text-sm font-body block mt-0.5">
              Everyone sits together and takes turns holding the same phone.
            </span>
          </button>
          <button
            onClick={onPickNetworked}
            className="focus-ring w-full text-left bg-paper border-[3px] border-ink shadow-panel px-5 py-5 hover:bg-paper-dim transition-colors"
          >
            <span className="font-display text-ink text-lg uppercase tracking-tight block">
              Everyone on their own phone
            </span>
            <span className="text-ink-soft text-sm font-body block mt-0.5">
              Create or join a room and play from separate devices.
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
