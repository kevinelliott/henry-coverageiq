import Nav from '@/components/Nav'
import Link from 'next/link'

const bentoItems = [
  {
    title: 'Instant Gap Detection',
    description:
      'Our rules engine checks 8 coverage dimensions simultaneously — umbrella gaps, liability limits, flood exposure, earthquake zones, and more. What used to take hours takes seconds.',
    icon: '🔍',
    span: 'md:col-span-2',
    bg: 'bg-indigo-50',
  },
  {
    title: 'Coverage Score',
    description: 'Every client gets a 0–100 score. Prioritize outreach at a glance.',
    icon: '📊',
    span: '',
    bg: 'bg-white',
  },
  {
    title: 'State-Aware Analysis',
    description: 'Earthquake rules auto-apply in CA, OR, WA, AK. Flood zones factored in.',
    icon: '🗺️',
    span: '',
    bg: 'bg-amber-50',
  },
  {
    title: 'Cross-Sell Intelligence',
    description:
      'Life insurance and disability gaps are automatically flagged as revenue opportunities — with client-ready talking points.',
    icon: '💡',
    span: 'md:col-span-2',
    bg: 'bg-green-50',
  },
  {
    title: 'REST API',
    description: 'Full CRUD + analysis endpoints. Integrate with any AMS.',
    icon: '🔌',
    span: '',
    bg: 'bg-purple-50',
  },
  {
    title: 'MCP Server',
    description: 'Claude and other AI agents can call CoverageIQ via Model Context Protocol.',
    icon: '🤖',
    span: '',
    bg: 'bg-blue-50',
  },
  {
    title: 'White-Label Reports',
    description:
      'Agency plan generates branded PDF risk reports — your logo, your colors. Leave a lasting impression with clients.',
    icon: '📋',
    span: '',
    bg: 'bg-rose-50',
  },
  {
    title: 'Team Seats',
    description: 'Multiple agents, one agency account. Shared client database with role permissions.',
    icon: '👥',
    span: 'md:col-span-2',
    bg: 'bg-indigo-50',
  },
]

const gapRules = [
  { rule: 'Home value > $500K + no umbrella', severity: 'critical', result: 'Missing Umbrella Policy' },
  { rule: 'Liability limit < $300K', severity: 'warning', result: 'Low Liability Limit' },
  { rule: 'Umbrella limit < $1M', severity: 'warning', result: 'Low Umbrella Limit' },
  { rule: 'No flood insurance', severity: 'warning', result: 'No Flood Insurance' },
  { rule: 'No earthquake (CA/OR/WA/AK)', severity: 'warning', result: 'No Earthquake Coverage' },
  { rule: 'Auto BI < $100K', severity: 'warning', result: 'Low Auto BI Limit' },
  { rule: 'No life insurance', severity: 'opportunity', result: 'Cross-sell: Life' },
  { rule: 'No disability coverage', severity: 'opportunity', result: 'Cross-sell: Disability' },
]

export default function FeaturesPage() {
  return (
    <div className="bg-white text-gray-900">
      <Nav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Built for how agents actually work
          </h1>
          <p className="text-lg text-gray-600 max-w-xl mx-auto">
            Every feature in CoverageIQ exists to help you find gaps faster, have better client
            conversations, and close more policies.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-20">
          {bentoItems.map((item) => (
            <div
              key={item.title}
              className={`${item.span} ${item.bg} border border-gray-200 rounded-xl p-6`}
            >
              <div className="text-3xl mb-3">{item.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>

        {/* Gap Analysis Rules */}
        <div className="mb-20">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Gap Analysis Rules</h2>
          <p className="text-gray-600 mb-6">
            CoverageIQ applies these 8 rules on every analysis. Rules are based on industry
            standards and state-specific requirements.
          </p>
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Condition</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Severity</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Gap Found</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {gapRules.map((rule) => (
                  <tr key={rule.rule} className="bg-white hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-700 font-mono text-xs">{rule.rule}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full uppercase ${
                          rule.severity === 'critical'
                            ? 'bg-red-100 text-red-700'
                            : rule.severity === 'warning'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {rule.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{rule.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Scoring */}
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-8 mb-20">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Coverage Scoring Formula</h2>
          <div className="bg-white border border-indigo-100 rounded-lg p-4 font-mono text-sm text-gray-800 mb-4">
            score = max(0, 100 − (critical × 20) − (warning × 10) − (opportunity × 5))
          </div>
          <p className="text-gray-600 text-sm">
            A client with 1 critical gap, 2 warnings, and 1 opportunity scores{' '}
            <strong>100 − 20 − 20 − 5 = 55</strong>. Scores below 60 trigger urgent review recommendations.
          </p>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/dashboard"
            className="inline-block bg-indigo-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-indigo-700 transition-colors"
          >
            Start analyzing clients →
          </Link>
          <p className="mt-3 text-sm text-gray-500">Free for your first client. No credit card.</p>
        </div>
      </div>
    </div>
  )
}
