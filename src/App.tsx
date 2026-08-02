import { useEffect, useReducer, useRef, useState } from 'react'
import { gameReducer, initialState, Action } from './engine/reducer'
import { GameState } from './engine/types'
import { generateInstruction } from './engine/instructions'
import { sound, setSoundEnabled } from './audio/sound'
import { useNotify } from './hooks/useNotify'
import { SetupScreen } from './components/SetupScreen'
import { DealScreen } from './components/DealScreen'
import { GameHeader } from './components/GameHeader'
import { TurnScreen } from './components/TurnScreen'
import { PileScreen } from './components/PileScreen'
import { DetectiveScreen } from './components/DetectiveScreen'
import { ResolutionScreen } from './components/ResolutionScreen'
import { AwardsScreen } from './components/AwardsScreen'
import { Toasts } from './components/Toasts'
import { ModePicker } from './components/net/ModePicker'
import { NetworkedFlow } from './components/net/NetworkedFlow'

const SAVE_KEY = 'khalbous-game-state-v2'

function loadSavedState(): GameState | undefined {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as GameState
    // Never resume into a finished or not-yet-started game.
    if (parsed.phase === 'setup' || parsed.phase === 'awards') return undefined
    return parsed
  } catch {
    return undefined
  }
}

function init(): GameState {
  return loadSavedState() ?? initialState()
}

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, init)
  const { toasts, notify, dismiss, ensurePermission } = useNotify(state.notificationsEnabled)
  const lastPhase = useRef<string | null>(null)
  const lastRound = useRef<number>(0)

  // Undo support: a stack of prior states, one snapshot pushed before each
  // tracked action. A ref mirrors `state` so the wrapper always captures the
  // latest value even inside handlers created on an earlier render.
  const [history, setHistory] = useState<GameState[]>([])
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])
  const [confirmingQuit, setConfirmingQuit] = useState(false)
  const [mode, setMode] = useState<'local' | 'networked' | null>(null)

  function dispatchTracked(action: Action) {
    setHistory((h) => [...h, stateRef.current])
    dispatch(action)
  }

  // If undo lands back on a turn that hadn't been committed yet, the
  // instruction it was showing is "burned" -- the active player (and anyone
  // glancing at the phone) already saw it, so replaying the exact same claim
  // would be pointless. Re-roll a fresh one instead; nothing physical has
  // happened yet at this point, so it's always safe to do.
  function reburnIfNeeded(s: GameState): GameState {
    const preCommit = s.phase === 'turn-hold' || s.phase === 'turn-select'
    if (!preCommit || !s.currentInstruction || !s.activePlayerId) return s
    const active = s.players.find((p) => p.id === s.activePlayerId)
    if (!active) return s
    const fresh = generateInstruction(active.hand, s.pile.claim)
    if (!fresh) return s
    return { ...s, currentInstruction: fresh, phase: 'turn-hold' }
  }

  function handleUndo() {
    setHistory((h) => {
      if (h.length === 0) return h
      const prev = reburnIfNeeded(h[h.length - 1])
      dispatch({ type: 'RESTORE_STATE', state: prev })
      const reburned = prev.currentInstruction !== h[h.length - 1].currentInstruction
      notify('Undone', reburned ? 'Reverted, with a fresh instruction.' : 'Reverted to the previous step.', 'info')
      return h.slice(0, -1)
    })
  }

  function resetToSetup() {
    setHistory([])
    setMode(null)
    dispatch({ type: 'NEW_GAME' })
  }

  function handleQuitConfirmed() {
    setConfirmingQuit(false)
    resetToSetup()
  }

  useEffect(() => {
    setSoundEnabled(state.soundEnabled)
  }, [state.soundEnabled])

  // Persist mid-game state so a refresh or a backgrounded tab doesn't lose the game.
  useEffect(() => {
    try {
      if (state.phase === 'setup') {
        localStorage.removeItem(SAVE_KEY)
      } else if (state.phase !== 'awards') {
        localStorage.setItem(SAVE_KEY, JSON.stringify(state))
      } else {
        localStorage.removeItem(SAVE_KEY)
      }
    } catch {
      // storage unavailable — the game still works, it just won't survive a refresh
    }
  }, [state])

  // Sound & notification side effects on phase transitions
  useEffect(() => {
    if (lastPhase.current === state.phase && lastRound.current === state.round) return
    lastPhase.current = state.phase
    lastRound.current = state.round

    if (state.phase === 'turn-hold') {
      const active = state.players.find((p) => p.id === state.activePlayerId)
      if (state.isDetectiveTurn) {
        const skeptic = state.players.find((p) => p.id === state.skepticId)
        sound.detectiveSting()
        notify('Extra eyes on this one', `${skeptic?.name} can call it early`, 'warn', true)
      } else {
        sound.turnAnnounce()
        notify(`${active?.name}'s turn`, undefined, 'info')
      }
    } else if (state.phase === 'pile-open') {
      sound.cheatCall()
    } else if (state.phase === 'resolution') {
      const res = state.lastResolution
      if (res?.success === true) sound.success()
      else if (res?.success === false) sound.fail()
      else sound.tick()
    } else if (state.phase === 'awards') {
      sound.fanfare()
      notify('Game over', 'Scores are in.', 'success', true)
    }
  }, [state.phase, state.round])

  function handleStart(names: string[], targetRounds: number) {
    ensurePermission()
    dispatch({ type: 'START_GAME', names, targetRounds })
  }

  if (mode === 'networked') {
    return <NetworkedFlow onExit={() => setMode(null)} />
  }

  return (
    <div className="min-h-screen poster-grain">
      <Toasts toasts={toasts} onDismiss={dismiss} />

      {state.phase === 'setup' && mode === null && (
        <ModePicker onPickLocal={() => setMode('local')} onPickNetworked={() => setMode('networked')} />
      )}

      {state.phase === 'setup' && mode === 'local' && <SetupScreen onStart={handleStart} />}

      {state.phase === 'dealing' && (
        <DealScreen state={state} onNext={() => dispatchTracked({ type: 'DEAL_NEXT' })} />
      )}

      {state.phase !== 'setup' && state.phase !== 'dealing' && state.phase !== 'awards' && (
        <>
          <GameHeader
            state={state}
            soundEnabled={state.soundEnabled}
            onToggleSound={() => dispatch({ type: 'TOGGLE_SOUND' })}
            onUndo={handleUndo}
            canUndo={history.length > 0}
            onQuit={() => setConfirmingQuit(true)}
          />

          {(state.phase === 'turn-hold' || state.phase === 'turn-select') && (
            <TurnScreen
              state={state}
              onRelease={() => dispatchTracked({ type: 'TURN_RELEASE' })}
              onSelectLieCard={(card) => dispatchTracked({ type: 'SELECT_LIE_CARD', card })}
            />
          )}

          {(state.phase === 'pile-safe' || state.phase === 'pile-open') && (
            <PileScreen
              state={state}
              onTimeout={() => dispatchTracked({ type: 'TIMEOUT_NO_CALL' })}
              onPickCaller={(accuserId) => dispatchTracked({ type: 'PICK_CALLER', accuserId })}
            />
          )}

          {(state.phase === 'detective-gate' || state.phase === 'detective-prompt') && (
            <DetectiveScreen
              state={state}
              onGateRelease={() => dispatchTracked({ type: 'DETECTIVE_GATE_RELEASE' })}
              onAnswer={(saidLie) => dispatchTracked({ type: 'DETECTIVE_ANSWER', saidLie })}
            />
          )}

          {state.phase === 'resolution' && (
            <ResolutionScreen state={state} onContinue={() => dispatchTracked({ type: 'CONTINUE_AFTER_RESOLUTION' })} />
          )}
        </>
      )}

      {confirmingQuit && (
        <div className="fixed inset-0 z-50 bg-ink/70 flex items-center justify-center px-4">
          <div className="w-full max-w-sm bg-paper border-[3px] border-ink shadow-panel p-5 text-center">
            <h2 className="font-display text-ink text-xl uppercase tracking-tight mb-1">Abandon this game?</h2>
            <p className="text-ink-soft text-sm font-body mb-5">
              Scores and progress will be lost. This can't be undone.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setConfirmingQuit(false)}
                className="focus-ring border-[3px] border-ink py-3 font-display uppercase text-sm text-ink hover:bg-paper-dim transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleQuitConfirmed}
                className="focus-ring border-[3px] border-ink bg-blood text-paper py-3 font-display uppercase text-sm hover:bg-blood-bright transition-colors"
              >
                Abandon
              </button>
            </div>
          </div>
        </div>
      )}

      {state.phase === 'awards' && (
        <AwardsScreen state={state} onNewGame={resetToSetup} />
      )}
    </div>
  )
}
