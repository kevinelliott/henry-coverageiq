import Nav from '@/components/Nav'
import Link from 'next/link'

const features = [
  {
    icon: '🔍',
    title: 'Instant Gap Detection',
    description:
      'Upload or enter client coverage data and get a complete gap analysis in seconds — no spreadsheets required.',
  },
  {
    icon: '📊',
    title: 'Coverage Score',
    description:
      'Every client gets a 0–100 Coverage Score so you can prioritize outreach and measure improvement over time.',
  },
  {
    icon: '💡',
    title: 'Cross-Sell Recommendations',
    description:
      'Each gap comes with a specific, client-friendly recommendation so you can have productive conversations immediately.',
  },
  {
    icon: '📋',
    title: 'Branded Risk Reports',
    description:
      'Generate white-labeled PDF reports to share with clients — professional documentation that builds trust.',
  },
  {
    icon: '🔌',
    title: 'REST API + MCP',
    description:
      'Integrate CoverageIQ into your AMS or AI workflow via our REST API or Model Context Protocol server.',
  },
  {
    icon: '👥',
    title: 'Team Seats',
    description:
      'Agency plan includes multiple agent seats so your entire team works from one client database.',
  },
]

const pricingTiers = [
  { name: 'Free', price: '$0', clients: '1 client', analyses: '1 analysis/mo', cta: 'Start free' },
  { name: 'Starter', price: '$49/mo', clients: '25 clients', analyses: 'Unlimited analyses', cta: 'Start trial', featured: true },
  { name: 'Agency', price: '$199/mo', clients: 'Unlimited clients', analyses: 'Team seats + white-label', cta: 'Contact sales' },
]

export default function Home() {
  return (
    <div className="bg-white text-gray-900">
      <Nav />

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm px-4 py-1.5 rounded-full mb-8 font-medium">
          <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
          Purpose-built for independent insurance agents
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-gray-900 mb-6 leading-tight">
          Stop leaving money<br />
          <span className="text-indigo-600">on the table.</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
          CoverageIQ instantly identifies gaps in your client&apos;s coverage portfolio — missing umbrella
          policies, low limits, flood exposure — and hands you the conversation to close more policies.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/dashboard"
            className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-indigo-700 transition-colors"
          >
            Analyze your first client free →
          </Link>
          <Link
            href="/pricing"
            className="border border-gray-200 text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:border-gray-300 hover:bg-gray-50 transition-colors"
          >
            See pricing
          </Link>
        </div>
        <p className="mt-4 text-sm text-gray-500">No credit card required. 1 free client forever.</p>
      </section>

      {/* Social Proof */}
      <section className="border-y border-gray-100 bg-gray-50 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500 mb-6 font-medium uppercase tracking-wide">
            Trusted by independent agents across the US
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { stat: '12,400+', label: 'Analyses run' },
              { stat: '$2.1M', label: 'Premium identified' },
              { stat: '94%', label: 'Gap detection accuracy' },
              { stat: '< 5s', label: 'Report generation' },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-2xl font-bold text-indigo-600">{item.stat}</p>
                <p className="text-sm text-gray-600 mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything you need to close coverage gaps</h2>
          <p className="text-lg text-gray-600 max-w-xl mx-auto">
            Built for the workflow of an independent agent — fast, simple, and focused on revenue.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="border border-gray-200 bg-white shadow-sm rounded-xl p-6">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Gap Analysis Preview */}
      <section className="bg-gray-50 border-y border-gray-100 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Know exactly what to say to every client
              </h2>
              <p className="text-gray-600 mb-6 leading-relaxed">
                CoverageIQ analyzes 8 coverage dimensions against industry benchmarks, state regulations, and
                client risk profile to surface specific, actionable gaps — not vague advice.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  'Umbrella policy gaps on high-value homes',
                  'Liability limits below recommended thresholds',
                  'Flood & earthquake exposure by state',
                  'Auto bodily injury shortfalls',
                  'Cross-sell opportunities (life, disability)',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-gray-700">
                    <span className="text-indigo-600 mt-0.5 flex-shrink-0">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/features" className="text-indigo-600 font-medium text-sm hover:underline">
                See all analysis rules →
              </Link>
            </div>
            <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-semibold text-gray-900">Sarah Johnson</p>
                  <p className="text-sm text-gray-500">Coverage Analysis Report</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-orange-500">52</p>
                  <p className="text-xs text-gray-500">Coverage Score</p>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { severity: 'critical', title: 'Missing Umbrella Policy', desc: 'Home value $750K with no umbrella' },
                  { severity: 'warning', title: 'No Flood Insurance', desc: 'Standard policy excludes flood' },
                  { severity: 'warning', title: 'Low Liability Limit', desc: '$100K limit, recommend $300K+' },
                  { severity: 'opportunity', title: 'No Life Insurance', desc: 'Cross-sell opportunity' },
                ].map((gap) => (
                  <div
                    key={gap.title}
                    className={`flex items-start gap-3 p-3 rounded-lg border ${
                      gap.severity === 'critical'
                        ? 'bg-red-50 border-red-100'
                        : gap.severity === 'warning'
                        ? 'bg-yellow-50 border-yellow-100'
                        : 'bg-blue-50 border-blue-100'
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide mt-0.5 ${
                        gap.severity === 'critical'
                          ? 'bg-red-100 text-red-700'
                          : gap.severity === 'warning'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {gap.severity}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{gap.title}</p>
                      <p className="text-xs text-gray-600">{gap.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Simple, agent-first pricing</h2>
          <p className="text-gray-600">A fraction of what you&apos;d pay for enterprise AMS platforms.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {pricingTiers.map((tier) => (
            <div
              key={tier.name}
              className={`border rounded-xl p-6 ${
                tier.featured
                  ? 'border-indigo-600 bg-indigo-50 shadow-md'
                  : 'border-gray-200 bg-white shadow-sm'
              }`}
            >
              {tier.featured && (
                <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-2">Most popular</p>
              )}
              <h3 className="font-bold text-lg text-gray-900 mb-1">{tier.name}</h3>
              <p className="text-2xl font-bold text-gray-900 mb-4">{tier.price}</p>
              <ul className="space-y-2 mb-6 text-sm text-gray-600">
                <li>✓ {tier.clients}</li>
                <li>✓ {tier.analyses}</li>
              </ul>
              <Link
                href="/pricing"
                className={`block text-center py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  tier.featured
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                    : 'border border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
        <p className="text-center text-sm text-gray-500 mt-6">
          Compare to Applied Epic ($300–1000+/mo).{' '}
          <Link href="/pricing" className="text-indigo-600 hover:underline">
            See full comparison →
          </Link>
        </p>
      </section>

      {/* CTA */}
      <section className="bg-indigo-600 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to find your clients&apos; coverage gaps?
          </h2>
          <p className="text-indigo-200 mb-8 text-lg">
            Start with 1 free client. No credit card needed. Takes 2 minutes.
          </p>
          <Link
            href="/dashboard"
            className="inline-block bg-white text-indigo-700 font-semibold px-8 py-4 rounded-xl hover:bg-indigo-50 transition-colors text-lg"
          >
            Analyze your first client free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-xs">IQ</span>
            </div>
            <span className="text-sm text-gray-600">CoverageIQ</span>
          </div>
          <div className="flex gap-6 text-sm text-gray-500">
            <Link href="/features" className="hover:text-gray-900">Features</Link>
            <Link href="/pricing" className="hover:text-gray-900">Pricing</Link>
            <Link href="/docs" className="hover:text-gray-900">Docs</Link>
            <Link href="/dashboard" className="hover:text-gray-900">Dashboard</Link>
          </div>
          <p className="text-sm text-gray-400">© 2026 CoverageIQ</p>
        </div>
      </footer>
    </div>
  )
}
