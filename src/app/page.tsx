'use client'

import { useState, useEffect, useCallback } from 'react'

// ============================================================================
// TYPES
// ============================================================================

type CoverageCategory = 'auto' | 'home' | 'life' | 'health' | 'umbrella' | 'disability'

interface CoverageItem {
  id: string
  category: CoverageCategory
  name: string
  description: string
  hasIt: boolean | null // null = not reviewed, true = has, false = missing
  currentLimit?: string
  recommendedLimit: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  riskExposure: string // dollar estimate if missing
  commonGap: boolean // is this frequently missed?
}

interface LifeEvent {
  id: string
  name: string
  icon: string
  triggers: { category: CoverageCategory; items: string[] }[]
}

interface Client {
  id: string
  name: string
  email: string
  phone: string
  age: number
  maritalStatus: 'single' | 'married' | 'divorced' | 'widowed'
  dependents: number
  homeowner: boolean
  vehicles: number
  annualIncome: string
  lifeEvents: string[]
  coverageItems: CoverageItem[]
  notes: string
  createdAt: string
  lastReview: string | null
  overallScore: number | null
  overallGrade: string | null
}

// ============================================================================
// COVERAGE TEMPLATES BY CATEGORY
// ============================================================================

const COVERAGE_TEMPLATES: Record<CoverageCategory, Omit<CoverageItem, 'id' | 'hasIt' | 'currentLimit'>[]> = {
  auto: [
    { category: 'auto', name: 'Liability - Bodily Injury', description: 'Covers injuries you cause to others', recommendedLimit: '$250K/$500K', priority: 'critical', riskExposure: '$250,000+', commonGap: false },
    { category: 'auto', name: 'Liability - Property Damage', description: 'Covers damage you cause to others\' property', recommendedLimit: '$100K', priority: 'critical', riskExposure: '$100,000+', commonGap: false },
    { category: 'auto', name: 'Uninsured/Underinsured Motorist', description: 'Protects you if hit by someone without adequate insurance', recommendedLimit: '$250K/$500K', priority: 'critical', riskExposure: '$250,000+', commonGap: true },
    { category: 'auto', name: 'Collision Coverage', description: 'Covers damage to your car in an accident', recommendedLimit: 'ACV with $500 deductible', priority: 'high', riskExposure: '$15,000-$50,000', commonGap: false },
    { category: 'auto', name: 'Comprehensive Coverage', description: 'Covers theft, weather, vandalism, animal strikes', recommendedLimit: 'ACV with $500 deductible', priority: 'high', riskExposure: '$15,000-$50,000', commonGap: false },
    { category: 'auto', name: 'Rental Car Reimbursement', description: 'Pays for rental while your car is being repaired', recommendedLimit: '$50/day, 30 days', priority: 'medium', riskExposure: '$1,500', commonGap: true },
    { category: 'auto', name: 'Roadside Assistance', description: 'Towing, lockout, flat tire, battery jump', recommendedLimit: 'Included', priority: 'low', riskExposure: '$500', commonGap: true },
    { category: 'auto', name: 'Gap Insurance', description: 'Covers difference between ACV and loan balance if totaled', recommendedLimit: 'If owing more than value', priority: 'high', riskExposure: '$5,000-$15,000', commonGap: true },
    { category: 'auto', name: 'Medical Payments (MedPay)', description: 'Covers medical bills for you/passengers regardless of fault', recommendedLimit: '$10,000', priority: 'medium', riskExposure: '$10,000', commonGap: true },
  ],
  home: [
    { category: 'home', name: 'Dwelling Coverage', description: 'Covers cost to rebuild your home', recommendedLimit: 'Full replacement cost', priority: 'critical', riskExposure: '$200,000-$500,000+', commonGap: false },
    { category: 'home', name: 'Personal Property', description: 'Covers belongings inside your home', recommendedLimit: '50-70% of dwelling', priority: 'critical', riskExposure: '$50,000-$200,000', commonGap: false },
    { category: 'home', name: 'Liability Coverage', description: 'If someone is injured on your property', recommendedLimit: '$300K-$500K', priority: 'critical', riskExposure: '$300,000+', commonGap: false },
    { category: 'home', name: 'Loss of Use / ALE', description: 'Living expenses if home is uninhabitable', recommendedLimit: '20% of dwelling', priority: 'high', riskExposure: '$30,000-$60,000', commonGap: false },
    { category: 'home', name: 'Water Backup / Sump Overflow', description: 'Covers damage from backed-up drains or sump failure', recommendedLimit: '$10,000-$25,000', priority: 'high', riskExposure: '$10,000-$50,000', commonGap: true },
    { category: 'home', name: 'Scheduled Personal Property', description: 'Rider for high-value items (jewelry, art, electronics)', recommendedLimit: 'Appraised value', priority: 'medium', riskExposure: '$5,000-$50,000', commonGap: true },
    { category: 'home', name: 'Flood Insurance (NFIP/Private)', description: 'Standard policies EXCLUDE flood damage', recommendedLimit: '$250K dwelling + $100K contents', priority: 'critical', riskExposure: '$100,000-$300,000', commonGap: true },
    { category: 'home', name: 'Earthquake Coverage', description: 'Standard policies EXCLUDE earthquake damage', recommendedLimit: 'Dwelling replacement cost', priority: 'high', riskExposure: '$100,000-$500,000', commonGap: true },
    { category: 'home', name: 'Identity Theft Protection', description: 'Covers costs of identity restoration', recommendedLimit: '$25,000', priority: 'low', riskExposure: '$5,000-$25,000', commonGap: true },
    { category: 'home', name: 'Home Business Rider', description: 'Coverage for home-based business equipment/liability', recommendedLimit: '$10,000-$25,000', priority: 'medium', riskExposure: '$10,000-$50,000', commonGap: true },
  ],
  life: [
    { category: 'life', name: 'Term Life Insurance', description: 'Fixed-term coverage for income replacement', recommendedLimit: '10-12x annual income', priority: 'critical', riskExposure: 'Family financial devastation', commonGap: false },
    { category: 'life', name: 'Whole/Universal Life', description: 'Permanent coverage with cash value', recommendedLimit: 'Estate planning needs', priority: 'medium', riskExposure: 'Varies', commonGap: false },
    { category: 'life', name: 'Spouse Coverage', description: 'Life insurance for non-working or lower-earning spouse', recommendedLimit: '$250K-$500K minimum', priority: 'high', riskExposure: '$250,000+', commonGap: true },
    { category: 'life', name: 'Child Coverage / Rider', description: 'Small policy guaranteeing future insurability', recommendedLimit: '$10K-$25K', priority: 'low', riskExposure: 'Future insurability', commonGap: true },
    { category: 'life', name: 'AD&D (Accidental Death)', description: 'Additional payout for accidental death/dismemberment', recommendedLimit: 'Match term policy', priority: 'medium', riskExposure: '$100,000+', commonGap: true },
  ],
  health: [
    { category: 'health', name: 'Major Medical / ACA Plan', description: 'Primary health insurance', recommendedLimit: 'Full coverage', priority: 'critical', riskExposure: '$100,000+', commonGap: false },
    { category: 'health', name: 'Dental Insurance', description: 'Preventive, basic, and major dental', recommendedLimit: '$1,500-$2,500 annual max', priority: 'medium', riskExposure: '$5,000-$15,000', commonGap: true },
    { category: 'health', name: 'Vision Insurance', description: 'Eye exams, glasses, contacts', recommendedLimit: 'Full coverage', priority: 'low', riskExposure: '$1,000-$3,000', commonGap: true },
    { category: 'health', name: 'HSA / FSA', description: 'Tax-advantaged health savings', recommendedLimit: 'Max contribution', priority: 'medium', riskExposure: 'Tax savings lost', commonGap: true },
    { category: 'health', name: 'Critical Illness', description: 'Lump sum for cancer, heart attack, stroke diagnosis', recommendedLimit: '$25,000-$100,000', priority: 'high', riskExposure: '$50,000+', commonGap: true },
    { category: 'health', name: 'Long-Term Care', description: 'Covers nursing home, assisted living, in-home care', recommendedLimit: '$150-$300/day, 3-5 year benefit', priority: 'high', riskExposure: '$100,000-$500,000+', commonGap: true },
  ],
  umbrella: [
    { category: 'umbrella', name: 'Personal Umbrella Policy', description: 'Extra liability above auto+home limits', recommendedLimit: '$1M-$5M', priority: 'critical', riskExposure: '$1,000,000+', commonGap: true },
    { category: 'umbrella', name: 'Umbrella - Uninsured Motorist', description: 'Extended UM coverage under umbrella', recommendedLimit: 'Match umbrella limit', priority: 'high', riskExposure: '$500,000+', commonGap: true },
  ],
  disability: [
    { category: 'disability', name: 'Short-Term Disability', description: 'Replaces income for 3-6 months of disability', recommendedLimit: '60-70% of income', priority: 'high', riskExposure: '$20,000-$60,000', commonGap: true },
    { category: 'disability', name: 'Long-Term Disability', description: 'Replaces income for years of disability', recommendedLimit: '60-70% of income', priority: 'critical', riskExposure: '$500,000+', commonGap: true },
    { category: 'disability', name: 'Own-Occupation Definition', description: 'Ensures policy pays if you can\'t do YOUR job, not just any job', recommendedLimit: 'Own-occupation rider', priority: 'high', riskExposure: 'Claim denial risk', commonGap: true },
  ],
}

const CATEGORY_INFO: Record<CoverageCategory, { label: string; icon: string; color: string }> = {
  auto: { label: 'Auto', icon: '🚗', color: '#3b82f6' },
  home: { label: 'Home', icon: '🏠', color: '#10b981' },
  life: { label: 'Life', icon: '💚', color: '#8b5cf6' },
  health: { label: 'Health', icon: '🏥', color: '#ef4444' },
  umbrella: { label: 'Umbrella', icon: '☂️', color: '#f59e0b' },
  disability: { label: 'Disability', icon: '🛡️', color: '#6366f1' },
}

const LIFE_EVENTS: LifeEvent[] = [
  { id: 'new-baby', name: 'New Baby', icon: '👶', triggers: [
    { category: 'life', items: ['Term Life Insurance', 'Spouse Coverage'] },
    { category: 'health', items: ['Major Medical / ACA Plan'] },
    { category: 'disability', items: ['Long-Term Disability'] },
  ]},
  { id: 'marriage', name: 'Got Married', icon: '💍', triggers: [
    { category: 'life', items: ['Term Life Insurance', 'Spouse Coverage'] },
    { category: 'home', items: ['Personal Property', 'Scheduled Personal Property'] },
    { category: 'umbrella', items: ['Personal Umbrella Policy'] },
  ]},
  { id: 'home-purchase', name: 'Bought a Home', icon: '🏡', triggers: [
    { category: 'home', items: ['Dwelling Coverage', 'Flood Insurance (NFIP/Private)', 'Water Backup / Sump Overflow'] },
    { category: 'umbrella', items: ['Personal Umbrella Policy'] },
  ]},
  { id: 'new-car', name: 'New Vehicle', icon: '🚙', triggers: [
    { category: 'auto', items: ['Gap Insurance', 'Collision Coverage', 'Comprehensive Coverage'] },
  ]},
  { id: 'new-job', name: 'Career Change', icon: '💼', triggers: [
    { category: 'health', items: ['Major Medical / ACA Plan', 'HSA / FSA'] },
    { category: 'disability', items: ['Long-Term Disability', 'Short-Term Disability'] },
    { category: 'life', items: ['Term Life Insurance'] },
  ]},
  { id: 'retirement', name: 'Approaching Retirement', icon: '🌅', triggers: [
    { category: 'health', items: ['Long-Term Care', 'Critical Illness'] },
    { category: 'life', items: ['Whole/Universal Life'] },
  ]},
  { id: 'business', name: 'Started a Business', icon: '🏢', triggers: [
    { category: 'home', items: ['Home Business Rider'] },
    { category: 'umbrella', items: ['Personal Umbrella Policy'] },
    { category: 'disability', items: ['Own-Occupation Definition'] },
  ]},
  { id: 'divorce', name: 'Divorce', icon: '📋', triggers: [
    { category: 'life', items: ['Term Life Insurance'] },
    { category: 'auto', items: ['Liability - Bodily Injury'] },
    { category: 'home', items: ['Dwelling Coverage'] },
  ]},
]

// ============================================================================
// SCORING ENGINE
// ============================================================================

function calculateScore(items: CoverageItem[]): { score: number; grade: string; gaps: CoverageItem[]; strengths: CoverageItem[]; criticalMissing: CoverageItem[]; totalExposure: string; recommendations: string[] } {
  const reviewed = items.filter(i => i.hasIt !== null)
  if (reviewed.length === 0) return { score: 0, grade: 'N/A', gaps: [], strengths: [], criticalMissing: [], totalExposure: '$0', recommendations: ['Start reviewing coverage items to get your score.'] }

  const covered = reviewed.filter(i => i.hasIt === true)
  const missing = reviewed.filter(i => i.hasIt === false)
  const criticalMissing = missing.filter(i => i.priority === 'critical')
  const highMissing = missing.filter(i => i.priority === 'high')

  // Weighted scoring
  const weights = { critical: 25, high: 15, medium: 8, low: 4 }
  let maxPoints = 0
  let earnedPoints = 0
  reviewed.forEach(item => {
    const w = weights[item.priority]
    maxPoints += w
    if (item.hasIt) earnedPoints += w
  })

  const rawScore = maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0

  // Penalty for critical gaps
  const criticalPenalty = criticalMissing.length * 8
  const score = Math.max(0, Math.min(100, rawScore - criticalPenalty))

  const grade = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F'

  // Parse exposure amounts
  let totalExposureNum = 0
  missing.forEach(item => {
    const match = item.riskExposure.match(/\$([\d,]+)/)
    if (match) totalExposureNum += parseInt(match[1].replace(/,/g, ''))
  })

  const recommendations: string[] = []
  if (criticalMissing.length > 0) recommendations.push(`⚠️ ${criticalMissing.length} CRITICAL coverage gap${criticalMissing.length > 1 ? 's' : ''} — address immediately`)
  if (highMissing.length > 0) recommendations.push(`🔶 ${highMissing.length} high-priority gap${highMissing.length > 1 ? 's' : ''} to review`)
  
  const commonGaps = missing.filter(i => i.commonGap)
  if (commonGaps.length > 0) recommendations.push(`💡 ${commonGaps.length} commonly-missed coverage${commonGaps.length > 1 ? 's' : ''} — these are the ones most people don't know they need`)
  
  const categories = [...new Set(missing.map(i => i.category))]
  if (categories.length >= 3) recommendations.push(`📊 Gaps spread across ${categories.length} categories — consider a comprehensive review`)

  const umbrellaItem = items.find(i => i.name === 'Personal Umbrella Policy')
  if (umbrellaItem?.hasIt === false && covered.length > 5) recommendations.push('☂️ With multiple policies, an umbrella policy is strongly recommended for liability protection')

  return {
    score,
    grade,
    gaps: missing,
    strengths: covered,
    criticalMissing,
    totalExposure: `$${totalExposureNum.toLocaleString()}+`,
    recommendations,
  }
}

function getCrossSellOpportunities(client: Client): { category: CoverageCategory; item: string; reason: string }[] {
  const opportunities: { category: CoverageCategory; item: string; reason: string }[] = []
  const items = client.coverageItems

  // Life event triggers
  client.lifeEvents.forEach(eventId => {
    const event = LIFE_EVENTS.find(e => e.id === eventId)
    if (!event) return
    event.triggers.forEach(trigger => {
      trigger.items.forEach(itemName => {
        const item = items.find(i => i.name === itemName)
        if (item && item.hasIt === false) {
          opportunities.push({
            category: trigger.category,
            item: itemName,
            reason: `Triggered by: ${event.name}`,
          })
        }
      })
    })
  })

  // Income-based triggers
  const income = parseInt(client.annualIncome.replace(/[^0-9]/g, '')) || 0
  if (income > 100000) {
    const umbrella = items.find(i => i.name === 'Personal Umbrella Policy')
    if (umbrella?.hasIt !== true) {
      opportunities.push({ category: 'umbrella', item: 'Personal Umbrella Policy', reason: `Income over $100K increases lawsuit target risk` })
    }
  }

  // Dependent triggers
  if (client.dependents > 0) {
    const term = items.find(i => i.name === 'Term Life Insurance')
    if (term?.hasIt !== true) {
      opportunities.push({ category: 'life', item: 'Term Life Insurance', reason: `${client.dependents} dependent${client.dependents > 1 ? 's' : ''} rely on your income` })
    }
    const ltd = items.find(i => i.name === 'Long-Term Disability')
    if (ltd?.hasIt !== true) {
      opportunities.push({ category: 'disability', item: 'Long-Term Disability', reason: `Protect income for dependents if you can't work` })
    }
  }

  // Age-based triggers
  if (client.age >= 50) {
    const ltc = items.find(i => i.name === 'Long-Term Care')
    if (ltc?.hasIt !== true) {
      opportunities.push({ category: 'health', item: 'Long-Term Care', reason: `Age ${client.age} — LTC premiums increase significantly after 55` })
    }
  }

  // Homeowner triggers
  if (client.homeowner) {
    const flood = items.find(i => i.name === 'Flood Insurance (NFIP/Private)')
    if (flood?.hasIt !== true) {
      opportunities.push({ category: 'home', item: 'Flood Insurance', reason: `Homeowner without flood — standard HO policy excludes flood damage` })
    }
  }

  // Deduplicate
  const seen = new Set<string>()
  return opportunities.filter(o => {
    const key = `${o.category}-${o.item}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

// ============================================================================
// REPORT GENERATOR
// ============================================================================

function generateReport(client: Client): string {
  const analysis = calculateScore(client.coverageItems)
  const crossSell = getCrossSellOpportunities(client)
  const now = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  const categories = Object.keys(CATEGORY_INFO) as CoverageCategory[]

  let report = `
╔══════════════════════════════════════════════════════════════╗
║              COVERAGE GAP ANALYSIS REPORT                    ║
╚══════════════════════════════════════════════════════════════╝

Prepared for: ${client.name}
Date: ${now}
Agent: [Your Name]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

OVERALL COVERAGE SCORE

  Score: ${analysis.score}/100 (Grade: ${analysis.grade})
  
  Total Risk Exposure from Gaps: ${analysis.totalExposure}
  Critical Gaps: ${analysis.criticalMissing.length}
  Total Gaps: ${analysis.gaps.length}
  Coverages in Place: ${analysis.strengths.length}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CLIENT PROFILE

  Age: ${client.age}
  Marital Status: ${client.maritalStatus}
  Dependents: ${client.dependents}
  Homeowner: ${client.homeowner ? 'Yes' : 'No'}
  Vehicles: ${client.vehicles}
  Annual Income: ${client.annualIncome}
  Life Events: ${client.lifeEvents.length > 0 ? client.lifeEvents.map(e => LIFE_EVENTS.find(le => le.id === e)?.name || e).join(', ') : 'None reported'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

COVERAGE ANALYSIS BY CATEGORY
`

  categories.forEach(cat => {
    const info = CATEGORY_INFO[cat]
    const catItems = client.coverageItems.filter(i => i.category === cat)
    const reviewed = catItems.filter(i => i.hasIt !== null)
    if (reviewed.length === 0) return

    const covered = reviewed.filter(i => i.hasIt === true)
    const missing = reviewed.filter(i => i.hasIt === false)

    report += `
  ${info.icon} ${info.label.toUpperCase()}
  ${'─'.repeat(50)}
  Reviewed: ${reviewed.length} | Covered: ${covered.length} | Gaps: ${missing.length}
`

    if (covered.length > 0) {
      report += `\n  ✅ IN PLACE:\n`
      covered.forEach(item => {
        report += `     • ${item.name}${item.currentLimit ? ` (Current: ${item.currentLimit})` : ''}\n`
        if (item.currentLimit && item.currentLimit !== item.recommendedLimit) {
          report += `       → Recommended: ${item.recommendedLimit}\n`
        }
      })
    }

    if (missing.length > 0) {
      report += `\n  ❌ GAPS:\n`
      missing.forEach(item => {
        const priorityLabel = item.priority === 'critical' ? '🔴 CRITICAL' : item.priority === 'high' ? '🟠 HIGH' : item.priority === 'medium' ? '🟡 MEDIUM' : '🟢 LOW'
        report += `     • ${item.name} [${priorityLabel}]\n`
        report += `       ${item.description}\n`
        report += `       Risk Exposure: ${item.riskExposure}\n`
        report += `       Recommended: ${item.recommendedLimit}\n`
      })
    }
  })

  if (analysis.recommendations.length > 0) {
    report += `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

KEY RECOMMENDATIONS
`
    analysis.recommendations.forEach((rec, i) => {
      report += `  ${i + 1}. ${rec}\n`
    })
  }

  if (crossSell.length > 0) {
    report += `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

LIFE EVENT RECOMMENDATIONS

  Based on ${client.name}'s life events and profile, the following
  coverages should be prioritized:
`
    crossSell.forEach(opp => {
      report += `\n  → ${CATEGORY_INFO[opp.category].icon} ${opp.item}\n`
      report += `    Reason: ${opp.reason}\n`
    })
  }

  if (client.notes) {
    report += `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

AGENT NOTES

  ${client.notes}
`
  }

  report += `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  This report is for informational purposes only and does not
  constitute insurance advice. Coverage recommendations should
  be reviewed with a licensed insurance professional.

  Generated by CoverageIQ — coverageiq.com
  © ${new Date().getFullYear()} CoverageIQ. All rights reserved.
`

  return report
}

// ============================================================================
// COMPONENTS
// ============================================================================

function ScoreGauge({ score, grade, size = 'large' }: { score: number; grade: string; size?: 'large' | 'small' }) {
  const color = score >= 90 ? '#10b981' : score >= 80 ? '#3b82f6' : score >= 70 ? '#f59e0b' : score >= 60 ? '#f97316' : '#ef4444'
  const radius = size === 'large' ? 80 : 40
  const strokeWidth = size === 'large' ? 12 : 8
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (score / 100) * circumference

  return (
    <div className="flex flex-col items-center">
      <svg width={(radius + strokeWidth) * 2} height={(radius + strokeWidth) * 2} className="transform -rotate-90">
        <circle cx={radius + strokeWidth} cy={radius + strokeWidth} r={radius} fill="none" stroke="#1e293b" strokeWidth={strokeWidth} />
        <circle cx={radius + strokeWidth} cy={radius + strokeWidth} r={radius} fill="none" stroke={color} strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={dashOffset} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
      </svg>
      <div className="absolute flex flex-col items-center justify-center" style={{ width: (radius + strokeWidth) * 2, height: (radius + strokeWidth) * 2 }}>
        <span className={`font-bold ${size === 'large' ? 'text-4xl' : 'text-xl'}`} style={{ color }}>{grade}</span>
        <span className={`text-slate-400 ${size === 'large' ? 'text-lg' : 'text-sm'}`}>{score}/100</span>
      </div>
    </div>
  )
}

function PriorityBadge({ priority }: { priority: string }) {
  const colors = {
    critical: 'bg-red-500/20 text-red-400 border-red-500/30',
    high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    low: 'bg-green-500/20 text-green-400 border-green-500/30',
  }
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium border ${colors[priority as keyof typeof colors] || colors.low}`}>
      {priority.toUpperCase()}
    </span>
  )
}

// ============================================================================
// AUTH GATE
// ============================================================================

function AuthGate({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isAuth, setIsAuth] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const auth = localStorage.getItem('coverageiq_auth')
    if (auth) setIsAuth(true)
  }, [])

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) { setError('Email and password required'); return }
    if (password.length < 6) { setError('Password must be 6+ characters'); return }
    localStorage.setItem('coverageiq_auth', JSON.stringify({ email }))
    setIsAuth(true)
  }

  if (isAuth) return <>{children}</>

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-3xl mb-2">🛡️</div>
          <h1 className="text-2xl font-bold text-white">CoverageIQ</h1>
          <p className="text-slate-400 text-sm mt-1">{isSignUp ? 'Create your account' : 'Sign in to your dashboard'}</p>
        </div>
        {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-2 rounded mb-4 text-sm">{error}</div>}
        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="text-slate-400 text-sm">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white mt-1 focus:outline-none focus:border-blue-500" placeholder="you@agency.com" />
          </div>
          <div>
            <label className="text-slate-400 text-sm">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white mt-1 focus:outline-none focus:border-blue-500" placeholder="••••••••" />
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium transition">{isSignUp ? 'Create Account' : 'Sign In'}</button>
        </form>
        <p className="text-center text-slate-500 text-sm mt-4">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button onClick={() => { setIsSignUp(!isSignUp); setError('') }} className="text-blue-400 hover:text-blue-300">{isSignUp ? 'Sign in' : 'Sign up'}</button>
        </p>
      </div>
    </div>
  )
}

// ============================================================================
// DASHBOARD
// ============================================================================

function Dashboard() {
  const [clients, setClients] = useState<Client[]>([])
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [view, setView] = useState<'clients' | 'review' | 'report'>('clients')
  const [showNewClient, setShowNewClient] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('coverageiq_clients')
    if (saved) {
      setClients(JSON.parse(saved))
    }
  }, [])

  const saveClients = useCallback((updated: Client[]) => {
    setClients(updated)
    localStorage.setItem('coverageiq_clients', JSON.stringify(updated))
  }, [])

  const createClient = (data: Partial<Client>) => {
    const allItems: CoverageItem[] = []
    const categories = Object.keys(COVERAGE_TEMPLATES) as CoverageCategory[]
    categories.forEach(cat => {
      COVERAGE_TEMPLATES[cat].forEach((template, i) => {
        allItems.push({
          ...template,
          id: `${cat}-${i}`,
          hasIt: null,
          currentLimit: undefined,
        })
      })
    })

    const newClient: Client = {
      id: Date.now().toString(),
      name: data.name || '',
      email: data.email || '',
      phone: data.phone || '',
      age: data.age || 35,
      maritalStatus: data.maritalStatus || 'single',
      dependents: data.dependents || 0,
      homeowner: data.homeowner || false,
      vehicles: data.vehicles || 1,
      annualIncome: data.annualIncome || '$50,000',
      lifeEvents: data.lifeEvents || [],
      coverageItems: allItems,
      notes: '',
      createdAt: new Date().toISOString(),
      lastReview: null,
      overallScore: null,
      overallGrade: null,
    }

    const updated = [...clients, newClient]
    saveClients(updated)
    setSelectedClient(newClient)
    setShowNewClient(false)
    setView('review')
  }

  const updateClient = (updated: Client) => {
    const analysis = calculateScore(updated.coverageItems)
    updated.overallScore = analysis.score
    updated.overallGrade = analysis.grade
    updated.lastReview = new Date().toISOString()
    const newClients = clients.map(c => c.id === updated.id ? updated : c)
    saveClients(newClients)
    setSelectedClient(updated)
  }

  const deleteClient = (id: string) => {
    if (!confirm('Delete this client and all their data?')) return
    const updated = clients.filter(c => c.id !== id)
    saveClients(updated)
    if (selectedClient?.id === id) {
      setSelectedClient(null)
      setView('clients')
    }
  }

  const downloadReport = (client: Client) => {
    const report = generateReport(client)
    const blob = new Blob([report], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `CoverageIQ-${client.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const printReport = (client: Client) => {
    const analysis = calculateScore(client.coverageItems)
    const crossSell = getCrossSellOpportunities(client)
    const categories = Object.keys(CATEGORY_INFO) as CoverageCategory[]

    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    printWindow.document.write(`<!DOCTYPE html><html><head><title>Coverage Gap Analysis - ${client.name}</title><style>
      @media print { @page { margin: 0.75in; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
      body { font-family: Georgia, serif; color: #1a1a1a; max-width: 800px; margin: 0 auto; padding: 40px; line-height: 1.6; }
      h1 { font-size: 28px; text-align: center; margin-bottom: 4px; color: #1e40af; }
      h2 { font-size: 20px; border-bottom: 2px solid #1e40af; padding-bottom: 4px; margin-top: 32px; color: #1e40af; }
      h3 { font-size: 16px; margin-top: 20px; }
      .subtitle { text-align: center; color: #666; font-size: 14px; margin-bottom: 30px; }
      .score-box { text-align: center; background: #f0f4ff; border: 2px solid #1e40af; border-radius: 12px; padding: 24px; margin: 24px 0; }
      .score-big { font-size: 64px; font-weight: bold; color: ${analysis.score >= 80 ? '#059669' : analysis.score >= 60 ? '#d97706' : '#dc2626'}; }
      .score-label { font-size: 18px; color: #666; }
      .exposure-box { background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 16px; margin: 16px 0; }
      .exposure-big { font-size: 32px; font-weight: bold; color: #dc2626; }
      .profile-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; }
      .profile-item { font-size: 14px; }
      .profile-label { color: #666; }
      .gap { background: #fff5f5; border-left: 4px solid #ef4444; padding: 12px 16px; margin: 8px 0; border-radius: 0 8px 8px 0; }
      .covered { background: #f0fdf4; border-left: 4px solid #22c55e; padding: 12px 16px; margin: 8px 0; border-radius: 0 8px 8px 0; }
      .priority { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; text-transform: uppercase; }
      .priority-critical { background: #fef2f2; color: #dc2626; }
      .priority-high { background: #fff7ed; color: #ea580c; }
      .priority-medium { background: #fefce8; color: #ca8a04; }
      .priority-low { background: #f0fdf4; color: #16a34a; }
      .recommendation { background: #eff6ff; padding: 12px 16px; margin: 6px 0; border-radius: 8px; font-size: 14px; }
      .cross-sell { background: #faf5ff; border-left: 4px solid #7c3aed; padding: 12px 16px; margin: 8px 0; border-radius: 0 8px 8px 0; }
      .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #999; text-align: center; }
      .no-print { }
      @media print { .no-print { display: none; } }
    </style></head><body>
      <div class="no-print" style="text-align:center;margin-bottom:20px;">
        <button onclick="window.print()" style="background:#1e40af;color:white;border:none;padding:12px 32px;border-radius:8px;font-size:16px;cursor:pointer;">🖨️ Print / Save as PDF</button>
      </div>
      <h1>🛡️ Coverage Gap Analysis</h1>
      <p class="subtitle">Prepared for ${client.name} — ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
      
      <div class="score-box">
        <div class="score-big">${analysis.grade}</div>
        <div class="score-label">Coverage Score: ${analysis.score}/100</div>
      </div>

      <div class="exposure-box">
        <div style="text-align:center">
          <div style="color:#666;font-size:14px;">Total Risk Exposure from Gaps</div>
          <div class="exposure-big">${analysis.totalExposure}</div>
          <div style="color:#666;font-size:13px;">${analysis.criticalMissing.length} critical gap${analysis.criticalMissing.length !== 1 ? 's' : ''} · ${analysis.gaps.length} total gap${analysis.gaps.length !== 1 ? 's' : ''} · ${analysis.strengths.length} coverage${analysis.strengths.length !== 1 ? 's' : ''} in place</div>
        </div>
      </div>

      <h2>Client Profile</h2>
      <div class="profile-grid">
        <div class="profile-item"><span class="profile-label">Age:</span> ${client.age}</div>
        <div class="profile-item"><span class="profile-label">Marital Status:</span> ${client.maritalStatus}</div>
        <div class="profile-item"><span class="profile-label">Dependents:</span> ${client.dependents}</div>
        <div class="profile-item"><span class="profile-label">Homeowner:</span> ${client.homeowner ? 'Yes' : 'No'}</div>
        <div class="profile-item"><span class="profile-label">Vehicles:</span> ${client.vehicles}</div>
        <div class="profile-item"><span class="profile-label">Annual Income:</span> ${client.annualIncome}</div>
      </div>
      ${client.lifeEvents.length > 0 ? `<p style="margin-top:8px;font-size:14px;"><span class="profile-label">Life Events:</span> ${client.lifeEvents.map(e => LIFE_EVENTS.find(le => le.id === e)?.name || e).join(', ')}</p>` : ''}
    `)

    categories.forEach(cat => {
      const info = CATEGORY_INFO[cat]
      const catItems = client.coverageItems.filter(i => i.category === cat)
      const reviewed = catItems.filter(i => i.hasIt !== null)
      if (reviewed.length === 0) return

      const covered = reviewed.filter(i => i.hasIt === true)
      const missing = reviewed.filter(i => i.hasIt === false)

      printWindow.document.write(`<h2>${info.icon} ${info.label} (${covered.length}/${reviewed.length} covered)</h2>`)

      if (missing.length > 0) {
        printWindow.document.write(`<h3>❌ Gaps</h3>`)
        missing.forEach(item => {
          const pClass = `priority-${item.priority}`
          printWindow.document.write(`<div class="gap">
            <strong>${item.name}</strong> <span class="priority ${pClass}">${item.priority}</span><br>
            <span style="color:#666;font-size:13px;">${item.description}</span><br>
            <span style="color:#dc2626;font-size:13px;">Risk Exposure: ${item.riskExposure}</span> · 
            <span style="color:#666;font-size:13px;">Recommended: ${item.recommendedLimit}</span>
          </div>`)
        })
      }

      if (covered.length > 0) {
        printWindow.document.write(`<h3>✅ In Place</h3>`)
        covered.forEach(item => {
          printWindow.document.write(`<div class="covered">
            <strong>${item.name}</strong>${item.currentLimit ? ` — Current: ${item.currentLimit}` : ''}
            ${item.currentLimit && item.currentLimit !== item.recommendedLimit ? `<br><span style="color:#666;font-size:13px;">Recommended: ${item.recommendedLimit}</span>` : ''}
          </div>`)
        })
      }
    })

    if (analysis.recommendations.length > 0) {
      printWindow.document.write(`<h2>Key Recommendations</h2>`)
      analysis.recommendations.forEach(rec => {
        printWindow.document.write(`<div class="recommendation">${rec}</div>`)
      })
    }

    if (crossSell.length > 0) {
      printWindow.document.write(`<h2>Life Event & Profile Recommendations</h2>`)
      crossSell.forEach(opp => {
        printWindow.document.write(`<div class="cross-sell">
          <strong>${CATEGORY_INFO[opp.category].icon} ${opp.item}</strong><br>
          <span style="color:#666;font-size:13px;">${opp.reason}</span>
        </div>`)
      })
    }

    if (client.notes) {
      printWindow.document.write(`<h2>Agent Notes</h2><p style="font-size:14px;">${client.notes}</p>`)
    }

    printWindow.document.write(`
      <div class="footer">
        <p>This report is for informational purposes only and does not constitute insurance advice.<br>
        Coverage recommendations should be reviewed with a licensed insurance professional.</p>
        <p>Generated by CoverageIQ — coverageiq.com</p>
      </div>
    </body></html>`)
    printWindow.document.close()
  }

  // ── Client List ──

  if (view === 'clients') {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur">
          <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🛡️</span>
              <h1 className="text-xl font-bold">CoverageIQ</h1>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => { localStorage.removeItem('coverageiq_auth'); window.location.reload() }} className="text-slate-400 hover:text-white text-sm">Sign Out</button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-8">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="text-slate-400 text-sm">Total Clients</div>
              <div className="text-3xl font-bold mt-1">{clients.length}</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="text-slate-400 text-sm">Avg Score</div>
              <div className="text-3xl font-bold mt-1">
                {clients.filter(c => c.overallScore !== null).length > 0 
                  ? Math.round(clients.filter(c => c.overallScore !== null).reduce((a, c) => a + (c.overallScore || 0), 0) / clients.filter(c => c.overallScore !== null).length)
                  : '—'}
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="text-slate-400 text-sm">Critical Gaps Found</div>
              <div className="text-3xl font-bold text-red-400 mt-1">
                {clients.reduce((a, c) => a + c.coverageItems.filter(i => i.hasIt === false && i.priority === 'critical').length, 0)}
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="text-slate-400 text-sm">Cross-Sell Opps</div>
              <div className="text-3xl font-bold text-purple-400 mt-1">
                {clients.reduce((a, c) => a + getCrossSellOpportunities(c).length, 0)}
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Clients</h2>
            <button onClick={() => setShowNewClient(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition flex items-center gap-2">
              <span>+</span> New Client
            </button>
          </div>

          {clients.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
              <div className="text-4xl mb-4">🛡️</div>
              <h3 className="text-xl font-bold mb-2">No clients yet</h3>
              <p className="text-slate-400 mb-6">Add your first client to start a coverage gap analysis</p>
              <button onClick={() => setShowNewClient(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium">Add First Client</button>
            </div>
          ) : (
            <div className="grid gap-4">
              {clients.map(client => {
                const analysis = calculateScore(client.coverageItems)
                const crossSell = getCrossSellOpportunities(client)
                return (
                  <div key={client.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <ScoreGauge score={client.overallScore ?? 0} grade={client.overallGrade ?? '—'} size="small" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">{client.name}</h3>
                          <p className="text-slate-400 text-sm">
                            Age {client.age} · {client.dependents} dependent{client.dependents !== 1 ? 's' : ''} · {client.vehicles} vehicle{client.vehicles !== 1 ? 's' : ''}
                            {client.homeowner ? ' · Homeowner' : ''}
                          </p>
                          <div className="flex gap-3 mt-1 text-xs">
                            {analysis.criticalMissing.length > 0 && <span className="text-red-400">🔴 {analysis.criticalMissing.length} critical</span>}
                            {analysis.gaps.length > 0 && <span className="text-orange-400">⚠️ {analysis.gaps.length} gaps</span>}
                            {crossSell.length > 0 && <span className="text-purple-400">💡 {crossSell.length} cross-sell</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setSelectedClient(client); setView('review') }} className="bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 px-3 py-1.5 rounded-lg text-sm">Review</button>
                        <button onClick={() => { setSelectedClient(client); setView('report') }} className="bg-green-600/20 text-green-400 hover:bg-green-600/30 px-3 py-1.5 rounded-lg text-sm">Report</button>
                        <button onClick={() => printReport(client)} className="bg-purple-600/20 text-purple-400 hover:bg-purple-600/30 px-3 py-1.5 rounded-lg text-sm">🖨️</button>
                        <button onClick={() => deleteClient(client.id)} className="bg-red-600/20 text-red-400 hover:bg-red-600/30 px-3 py-1.5 rounded-lg text-sm">✕</button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </main>

        {/* New Client Modal */}
        {showNewClient && <NewClientModal onClose={() => setShowNewClient(false)} onCreate={createClient} />}
      </div>
    )
  }

  // ── Coverage Review ──

  if (view === 'review' && selectedClient) {
    const analysis = calculateScore(selectedClient.coverageItems)
    const crossSell = getCrossSellOpportunities(selectedClient)
    const categories = Object.keys(CATEGORY_INFO) as CoverageCategory[]
    const [activeCategory, setActiveCategory] = useState<CoverageCategory>('auto')

    const catItems = selectedClient.coverageItems.filter(i => i.category === activeCategory)

    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button onClick={() => setView('clients')} className="text-slate-400 hover:text-white">← Back</button>
              <h1 className="text-lg font-bold">Review: {selectedClient.name}</h1>
            </div>
            <div className="flex gap-2">
              <button onClick={() => printReport(selectedClient)} className="bg-purple-600/20 text-purple-400 hover:bg-purple-600/30 px-4 py-2 rounded-lg text-sm">🖨️ Print Report</button>
              <button onClick={() => downloadReport(selectedClient)} className="bg-green-600/20 text-green-400 hover:bg-green-600/30 px-4 py-2 rounded-lg text-sm">📥 Download</button>
              <button onClick={() => setView('report')} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm">View Report</button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-8">
          {/* Score Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col items-center relative">
              <ScoreGauge score={analysis.score} grade={analysis.grade} />
              <p className="text-slate-400 text-sm mt-2">Coverage Score</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm text-slate-400 mb-3">Risk Exposure</h3>
              <div className="text-3xl font-bold text-red-400 mb-2">{analysis.totalExposure}</div>
              <p className="text-slate-500 text-sm">Total unprotected risk from coverage gaps</p>
              <div className="mt-3 space-y-1">
                <div className="flex justify-between text-sm"><span className="text-red-400">Critical gaps</span><span className="font-mono">{analysis.criticalMissing.length}</span></div>
                <div className="flex justify-between text-sm"><span className="text-orange-400">Total gaps</span><span className="font-mono">{analysis.gaps.length}</span></div>
                <div className="flex justify-between text-sm"><span className="text-green-400">Covered</span><span className="font-mono">{analysis.strengths.length}</span></div>
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm text-slate-400 mb-3">Cross-Sell Opportunities</h3>
              <div className="text-3xl font-bold text-purple-400 mb-2">{crossSell.length}</div>
              <div className="space-y-2 mt-3 max-h-32 overflow-y-auto">
                {crossSell.slice(0, 4).map((opp, i) => (
                  <div key={i} className="text-xs bg-purple-500/10 border border-purple-500/20 rounded px-2 py-1">
                    {CATEGORY_INFO[opp.category].icon} {opp.item}
                  </div>
                ))}
                {crossSell.length > 4 && <p className="text-purple-400 text-xs">+{crossSell.length - 4} more</p>}
              </div>
            </div>
          </div>

          {/* Recommendations */}
          {analysis.recommendations.length > 0 && (
            <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-5 mb-8">
              <h3 className="font-bold text-blue-400 mb-3">Recommendations</h3>
              <div className="space-y-2">
                {analysis.recommendations.map((rec, i) => (
                  <p key={i} className="text-sm text-slate-300">{rec}</p>
                ))}
              </div>
            </div>
          )}

          {/* Category Tabs */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {categories.map(cat => {
              const info = CATEGORY_INFO[cat]
              const items = selectedClient.coverageItems.filter(i => i.category === cat)
              const gaps = items.filter(i => i.hasIt === false).length
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm whitespace-nowrap transition ${activeCategory === cat ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                >
                  {info.icon} {info.label}
                  {gaps > 0 && <span className="bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded text-xs">{gaps}</span>}
                </button>
              )
            })}
          </div>

          {/* Coverage Items */}
          <div className="space-y-3">
            {catItems.map(item => (
              <div key={item.id} className={`bg-slate-900 border rounded-xl p-4 transition ${item.hasIt === true ? 'border-green-500/30' : item.hasIt === false ? 'border-red-500/30' : 'border-slate-800'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{item.name}</h4>
                      <PriorityBadge priority={item.priority} />
                      {item.commonGap && <span className="text-xs text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded">Commonly Missed</span>}
                    </div>
                    <p className="text-slate-400 text-sm">{item.description}</p>
                    <div className="flex gap-4 mt-2 text-xs text-slate-500">
                      <span>Recommended: {item.recommendedLimit}</span>
                      <span>Risk if missing: {item.riskExposure}</span>
                    </div>
                    {item.hasIt === true && (
                      <div className="mt-2">
                        <input
                          type="text"
                          placeholder="Current limit/amount..."
                          value={item.currentLimit || ''}
                          onChange={e => {
                            const updated = { ...selectedClient }
                            const idx = updated.coverageItems.findIndex(ci => ci.id === item.id)
                            updated.coverageItems[idx] = { ...item, currentLimit: e.target.value }
                            updateClient(updated)
                          }}
                          className="bg-slate-800 border border-slate-700 rounded px-3 py-1.5 text-sm w-full max-w-xs focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => {
                        const updated = { ...selectedClient }
                        const idx = updated.coverageItems.findIndex(ci => ci.id === item.id)
                        updated.coverageItems[idx] = { ...item, hasIt: true }
                        updateClient(updated)
                      }}
                      className={`px-3 py-1.5 rounded-lg text-sm transition ${item.hasIt === true ? 'bg-green-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-green-600/20 hover:text-green-400'}`}
                    >
                      ✅ Has
                    </button>
                    <button
                      onClick={() => {
                        const updated = { ...selectedClient }
                        const idx = updated.coverageItems.findIndex(ci => ci.id === item.id)
                        updated.coverageItems[idx] = { ...item, hasIt: false }
                        updateClient(updated)
                      }}
                      className={`px-3 py-1.5 rounded-lg text-sm transition ${item.hasIt === false ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-red-600/20 hover:text-red-400'}`}
                    >
                      ❌ Missing
                    </button>
                    <button
                      onClick={() => {
                        const updated = { ...selectedClient }
                        const idx = updated.coverageItems.findIndex(ci => ci.id === item.id)
                        updated.coverageItems[idx] = { ...item, hasIt: null, currentLimit: undefined }
                        updateClient(updated)
                      }}
                      className={`px-3 py-1.5 rounded-lg text-sm transition ${item.hasIt === null ? 'bg-slate-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                    >
                      ↩
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Agent Notes */}
          <div className="mt-8">
            <h3 className="font-bold mb-3">Agent Notes</h3>
            <textarea
              value={selectedClient.notes}
              onChange={e => updateClient({ ...selectedClient, notes: e.target.value })}
              placeholder="Add notes about this client's coverage situation..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm h-32 focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* Life Events */}
          <div className="mt-8">
            <h3 className="font-bold mb-3">Life Events (affect recommendations)</h3>
            <div className="flex flex-wrap gap-2">
              {LIFE_EVENTS.map(event => {
                const active = selectedClient.lifeEvents.includes(event.id)
                return (
                  <button
                    key={event.id}
                    onClick={() => {
                      const updated = { ...selectedClient }
                      if (active) {
                        updated.lifeEvents = updated.lifeEvents.filter(e => e !== event.id)
                      } else {
                        updated.lifeEvents = [...updated.lifeEvents, event.id]
                      }
                      updateClient(updated)
                    }}
                    className={`px-4 py-2 rounded-lg text-sm transition ${active ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                  >
                    {event.icon} {event.name}
                  </button>
                )
              })}
            </div>
          </div>
        </main>
      </div>
    )
  }

  // ── Report Preview ──

  if (view === 'report' && selectedClient) {
    const analysis = calculateScore(selectedClient.coverageItems)
    const crossSell = getCrossSellOpportunities(selectedClient)
    const categories = Object.keys(CATEGORY_INFO) as CoverageCategory[]

    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-6 py-4 flex justify-between items-center">
            <button onClick={() => setView('review')} className="text-slate-400 hover:text-white">← Back to Review</button>
            <div className="flex gap-2">
              <button onClick={() => printReport(selectedClient)} className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2">🖨️ Print / PDF</button>
              <button onClick={() => downloadReport(selectedClient)} className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2">📥 Download Text</button>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-8">
          <div className="bg-white text-gray-900 rounded-xl p-8 shadow-2xl">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-blue-800 mb-1">🛡️ Coverage Gap Analysis</h1>
              <p className="text-gray-500">Prepared for {selectedClient.name} — {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            <div className="text-center bg-blue-50 border-2 border-blue-200 rounded-xl p-8 mb-6">
              <div className="text-6xl font-bold" style={{ color: analysis.score >= 80 ? '#059669' : analysis.score >= 60 ? '#d97706' : '#dc2626' }}>{analysis.grade}</div>
              <div className="text-gray-600 mt-1">Coverage Score: {analysis.score}/100</div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6 text-center">
              <div className="text-sm text-gray-500">Total Risk Exposure from Gaps</div>
              <div className="text-4xl font-bold text-red-600 mt-1">{analysis.totalExposure}</div>
              <div className="text-sm text-gray-500 mt-1">{analysis.criticalMissing.length} critical · {analysis.gaps.length} total gaps · {analysis.strengths.length} covered</div>
            </div>

            {categories.map(cat => {
              const info = CATEGORY_INFO[cat]
              const catItems = selectedClient.coverageItems.filter(i => i.category === cat)
              const reviewed = catItems.filter(i => i.hasIt !== null)
              if (reviewed.length === 0) return null

              const covered = reviewed.filter(i => i.hasIt === true)
              const missing = reviewed.filter(i => i.hasIt === false)

              return (
                <div key={cat} className="mb-6">
                  <h2 className="text-xl font-bold text-blue-800 border-b-2 border-blue-200 pb-2 mb-4">{info.icon} {info.label} ({covered.length}/{reviewed.length})</h2>
                  {missing.map(item => (
                    <div key={item.id} className="bg-red-50 border-l-4 border-red-500 p-4 mb-2 rounded-r-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <strong>{item.name}</strong>
                          <span className={`ml-2 text-xs px-2 py-0.5 rounded ${item.priority === 'critical' ? 'bg-red-100 text-red-700' : item.priority === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'}`}>{item.priority}</span>
                          <p className="text-gray-600 text-sm mt-1">{item.description}</p>
                        </div>
                        <span className="text-red-600 text-sm whitespace-nowrap ml-4">{item.riskExposure}</span>
                      </div>
                    </div>
                  ))}
                  {covered.map(item => (
                    <div key={item.id} className="bg-green-50 border-l-4 border-green-500 p-3 mb-2 rounded-r-lg">
                      <strong>{item.name}</strong>
                      {item.currentLimit && <span className="text-gray-500 text-sm ml-2">({item.currentLimit})</span>}
                    </div>
                  ))}
                </div>
              )
            })}

            {analysis.recommendations.length > 0 && (
              <div className="mb-6">
                <h2 className="text-xl font-bold text-blue-800 border-b-2 border-blue-200 pb-2 mb-4">Key Recommendations</h2>
                {analysis.recommendations.map((rec, i) => (
                  <div key={i} className="bg-blue-50 p-3 rounded-lg mb-2 text-sm">{rec}</div>
                ))}
              </div>
            )}

            {crossSell.length > 0 && (
              <div className="mb-6">
                <h2 className="text-xl font-bold text-blue-800 border-b-2 border-blue-200 pb-2 mb-4">Life Event Recommendations</h2>
                {crossSell.map((opp, i) => (
                  <div key={i} className="bg-purple-50 border-l-4 border-purple-500 p-3 mb-2 rounded-r-lg">
                    <strong>{CATEGORY_INFO[opp.category].icon} {opp.item}</strong>
                    <p className="text-gray-600 text-sm">{opp.reason}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="text-center text-gray-400 text-xs mt-8 pt-6 border-t">
              <p>This report is for informational purposes only and does not constitute insurance advice.</p>
              <p>Generated by CoverageIQ — coverageiq.com</p>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return null
}

// ============================================================================
// NEW CLIENT MODAL
// ============================================================================

function NewClientModal({ onClose, onCreate }: { onClose: () => void; onCreate: (data: Partial<Client>) => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [age, setAge] = useState(35)
  const [maritalStatus, setMaritalStatus] = useState<'single' | 'married' | 'divorced' | 'widowed'>('single')
  const [dependents, setDependents] = useState(0)
  const [homeowner, setHomeowner] = useState(false)
  const [vehicles, setVehicles] = useState(1)
  const [annualIncome, setAnnualIncome] = useState('$75,000')
  const [lifeEvents, setLifeEvents] = useState<string[]>([])

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">New Client</h2>
        <div className="space-y-4">
          <div>
            <label className="text-slate-400 text-sm">Full Name *</label>
            <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 mt-1 focus:outline-none focus:border-blue-500" placeholder="John Smith" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 text-sm">Email</label>
              <input value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 mt-1 focus:outline-none focus:border-blue-500" placeholder="john@email.com" />
            </div>
            <div>
              <label className="text-slate-400 text-sm">Phone</label>
              <input value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 mt-1 focus:outline-none focus:border-blue-500" placeholder="(555) 123-4567" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-slate-400 text-sm">Age</label>
              <input type="number" value={age} onChange={e => setAge(parseInt(e.target.value) || 0)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 mt-1 focus:outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="text-slate-400 text-sm">Dependents</label>
              <input type="number" value={dependents} onChange={e => setDependents(parseInt(e.target.value) || 0)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 mt-1 focus:outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="text-slate-400 text-sm">Vehicles</label>
              <input type="number" value={vehicles} onChange={e => setVehicles(parseInt(e.target.value) || 0)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 mt-1 focus:outline-none focus:border-blue-500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 text-sm">Marital Status</label>
              <select value={maritalStatus} onChange={e => setMaritalStatus(e.target.value as typeof maritalStatus)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 mt-1 focus:outline-none focus:border-blue-500">
                <option value="single">Single</option>
                <option value="married">Married</option>
                <option value="divorced">Divorced</option>
                <option value="widowed">Widowed</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 text-sm">Annual Income</label>
              <input value={annualIncome} onChange={e => setAnnualIncome(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 mt-1 focus:outline-none focus:border-blue-500" />
            </div>
          </div>
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={homeowner} onChange={e => setHomeowner(e.target.checked)} className="rounded" />
              <span className="text-slate-300">Homeowner</span>
            </label>
          </div>
          <div>
            <label className="text-slate-400 text-sm mb-2 block">Recent Life Events</label>
            <div className="flex flex-wrap gap-2">
              {LIFE_EVENTS.map(event => (
                <button
                  key={event.id}
                  onClick={() => setLifeEvents(prev => prev.includes(event.id) ? prev.filter(e => e !== event.id) : [...prev, event.id])}
                  className={`px-3 py-1.5 rounded-lg text-sm transition ${lifeEvents.includes(event.id) ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                >
                  {event.icon} {event.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 bg-slate-800 hover:bg-slate-700 py-2.5 rounded-lg">Cancel</button>
          <button onClick={() => { if (!name) return; onCreate({ name, email, phone, age, maritalStatus, dependents, homeowner, vehicles, annualIncome, lifeEvents }) }} className="flex-1 bg-blue-600 hover:bg-blue-700 py-2.5 rounded-lg font-medium">Create Client</button>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// LANDING PAGE
// ============================================================================

function LandingPage({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Hero */}
      <header className="border-b border-slate-800 bg-slate-900/50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-xl">🛡️</span>
            <span className="font-bold text-lg">CoverageIQ</span>
          </div>
          <button onClick={onGetStarted} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium">Get Started Free</button>
        </div>
      </header>

      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <div className="inline-block bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 px-4 py-1.5 rounded-full text-sm mb-6">
          For Independent Insurance Agents
        </div>
        <h1 className="text-5xl font-bold mb-6 leading-tight">
          Show clients exactly what they&apos;re missing.<br />
          <span className="text-blue-400">Close more policies.</span>
        </h1>
        <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
          Professional coverage gap analysis reports with risk scoring, life event triggers, and cross-sell intelligence. $19/mo, not $500+/mo.
        </p>
        <div className="flex gap-4 justify-center mb-12">
          <button onClick={onGetStarted} className="bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-xl text-lg font-medium">Start Free → 5 Clients Free</button>
        </div>
        <p className="text-slate-500 text-sm">Each gap analysis that closes a policy = $500-$2,000 commission. The tool pays for itself with one sale.</p>
      </section>

      {/* Problem */}
      <section className="bg-red-500/5 border-y border-red-500/10 py-16">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-10">The Problem</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="text-3xl mb-3">📋</div>
              <h3 className="font-bold mb-2">Manual Reviews</h3>
              <p className="text-slate-400 text-sm">Annual policy reviews done with carrier printouts and highlighters. Time-consuming, error-prone, and looks unprofessional.</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="text-3xl mb-3">🔍</div>
              <h3 className="font-bold mb-2">Missed Cross-Sells</h3>
              <p className="text-slate-400 text-sm">You know the client bought a house but forget to check their umbrella coverage. Money left on the table every review.</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="text-3xl mb-3">📄</div>
              <h3 className="font-bold mb-2">No Visual Report</h3>
              <p className="text-slate-400 text-sm">Clients don&apos;t understand their coverage gaps. A professional report with risk scores makes the conversation easier.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Intelligence Layers */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4">6 Intelligence Layers</h2>
          <p className="text-slate-400 text-center mb-10">Not just a checklist — real analysis that makes you look like a coverage expert</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { icon: '📊', title: 'Coverage Score (A-F)', desc: 'Weighted scoring across all coverage categories. Critical gaps penalize more. Instantly shows clients where they stand.' },
              { icon: '🔴', title: 'Gap Detection & Risk Exposure', desc: '40+ coverage items across 6 categories. Each gap shows a dollar-denominated risk exposure. "Your umbrella gap exposes you to $1M+ in liability."' },
              { icon: '👶', title: 'Life Event Triggers', desc: '8 life events (new baby, marriage, home purchase, career change) auto-flag missing coverages. Smart cross-sell recommendations.' },
              { icon: '💡', title: 'Cross-Sell Intelligence', desc: 'Income, age, and family-based recommendations surface coverages the client probably needs but doesn\'t know about.' },
              { icon: '🖨️', title: 'Professional Report Generation', desc: 'Print-ready PDF with Georgia serif layout. Hand it to the client during the review. Looks like a $500 consultant report.' },
              { icon: '⚠️', title: 'Commonly-Missed Flagging', desc: 'Items most people overlook (gap insurance, water backup, umbrella, disability) are highlighted so you don\'t miss them either.' },
            ].map((f, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <div className="text-2xl mb-2">{f.icon}</div>
                <h3 className="font-bold mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Competitor Comparison */}
      <section className="bg-slate-900/50 border-y border-slate-800 py-16">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-10">Why CoverageIQ?</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="py-3 px-4 text-slate-400">Feature</th>
                  <th className="py-3 px-4 text-center text-blue-400">CoverageIQ</th>
                  <th className="py-3 px-4 text-center text-slate-500">Applied Epic</th>
                  <th className="py-3 px-4 text-center text-slate-500">HawkSoft</th>
                  <th className="py-3 px-4 text-center text-slate-500">Spreadsheet</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {[
                  ['Price', '$19/mo', '$500+/mo', '$200+/mo', 'Free'],
                  ['Gap Analysis Reports', '✅', '❌', '❌', '❌'],
                  ['Coverage Scoring (A-F)', '✅', '❌', '❌', '❌'],
                  ['Life Event Triggers', '✅', '❌', '❌', '❌'],
                  ['Cross-Sell Intelligence', '✅', 'Limited', 'Limited', '❌'],
                  ['Print-Ready Reports', '✅', '✅', '✅', '❌'],
                  ['Risk Exposure Calculator', '✅', '❌', '❌', '❌'],
                  ['Setup Time', '2 min', 'Weeks', 'Days', 'Hours'],
                ].map((row, i) => (
                  <tr key={i} className="border-b border-slate-800">
                    <td className="py-3 px-4 font-medium">{row[0]}</td>
                    <td className="py-3 px-4 text-center">{row[1]}</td>
                    <td className="py-3 px-4 text-center text-slate-500">{row[2]}</td>
                    <td className="py-3 px-4 text-center text-slate-500">{row[3]}</td>
                    <td className="py-3 px-4 text-center text-slate-500">{row[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4">Simple Pricing</h2>
          <p className="text-slate-400 text-center mb-10">One closed policy pays for years of CoverageIQ</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="font-bold text-lg mb-1">Free</h3>
              <div className="text-3xl font-bold mb-4">$0</div>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>✅ 5 clients</li>
                <li>✅ Full gap analysis</li>
                <li>✅ Text report download</li>
                <li>✅ Coverage scoring</li>
              </ul>
            </div>
            <div className="bg-blue-600/10 border-2 border-blue-500 rounded-xl p-6 relative">
              <div className="absolute -top-3 right-4 bg-blue-600 text-xs px-3 py-1 rounded-full">Most Popular</div>
              <h3 className="font-bold text-lg mb-1">Pro</h3>
              <div className="text-3xl font-bold mb-4">$19<span className="text-lg text-slate-400">/mo</span></div>
              <ul className="space-y-2 text-sm text-slate-300">
                <li>✅ 50 clients</li>
                <li>✅ Print-ready PDF reports</li>
                <li>✅ Life event triggers</li>
                <li>✅ Cross-sell intelligence</li>
                <li>✅ Portfolio analytics</li>
                <li>✅ Custom agent branding</li>
              </ul>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="font-bold text-lg mb-1">Agency</h3>
              <div className="text-3xl font-bold mb-4">$49<span className="text-lg text-slate-400">/mo</span></div>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>✅ Unlimited clients</li>
                <li>✅ Everything in Pro</li>
                <li>✅ Team access (5 agents)</li>
                <li>✅ White-label reports</li>
                <li>✅ API access</li>
                <li>✅ Priority support</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ROI */}
      <section className="bg-green-500/5 border-y border-green-500/10 py-16">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">The Math Is Simple</h2>
          <div className="grid grid-cols-3 gap-6 mt-8">
            <div>
              <div className="text-4xl font-bold text-green-400">$19</div>
              <div className="text-slate-400 text-sm mt-1">Monthly cost</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-400">$500-2K</div>
              <div className="text-slate-400 text-sm mt-1">Commission per policy</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-400">26-105x</div>
              <div className="text-slate-400 text-sm mt-1">ROI on one sale</div>
            </div>
          </div>
          <p className="text-slate-400 mt-8">Find ONE coverage gap that leads to a new policy and CoverageIQ pays for itself for 2+ years.</p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to close more policies?</h2>
          <p className="text-slate-400 mb-8">Start with 5 free clients. No credit card required.</p>
          <button onClick={onGetStarted} className="bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-xl text-lg font-medium">Get Started Free →</button>
        </div>
      </section>

      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-4xl mx-auto px-6 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} CoverageIQ. All rights reserved.</p>
          <p className="mt-1">Built for independent agents who want to look as professional as the big agencies.</p>
        </div>
      </footer>
    </div>
  )
}

// ============================================================================
// APP
// ============================================================================

export default function App() {
  const [showApp, setShowApp] = useState(false)

  useEffect(() => {
    const auth = localStorage.getItem('coverageiq_auth')
    if (auth) setShowApp(true)
  }, [])

  if (!showApp) {
    return <LandingPage onGetStarted={() => setShowApp(true)} />
  }

  return (
    <AuthGate>
      <Dashboard />
    </AuthGate>
  )
}
