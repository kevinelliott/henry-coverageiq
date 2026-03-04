import type { CoverageData, Gap } from './supabase'

const EARTHQUAKE_STATES = ['CA', 'OR', 'WA', 'AK']

export function runGapAnalysis(
  coverageData: CoverageData,
  state: string,
  homeValue: number
): { gaps: Gap[]; score: number } {
  const gaps: Gap[] = []

  // Critical: Missing Umbrella on high-value home
  if (homeValue > 500000 && !coverageData.has_umbrella) {
    gaps.push({
      severity: 'critical',
      title: 'Missing Umbrella Policy',
      description: `With a home valued at $${homeValue.toLocaleString()}, you have significant asset exposure without an umbrella policy.`,
      recommendation:
        'Add a personal umbrella policy with at least $1M in coverage. Typical cost: $200–$400/year.',
    })
  }

  // Warning: Low liability limit
  if (
    coverageData.liability_limit !== undefined &&
    coverageData.liability_limit < 300000
  ) {
    gaps.push({
      severity: 'warning',
      title: 'Low Liability Limit',
      description: `Current liability limit of $${coverageData.liability_limit.toLocaleString()} is below the recommended $300,000 minimum.`,
      recommendation:
        'Increase liability coverage to at least $300,000 to protect against lawsuits and judgments.',
    })
  }

  // Warning: Low umbrella limit
  if (coverageData.has_umbrella && (coverageData.umbrella_limit ?? 0) < 1000000) {
    gaps.push({
      severity: 'warning',
      title: 'Low Umbrella Limit',
      description: `Umbrella limit of $${(coverageData.umbrella_limit ?? 0).toLocaleString()} is below the recommended $1,000,000.`,
      recommendation:
        'Increase umbrella coverage to at least $1,000,000. The incremental cost is typically minimal.',
    })
  }

  // Warning: No flood insurance
  if (!coverageData.has_flood) {
    gaps.push({
      severity: 'warning',
      title: 'No Flood Insurance',
      description:
        'Standard homeowners policies do not cover flood damage. Even low-risk areas experience flooding.',
      recommendation:
        'Consider a National Flood Insurance Program (NFIP) policy or private flood insurance.',
    })
  }

  // Warning: No earthquake coverage in earthquake-prone states
  if (!coverageData.has_earthquake && EARTHQUAKE_STATES.includes(state?.toUpperCase())) {
    gaps.push({
      severity: 'warning',
      title: 'No Earthquake Coverage',
      description: `${state} is in a high-seismic-risk zone. Standard homeowners policies exclude earthquake damage.`,
      recommendation:
        'Add earthquake insurance through the CEA (CA) or a private insurer.',
    })
  }

  // Warning: Low auto bodily injury
  if (
    coverageData.auto_bodily_injury !== undefined &&
    coverageData.auto_bodily_injury < 100000
  ) {
    gaps.push({
      severity: 'warning',
      title: 'Low Auto BI Limit',
      description: `Auto bodily injury limit of $${coverageData.auto_bodily_injury.toLocaleString()} is below the recommended $100,000.`,
      recommendation:
        'Increase auto bodily injury coverage to at least $100,000/$300,000 to protect against serious accident liability.',
    })
  }

  // Opportunity: No life insurance
  if (!coverageData.life_coverage) {
    gaps.push({
      severity: 'opportunity',
      title: 'No Life Insurance — Cross-Sell',
      description:
        'No life insurance coverage detected. This is a significant protection gap for dependents.',
      recommendation:
        'Discuss term or whole life insurance options. Even a 20-year term policy provides substantial income replacement.',
    })
  }

  // Opportunity: No disability coverage
  if (!coverageData.disability_coverage) {
    gaps.push({
      severity: 'opportunity',
      title: 'No Disability Coverage — Cross-Sell',
      description:
        'No disability income insurance detected. A disability is 3x more likely than premature death during working years.',
      recommendation:
        'Recommend short-term and/or long-term disability coverage to protect earned income.',
    })
  }

  // Score: 100 - (critical*20 + warning*10 + opportunity*5), min 0
  const critical = gaps.filter((g) => g.severity === 'critical').length
  const warning = gaps.filter((g) => g.severity === 'warning').length
  const opportunity = gaps.filter((g) => g.severity === 'opportunity').length
  const score = Math.max(0, 100 - critical * 20 - warning * 10 - opportunity * 5)

  return { gaps, score }
}
