import Nav from '@/components/Nav'

export default function DocsPage() {
  return (
    <div className="bg-white text-gray-900">
      <Nav />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">API Documentation</h1>
          <p className="text-lg text-gray-600">
            CoverageIQ provides a REST API and Model Context Protocol (MCP) server for integrating gap
            analysis into your workflow.
          </p>
        </div>

        {/* Auth */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication</h2>
          <p className="text-gray-600 mb-4">
            Include your API key in the{' '}
            <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">Authorization</code> header:
          </p>
          <div className="bg-gray-900 rounded-xl p-4 font-mono text-sm text-green-400 overflow-x-auto">
            {`Authorization: Bearer YOUR_API_KEY`}
          </div>
        </section>

        {/* Base URL */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Base URL</h2>
          <div className="bg-gray-900 rounded-xl p-4 font-mono text-sm text-blue-400">
            https://coverageiq.vercel.app/api/v1
          </div>
        </section>

        {/* Clients API */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Clients</h2>
          <div className="space-y-6">
            {[
              {
                method: 'GET',
                path: '/clients',
                desc: 'List all clients for the authenticated agent.',
                response: `[
  {
    "id": "uuid",
    "name": "Sarah Johnson",
    "email": "sarah@example.com",
    "phone": "555-1234",
    "state": "CA",
    "home_value": 750000,
    "coverage_data": { "has_umbrella": false, "has_flood": false },
    "created_at": "2026-01-01T00:00:00Z"
  }
]`,
              },
              {
                method: 'POST',
                path: '/clients',
                desc: 'Create a new client.',
                body: `{
  "name": "Sarah Johnson",
  "email": "sarah@example.com",
  "phone": "555-1234",
  "state": "CA",
  "home_value": 750000,
  "coverage_data": {
    "has_umbrella": false,
    "liability_limit": 100000,
    "has_flood": false,
    "has_earthquake": false,
    "auto_bodily_injury": 50000,
    "life_coverage": false,
    "disability_coverage": false
  }
}`,
              },
              {
                method: 'GET',
                path: '/clients/:id',
                desc: 'Get a single client by ID.',
              },
              {
                method: 'PATCH',
                path: '/clients/:id',
                desc: 'Update client data.',
              },
              {
                method: 'DELETE',
                path: '/clients/:id',
                desc: 'Delete a client and all their analyses.',
              },
            ].map((ep) => (
              <div key={ep.path + ep.method} className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded font-mono ${
                      ep.method === 'GET'
                        ? 'bg-blue-100 text-blue-700'
                        : ep.method === 'POST'
                        ? 'bg-green-100 text-green-700'
                        : ep.method === 'PATCH'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {ep.method}
                  </span>
                  <code className="text-sm font-mono text-gray-800">/api/v1{ep.path}</code>
                </div>
                <div className="p-4">
                  <p className="text-sm text-gray-600 mb-3">{ep.desc}</p>
                  {ep.body && (
                    <>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Request Body</p>
                      <pre className="bg-gray-900 rounded-lg p-3 text-xs text-green-400 overflow-x-auto">{ep.body}</pre>
                    </>
                  )}
                  {ep.response && (
                    <>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 mt-3">Response</p>
                      <pre className="bg-gray-900 rounded-lg p-3 text-xs text-blue-300 overflow-x-auto">{ep.response}</pre>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Analyze API */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Gap Analysis</h2>
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-200">
              <span className="text-xs font-bold px-2 py-0.5 rounded font-mono bg-green-100 text-green-700">POST</span>
              <code className="text-sm font-mono text-gray-800">/api/v1/clients/:id/analyze</code>
            </div>
            <div className="p-4">
              <p className="text-sm text-gray-600 mb-4">
                Runs the gap analysis engine against the client&apos;s coverage data. Returns gap list and coverage score.
              </p>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Response</p>
              <pre className="bg-gray-900 rounded-lg p-3 text-xs text-blue-300 overflow-x-auto">{`{
  "id": "analysis-uuid",
  "client_id": "client-uuid",
  "score": 52,
  "gaps": [
    {
      "severity": "critical",
      "title": "Missing Umbrella Policy",
      "description": "Home value $750K with no umbrella coverage.",
      "recommendation": "Add a personal umbrella policy with at least $1M coverage."
    },
    {
      "severity": "warning",
      "title": "No Flood Insurance",
      "description": "Standard homeowners policies do not cover flood damage.",
      "recommendation": "Consider an NFIP policy or private flood insurance."
    }
  ],
  "created_at": "2026-01-01T00:00:00Z"
}`}</pre>
            </div>
          </div>
        </section>

        {/* MCP */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">MCP Server</h2>
          <p className="text-gray-600 mb-6">
            CoverageIQ exposes a Model Context Protocol server at{' '}
            <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">/api/mcp</code>.
            This allows Claude and other MCP-compatible AI agents to call CoverageIQ tools directly.
          </p>
          <div className="space-y-4">
            {[
              {
                tool: 'list_clients',
                desc: 'Returns all clients for the authenticated agent.',
                input: '{}',
              },
              {
                tool: 'run_analysis',
                desc: 'Runs gap analysis for a client.',
                input: '{ "client_id": "uuid" }',
              },
              {
                tool: 'get_report',
                desc: 'Retrieves the latest analysis report for a client.',
                input: '{ "client_id": "uuid" }',
              },
            ].map((tool) => (
              <div key={tool.tool} className="border border-gray-200 bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-mono">
                    TOOL
                  </span>
                  <code className="text-sm font-mono text-gray-800">{tool.tool}</code>
                </div>
                <p className="text-sm text-gray-600 mb-2">{tool.desc}</p>
                <code className="text-xs font-mono text-gray-500">Input: {tool.input}</code>
              </div>
            ))}
          </div>
          <div className="mt-4 bg-blue-50 border border-blue-100 rounded-xl p-4">
            <p className="text-sm text-blue-800">
              <strong>MCP Endpoint:</strong>{' '}
              <code className="font-mono">POST https://coverageiq.vercel.app/api/mcp</code>
              <br />
              Pass <code className="font-mono">X-API-Key</code> header with your API key.
            </p>
          </div>
        </section>

        {/* Rate Limits */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Rate Limits</h2>
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Plan</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Requests/min</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Analyses/mo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr><td className="px-4 py-3">Free</td><td className="px-4 py-3">10</td><td className="px-4 py-3">1</td></tr>
                <tr><td className="px-4 py-3">Starter</td><td className="px-4 py-3">60</td><td className="px-4 py-3">Unlimited</td></tr>
                <tr><td className="px-4 py-3">Agency</td><td className="px-4 py-3">300</td><td className="px-4 py-3">Unlimited</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}
