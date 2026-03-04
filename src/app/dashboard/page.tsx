'use client'

import { useState } from 'react'
import Link from 'next/link'

type MockClient = {
  id: string
  name: string
  email: string
  state: string
  score: number | null
  lastAnalyzed: string | null
}

const mockClients: MockClient[] = [
  { id: '1', name: 'Sarah Johnson', email: 'sarah@example.com', state: 'CA', score: 52, lastAnalyzed: '2026-02-28' },
  { id: '2', name: 'Mike Torres', email: 'mike@example.com', state: 'TX', score: 78, lastAnalyzed: '2026-02-25' },
  { id: '3', name: 'Linda Chen', email: 'linda@example.com', state: 'WA', score: 35, lastAnalyzed: '2026-02-20' },
  { id: '4', name: 'Robert Davis', email: 'robert@example.com', state: 'FL', score: null, lastAnalyzed: null },
]

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) {
    return (
      <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">
        Not analyzed
      </span>
    )
  }
  const color =
    score >= 80 ? 'bg-green-100 text-green-700' :
    score >= 60 ? 'bg-yellow-100 text-yellow-700' :
    'bg-red-100 text-red-700'
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${color}`}>
      {score}
    </span>
  )
}

export default function DashboardPage() {
  const [clients] = useState<MockClient[]>(mockClients)

  return (
    <div className="bg-white min-h-screen">
      {/* Dashboard Nav */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-7 h-7 bg-indigo-600 rounded flex items-center justify-center">
                <span className="text-white font-bold text-xs">IQ</span>
              </div>
              <span className="font-semibold text-gray-900 text-sm">CoverageIQ</span>
            </Link>
            <span className="text-gray-300">/</span>
            <span className="text-sm text-gray-600">Dashboard</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">Free Plan</span>
            <Link
              href="/pricing"
              className="bg-indigo-600 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              Upgrade
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
            <p className="text-sm text-gray-500 mt-1">{clients.length} clients · Free plan (1 client limit)</p>
          </div>
          <Link
            href="/dashboard/clients/new"
            className="bg-indigo-600 text-white text-sm px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors font-medium flex items-center gap-2"
          >
            <span>+</span> New Client
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Clients', value: clients.length.toString() },
            { label: 'Analyzed', value: clients.filter((c) => c.score !== null).length.toString() },
            { label: 'Avg Score', value: Math.round(clients.filter((c) => c.score !== null).reduce((s, c) => s + (c.score ?? 0), 0) / clients.filter((c) => c.score !== null).length).toString() },
            { label: 'Critical Gaps', value: '3' },
          ].map((stat) => (
            <div key={stat.label} className="border border-gray-200 bg-white shadow-sm rounded-xl p-4">
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Client Table */}
        <div className="border border-gray-200 bg-white shadow-sm rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Client</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">State</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Coverage Score</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Last Analysis</th>
                <th className="text-right px-4 py-3 text-gray-600 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {clients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{client.name}</p>
                      <p className="text-xs text-gray-500">{client.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-gray-600">{client.state}</td>
                  <td className="px-4 py-4">
                    <ScoreBadge score={client.score} />
                  </td>
                  <td className="px-4 py-4 text-gray-500 text-xs">
                    {client.lastAnalyzed ?? '—'}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/dashboard/clients/${client.id}`}
                        className="text-xs text-indigo-600 hover:underline font-medium"
                      >
                        View
                      </Link>
                      {client.score !== null && (
                        <Link
                          href={`/dashboard/clients/${client.id}/report`}
                          className="text-xs text-gray-600 hover:underline"
                        >
                          Report
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Upgrade Banner */}
        <div className="mt-6 bg-indigo-50 border border-indigo-100 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="font-semibold text-gray-900 text-sm">You&apos;re on the Free plan</p>
            <p className="text-xs text-gray-600 mt-0.5">Limited to 1 client. Upgrade to Starter for 25 clients.</p>
          </div>
          <Link
            href="/pricing"
            className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            Upgrade — $49/mo
          </Link>
        </div>
      </div>
    </div>
  )
}
