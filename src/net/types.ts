import { GameState } from '../engine/types'
import { Action } from '../engine/reducer'

export interface LobbyPlayer {
  id: string
  name: string
  isHost: boolean
}

/** Row shape of the `khalbous_rooms` table (see README-multiplayer.md for the schema). */
export interface RoomRow {
  code: string
  host_id: string
  players: LobbyPlayer[]
  game_state: GameState | null
  updated_at: string
}

/** Broadcast payload a guest sends when it wants the host to apply a reducer action. */
export interface ActionRequest {
  requestId: string
  fromPlayerId: string
  action: Action
}
