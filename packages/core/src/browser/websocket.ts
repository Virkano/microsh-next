export interface WebSocketClientOptions {
  url: string
  onMessage: (event: MessageEvent) => void
  onOpen?: () => void
  onError?: (event: Event) => void
  reconnectDelay?: number
  maxReconnectAttempts?: number
  pingInterval?: number
  pingMessage?: string
  createSocket?: (url: string) => WebSocket
}

/** 每个应用独立持有连接，卸载时调用 close，避免上游全局单例串用会话。 */
export function createWebSocketClient(options: WebSocketClientOptions) {
  let socket: WebSocket | undefined
  let retryTimer: ReturnType<typeof setTimeout> | undefined
  let pingTimer: ReturnType<typeof setInterval> | undefined
  let attempts = 0
  let stopped = true
  const queue: Array<string | ArrayBufferLike | Blob | ArrayBufferView> = []
  const factory = options.createSocket ?? ((url) => new WebSocket(url))
  const clearTimers = () => {
    if (retryTimer) clearTimeout(retryTimer)
    if (pingTimer) clearInterval(pingTimer)
    retryTimer = undefined
    pingTimer = undefined
  }
  const connect = () => {
    if (!stopped && socket && socket.readyState <= WebSocket.OPEN) return
    stopped = false
    clearTimers()
    socket = factory(options.url)
    socket.onopen = () => {
      attempts = 0
      options.onOpen?.()
      while (queue.length && socket?.readyState === WebSocket.OPEN) socket.send(queue.shift()!)
      if (options.pingInterval && options.pingInterval > 0) {
        pingTimer = setInterval(() => {
          if (socket?.readyState === WebSocket.OPEN) socket.send(options.pingMessage ?? 'ping')
        }, options.pingInterval)
      }
    }
    socket.onmessage = options.onMessage
    socket.onerror = (event) => options.onError?.(event)
    socket.onclose = () => {
      if (pingTimer) clearInterval(pingTimer)
      pingTimer = undefined
      socket = undefined
      if (stopped || attempts >= (options.maxReconnectAttempts ?? 10)) return
      attempts++
      retryTimer = setTimeout(connect, Math.max(0, options.reconnectDelay ?? 3_000))
    }
  }
  return {
    connect,
    send(data: string | ArrayBufferLike | Blob | ArrayBufferView): void {
      if (socket?.readyState === WebSocket.OPEN) socket.send(data)
      else queue.push(data)
    },
    close(): void {
      stopped = true
      clearTimers()
      queue.length = 0
      socket?.close(1000, 'Application unmounted')
      socket = undefined
    },
    get readyState(): number {
      return socket?.readyState ?? WebSocket.CLOSED
    }
  }
}
