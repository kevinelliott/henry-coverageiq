import { NextRequest, NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'
import { runGapAnalysis } from '@/lib/gap-engine'

type MCPTool = 'list_clients' | 'run_analysis' | 'get_report'

interface MCPRequest {
  tool: MCPTool
  input?: Record<string, string>
}

// MCP call log (in-memory for demo; use Supabase in production)
const mcpCallLog: Array<{ tool: string; at: string }> = []

export async function POST(request: NextRequest) {
  const apiKey = request.headers.get('X-API-Key') || request.headers.get('Authorization')?.replace('Bearer ', '')

  if (!apiKey) {
    return NextResponse.json({ error: 'Missing API key' }, { status: 401 })
  }

  try {
    const body: MCPRequest = await request.json()
    const { tool, input = {} } = body

    mcpCallLog.push({ tool, at: new Date().toISOString() })

    const supabase = getServiceClient()

    if (tool === 'list_clients') {
      const { data, error } = await supabase.from('clients').select('id, name, email, state').order('created_at', { ascending: false })
      if (error) {
        return NextResponse.json({ result: [] })
      }
      return NextResponse.json({ result: data })
    }

    if (tool === 'run_analysis') {
      const clientId = input.client_id
      if (!clientId) {
        return NextResponse.json({ error: 'client_id required' }, { status: 400 })
      }

      const { data: client } = await supabase.from('clients').select('*').eq('id', clientId).single()
      if (!client) {
        return NextResponse.json({ error: 'Client not found' }, { status: 404 })
      }

      const { gaps, score } = runGapAnalysis(client.coverage_data ?? {}, client.state ?? '', client.home_value ?? 0)
      const analysis = {
        id: crypto.randomUUID(),
        client_id: clientId,
        agent_id: client.agent_id,
        gaps,
        score,
        created_at: new Date().toISOString(),
      }

      await supabase.from('analyses').insert(analysis)
      return NextResponse.json({ result: analysis })
    }

    if (tool === 'get_report') {
      const clientId = input.client_id
      if (!clientId) {
        return NextResponse.json({ error: 'client_id required' }, { status: 400 })
      }

      const { data } = await supabase
        .from('analyses')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (!data) {
        return NextResponse.json({ error: 'No analysis found' }, { status: 404 })
      }

      return NextResponse.json({ result: data })
    }

    return NextResponse.json({ error: `Unknown tool: ${tool}` }, { status: 400 })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
