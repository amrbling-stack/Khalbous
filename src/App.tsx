import { useEffect, useReducer, useRef } from 'react'
import { gameReducer, initialState } from './engine/reducer'
import { GameState } from './engine/types'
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

  return (
    <div className="min-h-screen poster-grain">
      <Toasts toasts={toasts} onDismiss={dismiss} />

      {state.phase === 'setup' && <SetupScreen onStart={handleStart} />}

      {state.phase === 'dealing' && (
        <DealScreen state={state} onNext={() => dispatch({ type: 'DEAL_NEXT' })} />
      )}

      {state.phase !== 'setup' && state.phase !== 'dealing' && state.phase !== 'awards' && (
        <>
          <GameHeader
            state={state}
            soundEnabled={state.soundEnabled}
            onToggleSound={() => dispatch({ type: 'TOGGLE_SOUND' })}
          />

          {(state.phase === 'turn-hold' || state.phase === 'turn-select') && (
            <TurnScreen
              state={state}
              onRelease={() => dispatch({ type: 'TURN_RELEASE' })}
              onSelectLieCard={(card) => dispatch({ type: 'SELECT_LIE_CARD', card })}
            />
          )}

          {(state.phase === 'pile-safe' || state.phase === 'pile-open') && (
            <PileScreen
              state={state}
              onTimeout={() => dispatch({ type: 'TIMEOUT_NO_CALL' })}
              onPickCaller={(accuserId) => dispatch({ type: 'PICK_CALLER', accuserId })}
            />
          )}

          {(state.phase === 'detective-gate' || state.phase === 'detective-prompt') && (
            <DetectiveScreen
              state={state}
              onGateRelease={() => dispatch({ type: 'DETECTIVE_GATE_RELEASE' })}
              onAnswer={(saidLie) => dispatch({ type: 'DETECTIVE_ANSWER', saidLie })}
            />
          )}

          {state.phase === 'resolution' && (
            <ResolutionScreen state={state} onContinue={() => dispatch({ type: 'CONTINUE_AFTER_RESOLUTION' })} />
          )}
        </>
      )}

      {state.phase === 'awards' && (
        <AwardsScreen state={state} onNewGame={() => dispatch({ type: 'NEW_GAME' })} />
      )}
    </div>
  )
}
