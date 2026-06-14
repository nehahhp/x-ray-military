/** Apply annual cashflow to cash reserves (emergency fund) then investments. */
export function applyWealthAllocation(
  cashReserves: number,
  investedBalance: number,
  annualNetCash: number,
  annualTsp: number,
  emergencyFundTarget: number,
): { cashReserves: number; investedBalance: number } {
  let cash = cashReserves
  let invested = investedBalance

  invested += annualTsp

  if (annualNetCash > 0) {
    const roomInCash = Math.max(0, emergencyFundTarget - cash)
    const toCash = Math.min(annualNetCash, roomInCash)
    cash += toCash
    invested += annualNetCash - toCash
  } else if (annualNetCash < 0) {
    const deficit = -annualNetCash
    const fromCash = Math.min(cash, deficit)
    cash -= fromCash
    invested -= deficit - fromCash
  }

  return { cashReserves: cash, investedBalance: invested }
}

export function totalNetWorth(cashReserves: number, investedBalance: number): number {
  return cashReserves + investedBalance
}
