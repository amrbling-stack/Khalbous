import { useCallback, useEffect, useRef, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase, supabaseConfigured } from './supabase'
import { LobbyPlayer, RoomRow, ActionRequest } from './types'
import { Action, gameReducer, initialState } from '../engine/reducer'
import { GameState } from '../engine/types'

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O/1/I ambiguity

function makeRoomCode() {
  let code = ''
  for (let i = 0; i < 5; i++) {
    code += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)]
  }
  return code
}

function makePlayerId() {
  return `net-${Math.random().toString(36).slice(2, 10)}`
}

export type RoomStatus = 'idle' | 'connecting' | 'lobby' | 'in-game' | 'error'

/**
 * Host-authoritative networked play over Supabase Realtime.
 *
 * The host is the only device that ever calls `gameReducer` (dealing and
 * instruction generation use Math.random(), so independent devices can't
 * compute the same state). Guests broadcast `ActionRequest`s; the host
 * applies them and writes the resulting state to the `khalbous_rooms` row,
 * which every device (including the host) is subscribed to via
 * `postgres_changes`.
 */
export function useRoom() {
  const [status, setStatus] = useState<RoomStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [roomCode, setRoomCode] = useState<string | null>(null)
  const [isHost, setIsHost] = useState(false)
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null)
  const [myName, setMyName] = useState<string>('')
  const [lobbyPlayers, setLobbyPlayers] = useState<LobbyPlayer[]>([])
  const [gameState, setGameState] = useState<GameState | null>(null)

  const actionChannelRef = useRef<RealtimeChannel | null>(null)
  const dbChannelRef = useRef<RealtimeChannel | null>(null)
  const isHostRef = useRef(false)
  const roomCodeRef = useRef<string | null>(null)
  const seenRequestIds = useRef<Set<string>>(new Set())

  useEffect(() => {
    isHostRef.current = isHost
  }, [isHost])
  useEffect(() => {
    roomCodeRef.current = roomCode
  }, [roomCode])

  const teardown = useCallback(() => {
    actionChannelRef.current?.unsubscribe()
    dbChannelRef.current?.unsubscribe()
    actionChannelRef.current = null
    dbChannelRef.current = null
  }, [])

  useEffect(() => () => teardown(), [teardown])

  const writeRoom = useCallback(async (patch: Partial<Pick<RoomRow, 'players' | 'game_state'>>) => {
    if (!roomCodeRef.current) return
    const { error: writeError } = await supabase
      .from('khalbous_rooms')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('code', roomCodeRef.current)
    if (writeError) setError(writeError.message)
  }, [])

  const subscribeToRoomRow = useCallback((code: string) => {
    const ch = supabase
      .channel(`room-db-${code}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'khalbous_rooms', filter: `code=eq.${code}` },
        (payload) => {
          const row = payload.new as RoomRow
          setLobbyPlayers(row.players ?? [])
          setGameState(row.game_state ?? null)
          setStatus(row.game_state ? 'in-game' : 'lobby')
        }
      )
      .subscribe()
    dbChannelRef.current = ch
  }, [])

  const subscribeToActions = useCallback(
    (code: string) => {
      const ch = supabase.channel(`room-actions-${code}`, { config: { broadcast: { self: false } } })

      ch.on('broadcast', { event: 'action' }, (msg) => {
        if (!isHostRef.current) return
        const req = msg.payload as ActionRequest
        if (seenRequestIds.current.has(req.requestId)) return
        seenRequestIds.current.add(req.requestId)
        setGameState((prev) => {
          if (!prev) return prev
          const next = gameReducer(prev, req.action)
          writeRoom({ game_state: next })
          return next
        })
      })

      ch.on('broadcast', { event: 'lobby-join' }, (msg) => {
        if (!isHostRef.current) return
        const player = msg.payload as LobbyPlayer
        setLobbyPlayers((prev) => {
          if (prev.some((p) => p.id === player.id)) return prev
          const next = [...prev, player]
          writeRoom({ players: next })
          return next
        })
      })

      ch.subscribe()
      actionChannelRef.current = ch
    },
    [writeRoom]
  )

  const createRoom = useCallback(
    async (hostName: string) => {
      if (!supabaseConfigured) {
        setError('Multiplayer needs Supabase configured for this build — see README-multiplayer.md.')
        setStatus('error')
        return
      }
      if (!hostName.trim()) return

      setError(null)
      setStatus('connecting')
      const code = makeRoomCode()
      const playerId = makePlayerId()
      const host: LobbyPlayer = { id: playerId, name: hostName.trim(), isHost: true }

      const { error: insertError } = await supabase.from('khalbous_rooms').insert({
        code,
        host_id: playerId,
        players: [host],
        game_state: null,
      })
      if (insertError) {
        setError(insertError.message)
        setStatus('error')
        return
      }

      setRoomCode(code)
      setIsHost(true)
      setMyPlayerId(playerId)
      setMyName(host.name)
      setLobbyPlayers([host])
      subscribeToRoomRow(code)
      subscribeToActions(code)
      setStatus('lobby')
    },
    [subscribeToRoomRow, subscribeToActions]
  )

  const joinRoom = useCallback(
    async (codeInput: string, name: string) => {
      if (!supabaseConfigured) {
        setError('Multiplayer needs Supabase configured for this build — see README-multiplayer.md.')
        setStatus('error')
        return
      }
      if (!name.trim() || !codeInput.trim()) return

      setError(null)
      setStatus('connecting')
      const code = codeInput.trim().toUpperCase()

      const { data, error: fetchError } = await supabase
        .from('khalbous_rooms')
        .select('*')
        .eq('code', code)
        .maybeSingle()

      if (fetchError || !data) {
        setError('Room not found. Double-check the code.')
        setStatus('error')
        return
      }
      const row = data as RoomRow
      if (row.game_state) {
        setError('That game has already started.')
        setStatus('error')
        return
      }
      if (row.players.length >= 6) {
        setError('That room is full.')
        setStatus('error')
        return
      }
      if (row.players.some((p) => p.name.trim().toLowerCase() === name.trim().toLowerCase())) {
        setError('Someone in this room already used that name.')
        setStatus('error')
        return
      }

      const playerId = makePlayerId()
      const me: LobbyPlayer = { id: playerId, name: name.trim(), isHost: false }

      setRoomCode(code)
      setIsHost(false)
      setMyPlayerId(playerId)
      setMyName(me.name)
      setLobbyPlayers(row.players)
      subscribeToRoomRow(code)
      subscribeToActions(code)
      setStatus('lobby')

      // Give the broadcast channel a beat to finish subscribing before the
      // host can receive this join.
      setTimeout(() => {
        actionChannelRef.current?.send({ type: 'broadcast', event: 'lobby-join', payload: me })
      }, 300)
    },
    [subscribeToRoomRow, subscribeToActions]
  )

  const startGame = useCallback(
    (names: string[], targetRounds: number) => {
      if (!isHostRef.current || !roomCodeRef.current) return
      const started = gameReducer(gameState ?? initialState(), {
        type: 'START_GAME_NETWORKED',
        names,
        targetRounds,
      })
      setGameState(started)
      writeRoom({ game_state: started })
    },
    [gameState, writeRoom]
  )

  const sendAction = useCallback(
    (action: Action) => {
      if (!roomCodeRef.current || !myPlayerId) return
      if (isHostRef.current) {
        // The host applies its own actions directly instead of round-tripping
        // through its own broadcast channel.
        setGameState((prev) => {
          if (!prev) return prev
          const next = gameReducer(prev, action)
          writeRoom({ game_state: next })
          return next
        })
        return
      }
      const req: ActionRequest = {
        requestId: `${myPlayerId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fromPlayerId: myPlayerId,
        action,
      }
      actionChannelRef.current?.send({ type: 'broadcast', event: 'action', payload: req })
    },
    [myPlayerId, writeRoom]
  )

  const leaveRoom = useCallback(() => {
    teardown()
    setStatus('idle')
    setRoomCode(null)
    setIsHost(false)
    setMyPlayerId(null)
    setMyName('')
    setLobbyPlayers([])
    setGameState(null)
    setError(null)
  }, [teardown])

  return {
    status,
    error,
    roomCode,
    isHost,
    myPlayerId,
    myName,
    lobbyPlayers,
    gameState,
    createRoom,
    joinRoom,
    startGame,
    sendAction,
    leaveRoom,
  }
}
