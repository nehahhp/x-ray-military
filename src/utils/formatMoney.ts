/** Format dollar amounts — compact for large values (charts, hero cards). */
export function formatCompactMoney(value: number): string {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''

  if (abs >= 1_000_000) {
    const m = abs / 1_000_000
    return `${sign}$${m >= 10 ? Math.round(m) : m.toFixed(1).replace(/\.0$/, '')}M`
  }
  if (abs >= 10_000) {
    const k = abs / 1_000
    return `${sign}$${k >= 100 ? Math.round(k) : k.toFixed(0)}k`
  }
  if (abs >= 1_000) {
    const k = abs / 1_000
    return `${sign}$${k.toFixed(1).replace(/\.0$/, '')}k`
  }
  return `${sign}$${Math.round(abs).toLocaleString()}`
}

/** Full precision for tables and tooltips where clarity matters. */
export function formatMoney(value: number): string {
  return (value < 0 ? '-' : '') + '$' + Math.round(Math.abs(value)).toLocaleString()
}

/** Chart Y-axis — avoid repeating "k" on every tick when scale is in thousands. */
export function formatChartAxis(value: number, scale: 'dollars' | 'thousands' | 'millions'): string {
  if (scale === 'millions') return `$${(value / 1_000_000).toFixed(value >= 1_000_000 ? 0 : 1)}M`
  if (scale === 'thousands') return `$${Math.round(value / 1_000)}`
  return formatCompactMoney(value)
}

export function pickChartScale(maxValue: number): 'dollars' | 'thousands' | 'millions' {
  if (maxValue >= 2_000_000) return 'millions'
  if (maxValue >= 20_000) return 'thousands'
  return 'dollars'
}
