import { useCallback, useRef, useState } from 'react'

export interface Toast {
  id: number
  title: string
  body?: string
  tone: 'info' | 'success' | 'danger' | 'warn'
}

let counter = 0

export function useNotify(enabled: boolean) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const permissionAsked = useRef(false)

  const ensurePermission = useCallback(() => {
    if (permissionAsked.current) return
    permissionAsked.current = true
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {})
    }
  }, [])

  const notify = useCallback(
    (title: string, body?: string, tone: Toast['tone'] = 'info', browserNotify = false) => {
      const id = ++counter
      setToasts((t) => [...t, { id, title, body, tone }])
      window.setTimeout(() => {
        setToasts((t) => t.filter((x) => x.id !== id))
      }, 3800)

      if (navigator.vibrate) {
        navigator.vibrate(tone === 'danger' ? [40, 60, 40] : 20)
      }

      if (browserNotify && enabled && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification(title, { body, icon: '/favicon.svg', silent: true })
        } catch {
          // ignore — some browsers restrict Notification without a service worker
        }
      }
    },
    [enabled]
  )

  const dismiss = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id))
  }, [])

  return { toasts, notify, dismiss, ensurePermission }
}
