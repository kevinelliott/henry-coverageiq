'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD',
  'MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC',
  'SD','TN','TX','UT','VT','VA','WA','WV','WI','WY',
]

export default function NewClientPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    state: 'CA',
    home_value: '',
    has_umbrella: false,
    umbrella_limit: '',
    liability_limit: '',
    has_flood: false,
    has_earthquake: false,
    auto_bodily_injury: '',
    life_coverage: false,
    disability_coverage: false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/v1/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          state: form.state,
          home_value: parseFloat(form.home_value) || 0,
          coverage_data: {
            has_umbrella: form.has_umbrella,
            umbrella_limit: form.umbrella_limit ? parseFloat(form.umbrella_limit) : undefined,
            liability_limit: form.liability_limit ? parseFloat(form.liability_limit) : undefined,
            has_flood: form.has_flood,
            has_earthquake: form.has_earthquake,
            auto_bodily_injury: form.auto_bodily_injury ? parseFloat(form.auto_bodily_injury) : undefined,
            life_coverage: form.life_coverage,
            disability_coverage: form.disability_coverage,
          },
        }),
      })
      if (res.ok) {
        const data = await res.json()
        router.push(`/dashboard/clients/${data.id}`)
      } else {
        alert('Failed to create client. Please try again.')
      }
    } catch {
      // Demo mode: navigate to dashboard
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const set = (field: string, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [field]: value }))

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
          <span className="text-sm text-gray-900">New Client</span>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Add New Client</h1>
          <p className="text-sm text-gray-500 mt-1">
            Enter the client&apos;s details and current coverage information.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Info */}
          <div className="border border-gray-200 bg-white shadow-sm rounded-xl p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Client Information</h2>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Sarah Johnson"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => set('email', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="sarah@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => set('phone', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="555-123-4567"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">State</label>
                  <select
                    value={form.state}
                    onChange={(e) => set('state', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    {US_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Home Value ($)</label>
                  <input
                    type="number"
                    value={form.home_value}
                    onChange={(e) => set('home_value', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="500000"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Coverage */}
          <div className="border border-gray-200 bg-white shadow-sm rounded-xl p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Current Coverage</h2>
            <div className="space-y-4">
              {/* Checkboxes */}
              {[
                { field: 'has_umbrella', label: 'Has Umbrella Policy' },
                { field: 'has_flood', label: 'Has Flood Insurance' },
                { field: 'has_earthquake', label: 'Has Earthquake Coverage' },
                { field: 'life_coverage', label: 'Has Life Insurance' },
                { field: 'disability_coverage', label: 'Has Disability Coverage' },
              ].map((item) => (
                <label key={item.field} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form[item.field as keyof typeof form] as boolean}
                    onChange={(e) => set(item.field, e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-700">{item.label}</span>
                </label>
              ))}

              <hr className="border-gray-100 my-2" />

              {/* Numeric limits */}
              {[
                { field: 'liability_limit', label: 'Liability Limit ($)', placeholder: '300000' },
                { field: 'umbrella_limit', label: 'Umbrella Limit ($)', placeholder: '1000000' },
                { field: 'auto_bodily_injury', label: 'Auto Bodily Injury Limit ($)', placeholder: '100000' },
              ].map((item) => (
                <div key={item.field}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{item.label}</label>
                  <input
                    type="number"
                    value={form[item.field as keyof typeof form] as string}
                    onChange={(e) => set(item.field, e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder={item.placeholder}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={loading || !form.name}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Client'}
            </button>
            <Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
