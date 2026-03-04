import Nav from '@/components/Nav'
import Link from 'next/link'

const tiers = [
  {
    name: 'Free',
    price: '$0',
    period: '',
    description: 'Try CoverageIQ with your first client.',
    features: [
      '1 client',
      '1 analysis per month',
      'Gap detection report',
      'Coverage score',
      'Email support',
    ],
    notIncluded: ['White-label reports', 'Team seats', 'API access', 'MCP server'],
    cta: 'Get started free',
    href: '/dashboard',
    featured: false,
  },
  {
    name: 'Starter',
    price: '$49',
    period: '/mo',
    description: 'For growing independent agents.',
    features: [
      '25 clients',
      'Unlimited analyses',
      'Gap detection report',
      'Coverage score',
      'REST API access',
      'Priority email support',
    ],
    notIncluded: ['White-label reports', 'Team seats', 'MCP server'],
    cta: 'Start 14-day trial',
    href: '/api/stripe/checkout?plan=starter',
    featured: true,
  },
  {
    name: 'Agency',
    price: '$199',
    period: '/mo',
    description: 'For agencies with multiple agents.',
    features: [
      'Unlimited clients',
      'Unlimited analyses',
      'Gap detection report',
      'Coverage score',
      'REST API + MCP server',
      'White-label PDF reports',
      'Team seats (5 agents)',
      'Dedicated support',
    ],
    notIncluded: [],
    cta: 'Start 14-day trial',
    href: '/api/stripe/checkout?plan=agency',
    featured: false,
  },
]

const competitors = [
  { name: 'CoverageIQ', starter: '$49/mo', agency: '$199/mo', gapAnalysis: true, mcp: true, whiteLabel: 'Agency+', ams: 'API' },
  { name: 'Applied Epic', starter: '~$500/mo', agency: '$1000+/mo', gapAnalysis: false, mcp: false, whiteLabel: true, ams: 'Full AMS' },
  { name: 'HawkSoft', starter: '~$300/mo', agency: '$600+/mo', gapAnalysis: false, mcp: false, whiteLabel: false, ams: 'Full AMS' },
  { name: 'AgencyZoom', starter: '~$200/mo', agency: '$400+/mo', gapAnalysis: false, mcp: false, whiteLabel: true, ams: 'CRM only' },
]

const faqs = [
  {
    q: 'What happens when I hit my client limit?',
    a: "You'll be prompted to upgrade. Your existing clients and analyses are never deleted.",
  },
  {
    q: 'Can I export reports to share with clients?',
    a: 'Yes — the Agency plan includes white-labeled PDF reports. Starter plans can share the analysis link.',
  },
  {
    q: 'Do you integrate with my AMS?',
    a: 'We offer a full REST API so you can sync clients from any AMS. MCP protocol support lets AI tools call CoverageIQ directly.',
  },
  {
    q: 'What data do you store?',
    a: "We store client profile information and coverage data you enter. We don't access any external insurance systems.",
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. Cancel from your billing portal. Your data is retained for 30 days after cancellation.',
  },
  {
    q: 'Do you offer annual billing?',
    a: "Not yet — it's on our roadmap. Contact us for a custom annual quote.",
  },
]

export default function PricingPage() {
  return (
    <div className="bg-white text-gray-900">
      <Nav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Pricing that makes sense for agents
          </h1>
          <p className="text-lg text-gray-600 max-w-xl mx-auto">
            A fraction of what you&apos;d pay for a full AMS — with better gap analysis than any of them.
          </p>
        </div>

        {/* Pricing Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`border rounded-xl p-6 flex flex-col ${
                tier.featured
                  ? 'border-indigo-600 shadow-lg bg-indigo-50'
                  : 'border-gray-200 shadow-sm bg-white'
              }`}
            >
              {tier.featured && (
                <div className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-2">
                  Most popular
                </div>
              )}
              <h2 className="text-xl font-bold text-gray-900 mb-1">{tier.name}</h2>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-3xl font-bold text-gray-900">{tier.price}</span>
                <span className="text-gray-500 text-sm">{tier.period}</span>
              </div>
              <p className="text-sm text-gray-600 mb-6">{tier.description}</p>
              <ul className="space-y-2 mb-6 flex-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-green-500 mt-0.5">✓</span>
                    {f}
                  </li>
                ))}
                {tier.notIncluded.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-400">
                    <span className="mt-0.5">✕</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={tier.href}
                className={`text-center py-3 px-4 rounded-lg text-sm font-semibold transition-colors ${
                  tier.featured
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                    : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* Competitor Table */}
        <div className="mb-20">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">How we compare</h2>
          <p className="text-gray-600 mb-6">
            CoverageIQ is purpose-built for gap analysis. AMS platforms bolt it on as an afterthought.
          </p>
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Platform</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Starter Price</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Agency Price</th>
                  <th className="text-center px-4 py-3 text-gray-600 font-medium">Gap Analysis</th>
                  <th className="text-center px-4 py-3 text-gray-600 font-medium">MCP / AI</th>
                  <th className="text-center px-4 py-3 text-gray-600 font-medium">White-Label</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {competitors.map((c, i) => (
                  <tr key={c.name} className={i === 0 ? 'bg-indigo-50' : 'bg-white hover:bg-gray-50'}>
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      {c.name}
                      {i === 0 && (
                        <span className="ml-2 text-xs bg-indigo-600 text-white px-2 py-0.5 rounded-full">
                          You
                        </span>
                      )}
                    </td>
                    <td className={`px-4 py-3 ${i === 0 ? 'text-indigo-700 font-semibold' : 'text-gray-700'}`}>
                      {c.starter}
                    </td>
                    <td className={`px-4 py-3 ${i === 0 ? 'text-indigo-700 font-semibold' : 'text-gray-700'}`}>
                      {c.agency}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {c.gapAnalysis ? (
                        <span className="text-green-500 font-bold">✓</span>
                      ) : (
                        <span className="text-gray-300">✕</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {c.mcp ? (
                        <span className="text-green-500 font-bold">✓</span>
                      ) : (
                        <span className="text-gray-300">✕</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {typeof c.whiteLabel === 'boolean' ? (
                        c.whiteLabel ? (
                          <span className="text-green-500 font-bold">✓</span>
                        ) : (
                          <span className="text-gray-300">✕</span>
                        )
                      ) : (
                        <span className="text-xs text-gray-600">{c.whiteLabel}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto mb-20">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Frequently asked questions
          </h2>
          <div className="space-y-6">
            {faqs.map((faq) => (
              <div key={faq.q} className="border-b border-gray-100 pb-6">
                <h3 className="font-semibold text-gray-900 mb-2">{faq.q}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-indigo-600 rounded-2xl p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Start for free today</h2>
          <p className="text-indigo-200 mb-8">
            No credit card. 1 free client forever. Upgrade when you&apos;re ready.
          </p>
          <Link
            href="/dashboard"
            className="inline-block bg-white text-indigo-700 font-semibold px-8 py-4 rounded-xl hover:bg-indigo-50 transition-colors"
          >
            Get started free →
          </Link>
        </div>
      </div>
    </div>
  )
}
