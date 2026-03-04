import { NextRequest, NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'

export async function GET() {
  try {
    const supabase = getServiceClient()
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      // Return mock data if Supabase not configured
      return NextResponse.json([
        {
          id: 'demo-1',
          name: 'Sarah Johnson',
          email: 'sarah@example.com',
          phone: '555-123-4567',
          state: 'CA',
          home_value: 750000,
          coverage_data: { has_umbrella: false, liability_limit: 100000 },
          created_at: new Date().toISOString(),
        },
      ])
    }

    return NextResponse.json(data)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, state, home_value, coverage_data } = body

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const supabase = getServiceClient()
    const newClient = {
      id: crypto.randomUUID(),
      agent_id: 'demo-agent',
      name,
      email: email ?? '',
      phone: phone ?? '',
      state: state ?? '',
      home_value: home_value ?? 0,
      coverage_data: coverage_data ?? {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const { data, error } = await supabase.from('clients').insert(newClient).select().single()

    if (error) {
      // Return mock response if Supabase not configured
      return NextResponse.json(newClient, { status: 201 })
    }

    return NextResponse.json(data, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
