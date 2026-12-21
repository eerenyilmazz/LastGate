// Returns a copy of `base` where every string is replaced by the string at the
// same path in `overlay`. Numbers, booleans, keys and array lengths always come
// from `base`, so translations can never change gameplay data.
export function applyText<T>(base: T, overlay: unknown): T {
  if (typeof base === 'string') {
    return (typeof overlay === 'string' ? overlay : base) as T
  }
  if (Array.isArray(base)) {
    const items = Array.isArray(overlay) ? overlay : []
    return base.map((item, i) => applyText(item, items[i])) as T
  }
  if (base !== null && typeof base === 'object') {
    const source = overlay !== null && typeof overlay === 'object' && !Array.isArray(overlay)
      ? (overlay as Record<string, unknown>)
      : {}
    const result: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(base as Record<string, unknown>)) {
      result[key] = applyText(value, source[key])
    }
    return result as T
  }
  return base
}
