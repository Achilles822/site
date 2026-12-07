export function isBooksEnabled(): boolean {
  const override = process.env.NEXT_PUBLIC_ENABLE_BOOKS
  if (override === "true") return true
  if (override === "false") return false
  return process.env.NODE_ENV !== "production"
}
