import { NextRequest, NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'

function checkAdminKey(request: NextRequest): boolean {
  const key = request.headers.get('X-Admin-Key')
  return key === (process.env.ADMIN_KEY || 'dev-admin-key')
}

export async function GET(request: NextRequest) {
  if (!checkAdminKey(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get('page') ?? '1')
  const limit = parseInt(searchParams.get('limit') ?? '20')
  const offset = (page - 1) * limit

  try {
    const supabase = getServiceClient()
    const { data, count, error } = await supabase
      .from('profiles')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      return NextResponse.json({ users: [], total: 0, page, limit })
    }

    return NextResponse.json({ users: data, total: count ?? 0, page, limit })
  } catch {
    return NextResponse.json({ users: [], total: 0, page, limit })
  }
}
