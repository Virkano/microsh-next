/** 异步防抖：同一轮调用共享最终结果，取消时明确拒绝等待者。 */
export class DebounceCancelledError extends Error {
  constructor() {
    super('防抖任务已取消')
    this.name = 'DebounceCancelledError'
  }
}

export function createSmartDebounce<Args extends unknown[], Result>(
  fn: (...args: Args) => Promise<Result> | Result,
  delay: number
) {
  let timer: ReturnType<typeof setTimeout> | undefined
  let args: Args | undefined
  let pending: Array<{ resolve: (value: Result) => void; reject: (error: unknown) => void }> = []
  const run = async (): Promise<Result | undefined> => {
    if (timer) clearTimeout(timer)
    timer = undefined
    const currentArgs = args
    args = undefined
    if (!currentArgs) return undefined
    const awaiting = pending
    pending = []
    try {
      const result = await fn(...currentArgs)
      awaiting.forEach((waiter) => waiter.resolve(result))
      return result
    } catch (error) {
      awaiting.forEach((waiter) => waiter.reject(error))
      throw error
    }
  }
  const debounced = (...nextArgs: Args): Promise<Result> => {
    args = nextArgs
    if (timer) clearTimeout(timer)
    const promise = new Promise<Result>((resolve, reject) => pending.push({ resolve, reject }))
    timer = setTimeout(
      () => {
        void run().catch(() => {})
      },
      Math.max(0, delay)
    )
    return promise
  }
  debounced.cancel = () => {
    if (timer) clearTimeout(timer)
    timer = undefined
    args = undefined
    pending.forEach((waiter) => waiter.reject(new DebounceCancelledError()))
    pending = []
  }
  debounced.flush = run
  return debounced
}
