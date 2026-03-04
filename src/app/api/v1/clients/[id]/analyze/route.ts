import { NextRequest, NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'
import { runGapAnalysis } from '@/lib/gap-engine'

type Params = { params: Promise<{ id: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  const { id } = await params
  try {
    const supabase = getServiceClient()

    // Fetch client
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single()

    if (clientError || !client) {
      // Demo mode: run analysis on mock data
      const mockCoverage = {
        has_umbrella: false,
        liability_limit: 100000,
        has_flood: false,
        has_earthquake: false,
        auto_bodily_injury: 50000,
        life_coverage: false,
        disability_coverage: false,
      }
      const { gaps, score } = runGapAnalysis(mockCoverage, 'CA', 750000)
      return NextResponse.json({
        id: crypto.randomUUID(),
        client_id: id,
        agent_id: 'demo-agent',
        gaps,
        score,
        created_at: new Date().toISOString(),
      })
    }

    const { gaps, score } = runGapAnalysis(
      client.coverage_data ?? {},
      client.state ?? '',
      client.home_value ?? 0
    )

    const analysis = {
      id: crypto.randomUUID(),
      client_id: id,
      agent_id: client.agent_id,
      gaps,
      score,
      created_at: new Date().toISOString(),
    }

    // Save analysis
    await supabase.from('analyses').insert(analysis)

    return NextResponse.json(analysis)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
