import { useEffect, useState } from 'react'
import { CREATURES, CREATURE_INFO, Creature, GameState, Player } from '../../engine/types'
import { handSize } from '../../engine/deck'
import { Action } from '../../engine/reducer'
import { CreatureMark } from '../CreatureIcon'
import { CardBack } from '../Mascot'
import { GameHeader } from '../GameHeader'
import { PileScreen } from '../PileScreen'
import { ResolutionScreen } from '../ResolutionScreen'
import { AwardsScreen } from '../AwardsScreen'

function WaitingScreen({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center animate-rise-in">
        <p className="font-display text-ink text-xl uppercase tracking-tight mb-1">{title}</p>
        {detail && <p className="text-ink-faint text-sm font-body">{detail}</p>}
      </div>
    </div>
  )
}

/**
 * Same content as TurnScreen, but no TapReveal gate — on your own phone
 * there's nobody else at the table to hide it from.
 */
function MyTurnScreen({
  state,
  onRelease,
  onSelectLieCard,
}: {
  state: GameState
  onRelease: () => void
  onSelectLieCard: (card: Creature) => void
}) {
  const active = state.players.find((p) => p.id === state.activePlayerId)!
  const instr = state.currentInstruction!
  const claimInfo = CREATURE_INFO[instr.claim]
  const countWord = instr.count > 1 ? `${instr.count} ${claimInfo.label}s` : claimInfo.label

  if (state.phase === 'turn-hold') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <p className="font-label text-[10px] uppercase tracking-[0.25em] text-ink-faint mb-3">
            Your orders — only your screen shows this
          </p>
          <p
            className={`font-display text-5xl uppercase tracking-tighter mb-1 ${
              instr.truth ? 'text-ink' : 'text-blood'
            }`}
          >
            {instr.truth ? 'Truth' : 'Lie'}
          </p>
          <p className={`font-arabic font-black text-2xl mb-5 ${instr.truth ? 'text-ink-soft' : 'text-blood'}`}>
            {instr.truth ? 'اصدق' : 'اكدب'}
          </p>
          <div className="flex items-center justify-center gap-3 mb-3">
            <CreatureMark creature={instr.claim} px={56} className="text-ink" />
            <div className="text-left leading-none">
              <span className="font-display text-2xl uppercase text-ink block">{countWord}</span>
              <span className="font-arabic text-lg text-ink-soft block">{claimInfo.ar}</span>
            </div>
          </div>
          <p className="text-ink-soft text-sm font-body mb-6">
            {instr.truth
              ? `Play ${instr.count} real ${claimInfo.label}${instr.count > 1 ? 's' : ''}. No tricks this time.`
              : `Play ${instr.count} card${instr.count > 1 ? 's' : ''} that are NOT ${claimInfo.label} — then claim "${countWord}" out loud like you mean it.`}
          </p>
          {state.isDetectiveTurn && (
            <p className="font-label text-[10px] text-blood uppercase tracking-[0.2em] mb-4">
              This one has extra eyes on it
            </p>
          )}
          <button
            onClick={onRelease}
            className="focus-ring w-full bg-ink text-paper font-display uppercase text-sm py-4 border-[3px] border-ink shadow-panel-sm hover:bg-night active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
          >
            {instr.truth ? 'Ready to play' : 'Ready to choose my cards'}
          </button>
        </div>
      </div>
    )
  }

  // turn-select: pick which real cards stand in for the lie
  const remaining = instr.count - instr.playedSoFar.length
  const chosenCounts: Partial<Record<Creature, number>> = {}
  for (const c of instr.playedSoFar) chosenCounts[c] = (chosenCounts[c] ?? 0) + 1
  const options = (Object.keys(active.hand) as Creature[]).filter(
    (c) => c !== instr.claim && active.hand[c] > (chosenCounts[c] ?? 0)
  )

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <p className="font-display text-ink text-center text-xl uppercase tracking-tight mb-1">
          What are you really playing?
        </p>
        <p className="text-ink-faint text-[11px] text-center font-body mb-5">
          {remaining} more card{remaining > 1 ? 's' : ''}, anything except {claimInfo.label}.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {options.map((c) => (
            <button
              key={c}
              onClick={() => onSelectLieCard(c)}
              className="focus-ring bg-paper border-[3px] border-ink shadow-panel-sm py-4 flex flex-col items-center gap-1 hover:bg-blood hover:text-paper group active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
            >
              <CreatureMark creature={c} px={44} className="text-ink group-hover:text-paper" />
              <span className="font-display text-xs uppercase text-ink group-hover:text-paper">
                {CREATURE_INFO[c].label}
              </span>
              <span className="font-label text-[10px] text-ink-faint group-hover:text-paper/70 uppercase tracking-wide">
                you hold {active.hand[c] - (chosenCounts[c] ?? 0)}
              </span>
            </button>
          ))}
        </div>
        {instr.playedSoFar.length > 0 && (
          <p className="text-center font-label text-[10px] text-ink-faint uppercase tracking-widest mt-4">
            chosen so far: {instr.playedSoFar.map((c) => CREATURE_INFO[c].label).join(', ')}
          </p>
        )}
      </div>
    </div>
  )
}

/** Same as DetectiveScreen's judge prompt, no gate — this only ever renders on the Skeptic's own phone. */
function MyDetectiveScreen({ state, onAnswer }: { state: GameState; onAnswer: (saidLie: boolean) => void }) {
  const active = state.players.find((p) => p.id === state.activePlayerId)!
  const claim = state.currentInstruction!.claim
  const claimInfo = CREATURE_INFO[claim]
  const count = state.pile.cards.length

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <p className="font-label text-[10px] uppercase tracking-[0.25em] text-blood mb-2">
          Only you can call this one
        </p>
        <div className="flex items-center justify-center gap-3 mb-3">
          <CreatureMark creature={claim} px={56} className="text-ink" />
          <div className="text-left leading-none">
            <span className="font-display text-xl uppercase text-ink block">{claimInfo.label}</span>
            <span className="font-arabic text-base text-ink-soft block">{claimInfo.ar}</span>
          </div>
        </div>
        <p className="font-body text-ink-soft text-sm mb-6">
          {active.name} just claimed it — pile of {count}.
        </p>
        <h2 className="font-display text-3xl text-ink uppercase tracking-tighter mb-1">Was that a lie?</h2>
        <p className="font-arabic font-black text-2xl text-blood mb-6">ده كدب ولا لأ؟</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onAnswer(true)}
            className="focus-ring bg-blood text-paper font-display uppercase text-base py-7 border-[3px] border-ink shadow-panel-sm hover:bg-blood-bright active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
          >
            Lie
            <span className="block font-arabic text-lg leading-tight">كدب</span>
          </button>
          <button
            onClick={() => onAnswer(false)}
            className="focus-ring bg-night text-paper font-display uppercase text-base py-7 border-[3px] border-ink shadow-panel-sm hover:bg-ink-soft active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
          >
            Truth
            <span className="block font-arabic text-lg leading-tight">صدق</span>
          </button>
        </div>
      </div>
    </div>
  )
}

function ResolutionWaiting({ state, activeName }: { state: GameState; activeName: string }) {
  const res = state.lastResolution
  if (!res) return null
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center animate-rise-in">
        <h2 className="font-display text-3xl uppercase tracking-tighter mb-2 text-ink">{res.headline}</h2>
        <p className="text-ink-soft font-body text-sm mb-6 max-w-sm mx-auto">{res.detail}</p>
        <p className="font-label text-[11px] text-ink-faint uppercase tracking-widest">
          Waiting for {activeName} to continue
        </p>
      </div>
    </div>
  )
}

function MyHandOverlay({ player, onClose }: { player: Player; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 bg-ink/70 flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-paper border-[3px] border-ink shadow-panel p-5 text-center animate-rise-in">
        <CardBack px={56} className="mx-auto mb-4 rotate-[-4deg]" />
        <h2 className="font-display text-ink text-2xl uppercase tracking-tight mb-1">Your hand</h2>
        <p className="text-ink-soft text-sm font-body mb-4">
          Take these from the sorted piles — nobody else should see this screen.
        </p>
        <div className="grid grid-cols-3 gap-3 mb-4">
          {CREATURES.map((c) =>
            player.hand[c] > 0 ? (
              <div key={c} className="flex flex-col items-center gap-1 border-2 border-ink py-2.5">
                <CreatureMark creature={c} px={36} className="text-ink" />
                <span className="font-display text-ink text-sm tabular-nums">×{player.hand[c]}</span>
                <span className="font-arabic text-[11px] text-ink-faint leading-none">{CREATURE_INFO[c].ar}</span>
              </div>
            ) : null
          )}
        </div>
        <p className="font-label text-[11px] text-ink-soft uppercase tracking-widest mb-4">
          {handSize(player.hand)} cards total
        </p>
        <button
          onClick={onClose}
          className="focus-ring w-full bg-ink text-paper font-display uppercase text-sm py-3.5 border-[3px] border-ink shadow-panel-sm hover:bg-night active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
        >
          Got it
        </button>
      </div>
    </div>
  )
}

export function NetGame({
  gameState,
  myGamePlayerId,
  sendAction,
  onLeave,
}: {
  gameState: GameState
  myGamePlayerId: string | null
  sendAction: (action: Action) => void
  onLeave: () => void
}) {
  const isActivePlayer = gameState.activePlayerId === myGamePlayerId
  const isSkeptic = gameState.skepticId === myGamePlayerId
  const active = gameState.players.find((p) => p.id === gameState.activePlayerId)
  const myPlayer = gameState.players.find((p) => p.id === myGamePlayerId) ?? null

  const [showHand, setShowHand] = useState(false)
  const [hasAutoShownHand, setHasAutoShownHand] = useState(false)

  // Show each player their hand once, the moment their own device has a
  // dealt hand to show — this replaces the pass-the-phone DealScreen, which
  // doesn't apply here since every device already only shows its own player.
  useEffect(() => {
    if (myPlayer && !hasAutoShownHand) {
      setShowHand(true)
      setHasAutoShownHand(true)
    }
  }, [myPlayer, hasAutoShownHand])

  // detective-gate only ever existed to hide the "you can call this early"
  // prompt from other people crowded around one shared phone. On separate
  // devices everyone already only sees their own screen, so the Skeptic's
  // device advances past the gate instantly.
  useEffect(() => {
    if (gameState.phase === 'detective-gate' && isSkeptic) {
      sendAction({ type: 'DETECTIVE_GATE_RELEASE' })
    }
  }, [gameState.phase, isSkeptic, sendAction])

  if (gameState.phase === 'awards') {
    return <AwardsScreen state={gameState} onNewGame={onLeave} />
  }

  return (
    <div className="min-h-screen poster-grain">
      <GameHeader
        state={gameState}
        soundEnabled={gameState.soundEnabled}
        onToggleSound={() => sendAction({ type: 'TOGGLE_SOUND' })}
        onUndo={() => {}}
        canUndo={false}
        onQuit={onLeave}
      />

      {(gameState.phase === 'turn-hold' || gameState.phase === 'turn-select') &&
        (isActivePlayer ? (
          <MyTurnScreen
            state={gameState}
            onRelease={() => sendAction({ type: 'TURN_RELEASE' })}
            onSelectLieCard={(card) => sendAction({ type: 'SELECT_LIE_CARD', card })}
          />
        ) : (
          <WaitingScreen title={`Waiting for ${active?.name}`} detail="They're choosing their play." />
        ))}

      {(gameState.phase === 'pile-safe' || gameState.phase === 'pile-open') && (
        <PileScreen
          state={gameState}
          canCall={!isActivePlayer}
          onTimeout={() => {
            // Only the active player's device owns the timeout — otherwise
            // every device in the room would fire it at once.
            if (isActivePlayer) sendAction({ type: 'TIMEOUT_NO_CALL' })
          }}
          onPickCaller={(accuserId) => sendAction({ type: 'PICK_CALLER', accuserId })}
        />
      )}

      {gameState.phase === 'detective-gate' && (
        <WaitingScreen
          title={isSkeptic ? 'Deciding…' : 'Extra eyes on this one'}
          detail={isSkeptic ? undefined : 'Someone at the table has a chance to call it early.'}
        />
      )}

      {gameState.phase === 'detective-prompt' &&
        (isSkeptic ? (
          <MyDetectiveScreen
            state={gameState}
            onAnswer={(saidLie) => sendAction({ type: 'DETECTIVE_ANSWER', saidLie })}
          />
        ) : (
          <WaitingScreen title="Extra eyes on this one" detail="Waiting on the Skeptic's call." />
        ))}

      {gameState.phase === 'resolution' &&
        (isActivePlayer ? (
          <ResolutionScreen
            state={gameState}
            onContinue={() => sendAction({ type: 'CONTINUE_AFTER_RESOLUTION' })}
          />
        ) : (
          <ResolutionWaiting state={gameState} activeName={active?.name ?? ''} />
        ))}

      {myPlayer && (
        <button
          onClick={() => setShowHand(true)}
          className="focus-ring fixed bottom-4 right-4 z-30 bg-ink text-paper font-display uppercase text-xs px-4 py-2.5 border-[3px] border-ink shadow-panel-sm hover:bg-night active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
        >
          My hand
        </button>
      )}

      {showHand && myPlayer && <MyHandOverlay player={myPlayer} onClose={() => setShowHand(false)} />}

      {/* Temporary debug readout — remove once the canCall bug is confirmed fixed. */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-night/90 text-paper text-[10px] font-mono px-2 py-1 leading-tight">
        me={myPlayer?.name ?? 'no match'} myId={myGamePlayerId ?? 'null'} active={active?.name ?? 'none'}{' '}
        activeId={gameState.activePlayerId ?? 'null'} isActivePlayer={String(isActivePlayer)} phase={gameState.phase}
      </div>
    </div>
  )
}
