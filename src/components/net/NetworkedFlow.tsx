import { useRoom } from '../../net/useRoom'
import { LobbyScreen } from './LobbyScreen'
import { NetGame } from './NetGame'

export function NetworkedFlow({ onExit }: { onExit: () => void }) {
  const room = useRoom()

  if (room.status !== 'in-game' || !room.gameState) {
    return (
      <LobbyScreen
        status={room.status}
        error={room.error}
        roomCode={room.roomCode}
        isHost={room.isHost}
        lobbyPlayers={room.lobbyPlayers}
        onCreate={room.createRoom}
        onJoin={room.joinRoom}
        onStart={room.startGame}
        onBack={() => {
          room.leaveRoom()
          onExit()
        }}
      />
    )
  }

  // Each device only knows its own room-lobby id, not the reducer-generated
  // player id — match by name to find "me" inside the shared game state.
  const myGamePlayer = room.gameState.players.find((p) => p.name === room.myName) ?? null

  return (
    <NetGame
      gameState={room.gameState}
      myGamePlayerId={myGamePlayer?.id ?? null}
      sendAction={room.sendAction}
      onLeave={() => {
        room.leaveRoom()
        onExit()
      }}
    />
  )
}
