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

  try {
    const supabase = getServiceClient()

    const [profilesRes, clientsRes, analysesRes] = await Promise.all([
      supabase.from('profiles').select('id, plan', { count: 'exact' }),
      supabase.from('clients').select('id', { count: 'exact' }),
      supabase.from('analyses').select('id', { count: 'exact' }),
    ])

    const profiles = profilesRes.data ?? []
    const starterCount = profiles.filter((p) => p.plan === 'starter').length
    const agencyCount = profiles.filter((p) => p.plan === 'agency').length
    const mrr = starterCount * 49 + agencyCount * 199

    return NextResponse.json({
      users: profilesRes.count ?? 0,
      clients: clientsRes.count ?? 0,
      analyses: analysesRes.count ?? 0,
      mrr,
      plan_breakdown: {
        free: profiles.filter((p) => p.plan === 'free').length,
        starter: starterCount,
        agency: agencyCount,
      },
    })
  } catch {
    return NextResponse.json({
      users: 0,
      clients: 0,
      analyses: 0,
      mrr: 0,
      plan_breakdown: { free: 0, starter: 0, agency: 0 },
    })
  }
}
