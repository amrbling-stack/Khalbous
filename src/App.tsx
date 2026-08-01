import { useEffect, useReducer, useRef } from 'react'
import { gameReducer, initialState } from './engine/reducer'
import { sound, setSoundEnabled } from './audio/sound'
import { useNotify } from './hooks/useNotify'
import { SetupScreen } from './components/SetupScreen'
import { DealScreen } from './components/DealScreen'
import { GameHeader } from './components/GameHeader'
import { TurnAnnounceScreen } from './components/TurnAnnounceScreen'
import { InstructionScreen } from './components/InstructionScreen'
import { ChallengeScreen } from './components/ChallengeScreen'
import { DetectiveScreen } from './components/DetectiveScreen'
import { ResolutionScreen } from './components/ResolutionScreen'
import { PurgeScreen } from './components/PurgeScreen'
import { AwardsScreen } from './components/AwardsScreen'
import { Toasts } from './components/Toasts'

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, initialState)
  const { toasts, notify, dismiss, ensurePermission } = useNotify(state.notificationsEnabled)
  const lastPhase = useRef<string | null>(null)
  const lastRound = useRef<number>(0)

  useEffect(() => {
    setSoundEnabled(state.soundEnabled)
  }, [state.soundEnabled])

  // Sound & notification side effects on phase transitions
  useEffect(() => {
    if (lastPhase.current === state.phase && lastRound.current === state.round) return
    lastPhase.current = state.phase
    lastRound.current = state.round

    if (state.phase === 'turn-announce') {
      const active = state.players.find((p) => p.id === state.activePlayerId)
      const skeptic = state.players.find((p) => p.id === state.skepticId)
      if (state.turnType === 'detective') {
        sound.detectiveSting()
        notify('Detective round', `${skeptic?.name} alone judges ${active?.name}`, 'warn', true)
      } else {
        sound.turnAnnounce()
        notify('Open turn', `${active?.name} is up — anyone can call Khalbous`, 'info', true)
      }
    } else if (state.phase === 'purge-announce') {
      sound.purgeGong()
      notify('Purge', state.purgePool ? `Hand over every ${state.purgePool.creature}` : undefined, 'warn', true)
    } else if (state.phase === 'awaiting-play') {
      sound.cardFlip()
    } else if (state.phase === 'resolution') {
      const res = state.lastResolution
      if (res?.success === true) sound.success()
      else if (res?.success === false) sound.fail()
      else sound.tick()
    } else if (state.phase === 'instruction-gate' && state.escalationIndex > 0) {
      sound.escalate()
      notify('Escalation', 'Same player, one more card, same claim.', 'warn')
    } else if (state.phase === 'awards') {
      sound.fanfare()
      notify('Game over', 'Scores are in.', 'success', true)
    }
  }, [state.phase, state.round, state.escalationIndex])

  function handleStart(names: string[], targetRounds: number) {
    ensurePermission()
    dispatch({ type: 'START_GAME', names, targetRounds })
  }

  return (
    <div className="min-h-screen poster-grain">
      <Toasts toasts={toasts} onDismiss={dismiss} />

      {state.phase === 'setup' && <SetupScreen onStart={handleStart} />}

      {state.phase === 'dealing' && (
        <DealScreen
          state={state}
          onReveal={() => dispatch({ type: 'DEAL_REVEAL' })}
          onNext={() => dispatch({ type: 'DEAL_NEXT' })}
        />
      )}

      {state.phase !== 'setup' && state.phase !== 'dealing' && state.phase !== 'awards' && (
        <>
          <GameHeader
            state={state}
            soundEnabled={state.soundEnabled}
            onToggleSound={() => dispatch({ type: 'TOGGLE_SOUND' })}
          />

          {state.phase === 'turn-announce' && (
            <TurnAnnounceScreen state={state} onAck={() => dispatch({ type: 'ACK_TURN_ANNOUNCE' })} />
          )}

          {(state.phase === 'instruction-gate' ||
            state.phase === 'instruction' ||
            state.phase === 'lie-card-select' ||
            state.phase === 'awaiting-play') && (
            <InstructionScreen
              state={state}
              onGateOpen={() => dispatch({ type: 'GATE_OPEN_INSTRUCTION' })}
              onAckInstruction={() => dispatch({ type: 'ACK_INSTRUCTION' })}
              onSelectLieCard={(card) => dispatch({ type: 'SELECT_LIE_CARD', card })}
              onConfirmPlayed={() => dispatch({ type: 'CONFIRM_PLAYED' })}
            />
          )}

          {state.phase === 'open-challenge' && (
            <ChallengeScreen
              state={state}
              onCallCheat={(accuserId) => dispatch({ type: 'OPEN_CALL_CHEAT', accuserId })}
              onNoCall={() => dispatch({ type: 'OPEN_NO_CALL' })}
            />
          )}

          {(state.phase === 'detective-gate' || state.phase === 'detective-prompt') && (
            <DetectiveScreen
              state={state}
              onGateOpen={() => dispatch({ type: 'DETECTIVE_GATE_OPEN' })}
              onAnswer={(saidLie) => dispatch({ type: 'DETECTIVE_ANSWER', saidLie })}
            />
          )}

          {state.phase === 'resolution' && (
            <ResolutionScreen state={state} onContinue={() => dispatch({ type: 'CONTINUE_AFTER_RESOLUTION' })} />
          )}

          {state.phase === 'purge-announce' && (
            <PurgeScreen state={state} onAck={() => dispatch({ type: 'ACK_PURGE' })} />
          )}
        </>
      )}

      {state.phase === 'awards' && (
        <AwardsScreen state={state} onNewGame={() => dispatch({ type: 'NEW_GAME' })} />
      )}
    </div>
  )
}
