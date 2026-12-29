const RANGE =
  /^~?\s*(\d+(?:\.\d+)?)(?:\s*(?:-|–|—|to|a)\s*(\d+(?:\.\d+)?))?\s*(?:person[- ])?(hour|day|week|month|hora|día|semana|mes)(?:e?s)?$/i

/**
 * Reads "3-5 days" (or "3-5 días") as numbers so it can be drawn. Returns null unless every
 * entry is a plain range in the same unit: a partial chart would mislead.
 */
export function readRanges(breakdown) {
  const ranges = breakdown.map(({ effort }) => {
    const match = RANGE.exec(effort.trim())
    if (!match) return null
    const low = Number(match[1])
    return { low, high: Number(match[2] ?? match[1]), unit: match[3].toLowerCase() }
  })
  if (ranges.length < 2 || ranges.some((r) => !r || r.high < r.low || r.unit !== ranges[0].unit)) {
    return null
  }
  return { unit: ranges[0].unit, max: Math.max(...ranges.map((r) => r.high)), ranges }
}

/** Splits "3 to 5 weeks (approx. 15-25 days)" into a headline and its detail. */
export function splitTotal(total) {
  const match = /^([^(]+?)\s*\((.+)\)\.?$/s.exec(total)
  return match ? { headline: match[1], detail: match[2] } : { headline: total, detail: null }
}
