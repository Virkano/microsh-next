export function errorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : "操作失败";
}
export function isCancelled(cause: unknown): boolean {
  return cause === "cancel" || cause === "close";
}
