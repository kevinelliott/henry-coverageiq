import { NextRequest, NextResponse } from 'next/server'

function checkAdminKey(request: NextRequest): boolean {
  const key = request.headers.get('X-Admin-Key')
  return key === (process.env.ADMIN_KEY || 'dev-admin-key')
}

export async function GET(request: NextRequest) {
  if (!checkAdminKey(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({
    status: 'ok',
    version: '1.0.0',
    endpoints: [
      '/api/admin/stats',
      '/api/admin/users',
      '/api/admin/subscriptions',
      '/api/admin/mcp-usage',
    ],
  })
}
