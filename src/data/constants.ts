/** Centralized financial projection constants — educational assumptions only. */

export const PROJECTION_START_AGE = 18
export const PROJECTION_END_AGE = 80

export const ENLISTED_SERVICE_START_AGE = 18
export const OFFICER_SERVICE_START_AGE = 22
export const RETIREMENT_SERVICE_YEARS = 20

export const DEFAULT_SOCIAL_SECURITY_START_AGE = 67
export const DEFAULT_MEDICARE_START_AGE = 65

/** Illustrative average market return for projections and Monte Carlo mean */
export const INVESTMENT_RETURN = 0.08
/** Illustrative annual return volatility for Monte Carlo */
export const MARKET_VOLATILITY = 0.15
export const MONTE_CARLO_SIMULATIONS = 500

/** Simplified high-3 pension multiplier (educational placeholder) */
export const PENSION_MULTIPLIER = 0.5

/** Default illustrative Social Security monthly benefit at full retirement age */
export const DEFAULT_SOCIAL_SECURITY_MONTHLY = 1800
/** Default illustrative Medicare Part B premium (monthly expense) */
export const DEFAULT_MEDICARE_PREMIUM_MONTHLY = 175

/** Default post-military civilian job income (monthly, illustrative) */
export const DEFAULT_CIVILIAN_JOB_MONTHLY = 4500
export const DEFAULT_PART_TIME_MONTHLY = 2200

export const PENSION_DISCLAIMER =
  'Assumes retirement after 20 years of service. Actual benefits vary by service history, rank, retirement system, and TSP participation.'

export function getDefaultServiceStartAge(careerPath: 'enlisted' | 'officer'): number {
  return careerPath === 'enlisted' ? ENLISTED_SERVICE_START_AGE : OFFICER_SERVICE_START_AGE
}

export function getDefaultPensionStartAge(careerPath: 'enlisted' | 'officer'): number {
  return getDefaultServiceStartAge(careerPath) + RETIREMENT_SERVICE_YEARS
}
