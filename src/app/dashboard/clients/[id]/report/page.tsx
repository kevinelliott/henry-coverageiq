'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'

const mockReport = {
  client: {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah@example.com',
    state: 'CA',
    home_value: 750000,
  },
  analysis: {
    score: 52,
    created_at: '2026-03-04',
    gaps: [
      {
        severity: 'critical' as const,
        title: 'Missing Umbrella Policy',
        description:
          'With a home valued at $750,000, you have significant asset exposure without an umbrella policy. A lawsuit or major accident could put your entire estate at risk.',
        recommendation:
          'Add a personal umbrella policy with at least $1M in coverage. Typical annual cost is $200–$400 — well worth the protection.',
      },
      {
        severity: 'warning' as const,
        title: 'Low Liability Limit',
        description:
          'Current liability limit of $100,000 is well below the recommended $300,000 minimum for a homeowner with your asset level.',
        recommendation:
          'Increase liability coverage to at least $300,000. The cost difference is typically $50–$100/year.',
      },
      {
        severity: 'warning' as const,
        title: 'No Flood Insurance',
        description:
          'Standard homeowners policies do not cover flood damage. Even low-risk areas experience flooding from heavy rain, and FEMA reports 20% of flood claims come from outside high-risk zones.',
        recommendation:
          'Consider a National Flood Insurance Program (NFIP) policy or private flood insurance. Average NFIP cost in California: $700–$900/year.',
      },
      {
        severity: 'warning' as const,
        title: 'No Earthquake Coverage',
        description:
          'California is in a high-seismic-risk zone. Standard homeowners policies explicitly exclude earthquake damage, leaving you exposed to potentially catastrophic loss.',
        recommendation:
          'Add earthquake insurance through the California Earthquake Authority (CEA) or a private insurer. Typical cost: $800–$2,500/year depending on location and home value.',
      },
      {
        severity: 'warning' as const,
        title: 'Low Auto BI Limit',
        description:
          'Auto bodily injury limit of $50,000 is below the recommended $100,000. A serious accident with injuries can quickly exceed this limit, leaving you personally liable for the difference.',
        recommendation:
          'Increase auto bodily injury coverage to at least $100,000/$300,000. The incremental premium is typically $100–$200/year.',
      },
      {
        severity: 'opportunity' as const,
        title: 'No Life Insurance — Cross-Sell Opportunity',
        description:
          'No life insurance coverage detected. This is a significant protection gap for anyone with dependents or debt.',
        recommendation:
          'Discuss term or whole life insurance options. A 20-year term policy with $500K coverage typically costs $25–$50/month for a healthy adult.',
      },
      {
        severity: 'opportunity' as const,
        title: 'No Disability Coverage — Cross-Sell Opportunity',
        description:
          "No disability income insurance detected. A disability is 3x more likely than premature death during working years, yet most people don't have income protection.",
        recommendation:
          'Recommend short-term and/or long-term disability coverage. Group LTD through an employer is ideal; individual policies run $100–$300/month.',
      },
    ],
  },
}

function SeverityBadge({ severity }: { severity: 'critical' | 'warning' | 'opportunity' }) {
  const styles = {
    critical: 'bg-red-100 text-red-700',
    warning: 'bg-yellow-100 text-yellow-700',
    opportunity: 'bg-blue-100 text-blue-700',
  }
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide ${styles[severity]}`}>
      {severity}
    </span>
  )
}

function ScoreRing({ score }: { score: number }) {
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444'
  const radius = 36
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="relative w-24 h-24 flex items-center justify-center">
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r={radius} fill="none" stroke="#f3f4f6" strokeWidth="8" />
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="text-center">
        <p className="text-xl font-bold text-gray-900">{score}</p>
        <p className="text-xs text-gray-500">Score</p>
      </div>
    </div>
  )
}

export default function ReportPage() {
  const params = useParams()
  const { client, analysis } = mockReport

  const critical = analysis.gaps.filter((g) => g.severity === 'critical').length
  const warnings = analysis.gaps.filter((g) => g.severity === 'warning').length
  const opportunities = analysis.gaps.filter((g) => g.severity === 'opportunity').length

  return (
    <div className="bg-white min-h-screen">
      {/* Nav */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-indigo-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-xs">IQ</span>
            </div>
            <span className="font-semibold text-gray-900 text-sm">CoverageIQ</span>
          </Link>
          <span className="text-gray-300">/</span>
          <Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">Dashboard</Link>
          <span className="text-gray-300">/</span>
          <Link href={`/dashboard/clients/${params.id}`} className="text-sm text-gray-600 hover:text-gray-900">{client.name}</Link>
          <span className="text-gray-300">/</span>
          <span className="text-sm text-gray-900">Risk Report</span>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {/* Report Header */}
        <div className="border border-gray-200 bg-white shadow-sm rounded-xl p-6 mb-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                  Risk Report
                </span>
                <span className="text-xs text-gray-400">{analysis.created_at}</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">{client.name}</h1>
              <p className="text-sm text-gray-500 mt-1">
                {client.state} · Home value ${client.home_value.toLocaleString()}
              </p>
            </div>
            <ScoreRing score={analysis.score} />
          </div>

          {/* Summary Counts */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{critical}</p>
              <p className="text-xs text-gray-500 mt-1">Critical</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">{warnings}</p>
              <p className="text-xs text-gray-500 mt-1">Warnings</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{opportunities}</p>
              <p className="text-xs text-gray-500 mt-1">Opportunities</p>
            </div>
          </div>
        </div>

        {/* Gaps */}
        <div className="space-y-4 mb-8">
          <h2 className="text-lg font-semibold text-gray-900">Coverage Gaps Found</h2>
          {analysis.gaps.map((gap, i) => (
            <div
              key={i}
              className={`border rounded-xl p-5 ${
                gap.severity === 'critical'
                  ? 'border-red-200 bg-red-50'
                  : gap.severity === 'warning'
                  ? 'border-yellow-200 bg-yellow-50'
                  : 'border-blue-200 bg-blue-50'
              }`}
            >
              <div className="flex items-start gap-3">
                <SeverityBadge severity={gap.severity} />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{gap.title}</h3>
                  <p className="text-sm text-gray-700 mb-3 leading-relaxed">{gap.description}</p>
                  <div className="bg-white border border-gray-200 rounded-lg p-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                      Recommendation
                    </p>
                    <p className="text-sm text-gray-700">{gap.recommendation}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button className="flex-1 border border-gray-200 text-gray-700 text-sm py-2.5 px-4 rounded-lg hover:bg-gray-50 transition-colors font-medium">
            Download PDF Report
          </button>
          <Link
            href={`/dashboard/clients/${params.id}`}
            className="flex-1 border border-gray-200 text-gray-700 text-sm py-2.5 px-4 rounded-lg hover:bg-gray-50 transition-colors font-medium text-center"
          >
            ← Back to Client
          </Link>
          <Link
            href="/pricing"
            className="flex-1 bg-indigo-600 text-white text-sm py-2.5 px-4 rounded-lg hover:bg-indigo-700 transition-colors font-semibold text-center"
          >
            Upgrade for White-Label Reports
          </Link>
        </div>
      </div>
    </div>
  )
}
