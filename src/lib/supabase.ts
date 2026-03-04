import { createClient } from '@supabase/supabase-js'

// Supabase Schema:
// -- profiles: id uuid PK, user_id uuid, email text, full_name text, plan text, stripe_customer_id text, created_at timestamptz
// -- clients: id uuid PK, agent_id uuid, name text, email text, phone text, state text, home_value numeric, coverage_data jsonb, created_at timestamptz, updated_at timestamptz
// -- analyses: id uuid PK, client_id uuid, agent_id uuid, gaps jsonb, score int, created_at timestamptz

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key'
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-service-key'

export const supabase = createClient(url, anonKey)

export function getServiceClient() {
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export type Profile = {
  id: string
  user_id: string
  email: string
  full_name: string
  plan: 'free' | 'starter' | 'agency'
  stripe_customer_id: string | null
  created_at: string
}

export type Client = {
  id: string
  agent_id: string
  name: string
  email: string
  phone: string
  state: string
  home_value: number
  coverage_data: CoverageData
  created_at: string
  updated_at: string
}

export type CoverageData = {
  has_umbrella?: boolean
  umbrella_limit?: number
  liability_limit?: number
  has_flood?: boolean
  has_earthquake?: boolean
  auto_bodily_injury?: number
  life_coverage?: boolean
  disability_coverage?: boolean
}

export type Analysis = {
  id: string
  client_id: string
  agent_id: string
  gaps: Gap[]
  score: number
  created_at: string
}

export type Gap = {
  severity: 'critical' | 'warning' | 'opportunity'
  title: string
  description: string
  recommendation: string
}
