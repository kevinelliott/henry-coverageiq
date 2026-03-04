'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'

const mockClient = {
  id: '1',
  name: 'Sarah Johnson',
  email: 'sarah@example.com',
  phone: '555-123-4567',
  state: 'CA',
  home_value: 750000,
  created_at: '2026-01-15',
  coverage_data: {
    has_umbrella: false,
    liability_limit: 100000,
    has_flood: false,
    has_earthquake: false,
    auto_bodily_injury: 50000,
    life_coverage: false,
    disability_coverage: false,
  },
}

export default function ClientDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [analyzing, setAnalyzing] = useState(false)
  const client = mockClient // In production: fetch by params.id

  const runAnalysis = async () => {
    setAnalyzing(true)
    try {
      const res = await fetch(`/api/v1/clients/${params.id}/analyze`, {
        method: 'POST',
      })
      if (res.ok) {
        router.push(`/dashboard/clients/${params.id}/report`)
      } else {
        router.push(`/dashboard/clients/${params.id}/report`)
      }
    } catch {
      router.push(`/dashboard/clients/${params.id}/report`)
    } finally {
      setAnalyzing(false)
    }
  }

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
          <span className="text-sm text-gray-900">{client.name}</span>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{client.name}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {client.email} · {client.phone} · {client.state}
            </p>
            <p className="text-xs text-gray-400 mt-1">Client since {client.created_at}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/dashboard/clients/${params.id}/report`}
              className="border border-gray-200 text-gray-700 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              View Report
            </Link>
            <button
              onClick={runAnalysis}
              disabled={analyzing}
              className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:opacity-60 flex items-center gap-2"
            >
              {analyzing ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Analyzing...
                </>
              ) : (
                'Run Analysis'
              )}
            </button>
          </div>
        </div>

        {/* Client Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'State', value: client.state },
            { label: 'Home Value', value: `$${client.home_value.toLocaleString()}` },
            { label: 'Umbrella', value: client.coverage_data.has_umbrella ? 'Yes' : 'No' },
            { label: 'Flood', value: client.coverage_data.has_flood ? 'Yes' : 'No' },
          ].map((item) => (
            <div key={item.label} className="border border-gray-200 bg-white shadow-sm rounded-xl p-4">
              <p className="text-xs text-gray-500 mb-1">{item.label}</p>
              <p className="font-semibold text-gray-900">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Coverage Summary */}
        <div className="border border-gray-200 bg-white shadow-sm rounded-xl p-6 mb-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Coverage Summary</h2>
          <div className="space-y-3">
            {[
              { label: 'Umbrella Policy', value: client.coverage_data.has_umbrella ? 'Yes' : 'No', ok: client.coverage_data.has_umbrella },
              { label: 'Liability Limit', value: client.coverage_data.liability_limit ? `$${client.coverage_data.liability_limit.toLocaleString()}` : 'Not set', ok: (client.coverage_data.liability_limit ?? 0) >= 300000 },
              { label: 'Flood Insurance', value: client.coverage_data.has_flood ? 'Yes' : 'No', ok: client.coverage_data.has_flood },
              { label: 'Earthquake Coverage', value: client.coverage_data.has_earthquake ? 'Yes' : 'No', ok: client.coverage_data.has_earthquake },
              { label: 'Auto BI Limit', value: client.coverage_data.auto_bodily_injury ? `$${client.coverage_data.auto_bodily_injury.toLocaleString()}` : 'Not set', ok: (client.coverage_data.auto_bodily_injury ?? 0) >= 100000 },
              { label: 'Life Insurance', value: client.coverage_data.life_coverage ? 'Yes' : 'No', ok: client.coverage_data.life_coverage },
              { label: 'Disability Coverage', value: client.coverage_data.disability_coverage ? 'Yes' : 'No', ok: client.coverage_data.disability_coverage },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-600">{row.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">{row.value}</span>
                  <span className={`w-2 h-2 rounded-full ${row.ok ? 'bg-green-400' : 'bg-red-400'}`} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Run Analysis CTA */}
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 text-center">
          <p className="font-semibold text-gray-900 mb-2">Ready to find coverage gaps?</p>
          <p className="text-sm text-gray-600 mb-4">
            Run an analysis to generate a full risk report with specific recommendations.
          </p>
          <button
            onClick={runAnalysis}
            disabled={analyzing}
            className="bg-indigo-600 text-white text-sm px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors font-semibold disabled:opacity-60"
          >
            {analyzing ? 'Analyzing...' : 'Run Gap Analysis →'}
          </button>
        </div>
      </div>
    </div>
  )
}
