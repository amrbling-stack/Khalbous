import { useState } from 'react'
import { LobbyPlayer } from '../../net/types'
import type { RoomStatus } from '../../net/useRoom'

export function LobbyScreen({
  status,
  error,
  roomCode,
  isHost,
  lobbyPlayers,
  onCreate,
  onJoin,
  onStart,
  onBack,
}: {
  status: RoomStatus
  error: string | null
  roomCode: string | null
  isHost: boolean
  lobbyPlayers: LobbyPlayer[]
  onCreate: (name: string) => void
  onJoin: (code: string, name: string) => void
  onStart: (names: string[], targetRounds: number) => void
  onBack: () => void
}) {
  const [choice, setChoice] = useState<'menu' | 'create' | 'join'>('menu')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [targetRounds, setTargetRounds] = useState(25)

  const inRoom = roomCode !== null

  if (!inRoom) {
    return (
      <div className="min-h-screen px-4 py-10 poster-grain flex items-center justify-center">
        <div className="w-full max-w-md">
          <button onClick={onBack} className="focus-ring text-ink-faint text-sm font-body mb-4 hover:text-ink">
            ← Back
          </button>

          {choice === 'menu' && (
            <div className="bg-paper border-[3px] border-ink shadow-panel p-5 space-y-3">
              <h2 className="font-display text-ink text-xl uppercase tracking-tight mb-2">Play remotely</h2>
              <button
                onClick={() => setChoice('create')}
                className="focus-ring w-full border-2 border-ink py-3 font-display uppercase text-sm text-ink hover:bg-paper-dim transition-colors"
              >
                Create a room
              </button>
              <button
                onClick={() => setChoice('join')}
                className="focus-ring w-full border-2 border-ink py-3 font-display uppercase text-sm text-ink hover:bg-paper-dim transition-colors"
              >
                Join a room
              </button>
            </div>
          )}

          {choice !== 'menu' && (
            <div className="bg-paper border-[3px] border-ink shadow-panel p-5 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-display text-ink text-xl uppercase tracking-tight">
                  {choice === 'create' ? 'Create a room' : 'Join a room'}
                </h2>
                <button
                  onClick={() => setChoice('menu')}
                  className="focus-ring text-ink-faint text-xs font-body hover:text-ink"
                >
                  change
                </button>
              </div>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                maxLength={20}
                className="focus-ring w-full border-2 border-ink bg-paper-dim/40 px-3 py-2 text-ink font-body text-sm placeholder:text-ink-faint/70"
              />
              {choice === 'join' && (
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Room code"
                  maxLength={5}
                  className="focus-ring w-full border-2 border-ink bg-paper-dim/40 px-3 py-2 text-ink font-body text-sm uppercase tracking-[0.3em] placeholder:tracking-normal placeholder:text-ink-faint/70"
                />
              )}
              {error && <p className="text-blood text-sm font-body">{error}</p>}
              <button
                disabled={!name.trim() || (choice === 'join' && !code.trim()) || status === 'connecting'}
                onClick={() => (choice === 'create' ? onCreate(name) : onJoin(code, name))}
                className="focus-ring w-full bg-blood text-paper font-display uppercase text-sm py-3 border-[3px] border-ink shadow-panel-sm hover:bg-blood-bright active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {status === 'connecting' ? 'Connecting…' : choice === 'create' ? 'Create room' : 'Join room'}
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  const canStart = lobbyPlayers.length >= 3 && lobbyPlayers.length <= 6

  return (
    <div className="min-h-screen px-4 py-10 poster-grain flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="bg-paper border-[3px] border-ink shadow-panel p-5">
          <p className="font-label text-[11px] text-ink-faint uppercase tracking-widest mb-1">Room code</p>
          <p className="font-display text-4xl text-blood tracking-[0.3em] mb-4">{roomCode}</p>
          <p className="text-ink-soft text-[11px] font-body mb-4">Share this code — everyone else taps "Join a room".</p>

          <p className="font-display text-ink text-sm uppercase tracking-tight mb-2">
            Players ({lobbyPlayers.length} of 6)
          </p>
          <div className="space-y-1.5 mb-4">
            {lobbyPlayers.map((p) => (
              <div key={p.id} className="flex items-center justify-between border-2 border-ink/15 px-3 py-2">
                <span className="font-body text-ink text-sm">{p.name}</span>
                {p.isHost && (
                  <span className="font-label text-[10px] text-blood uppercase tracking-widest">Host</span>
                )}
              </div>
            ))}
          </div>

          {isHost ? (
            <>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-display text-ink text-xs uppercase tracking-tight">Game length</label>
                  <span className="font-display text-sm text-blood tabular-nums">{targetRounds} rounds</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={40}
                  value={targetRounds}
                  onChange={(e) => setTargetRounds(Number(e.target.value))}
                  className="focus-ring w-full accent-blood"
                />
              </div>
              <button
                disabled={!canStart}
                onClick={() => onStart(lobbyPlayers.map((p) => p.name), targetRounds)}
                className="focus-ring w-full bg-blood text-paper font-display uppercase text-base py-3.5 border-[3px] border-ink shadow-panel-sm hover:bg-blood-bright active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Deal the cards
              </button>
              {!canStart && (
                <p className="text-center text-[11px] text-blood mt-2 font-body">
                  Khalbous needs 3 to 6 players to start.
                </p>
              )}
            </>
          ) : (
            <p className="text-center font-label text-[11px] text-ink-faint uppercase tracking-widest">
              Waiting for the host to start the game…
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
