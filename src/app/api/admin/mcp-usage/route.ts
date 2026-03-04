import { NextRequest, NextResponse } from 'next/server'

function checkAdminKey(request: NextRequest): boolean {
  const key = request.headers.get('X-Admin-Key')
  return key === (process.env.ADMIN_KEY || 'dev-admin-key')
}

// In-memory call log (shared module state)
// In production, persist this to a Supabase table: mcp_calls(id, tool, api_key_hash, created_at)
const callLog: Array<{ tool: string; at: string }> = []

function logMcpCall(tool: string) {
  callLog.push({ tool, at: new Date().toISOString() })
  return logMcpCall // suppress unused warning
}
// Ensure the function is reachable so TS doesn't tree-shake it
void logMcpCall

export async function GET(request: NextRequest) {
  if (!checkAdminKey(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({
    total_calls: callLog.length,
    recent: callLog.slice(-50).reverse(),
    by_tool: callLog.reduce<Record<string, number>>((acc, c) => {
      acc[c.tool] = (acc[c.tool] ?? 0) + 1
      return acc
    }, {}),
  })
}
