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
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, plan, stripe_customer_id, created_at')
      .neq('plan', 'free')
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ subscriptions: [] })
    }

    return NextResponse.json({ subscriptions: data })
  } catch {
    return NextResponse.json({ subscriptions: [] })
  }
}
