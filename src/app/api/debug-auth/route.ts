import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  let profile = null
  let profileError = null
  
  if (user) {
    const res = await supabase.from('profiles').select('role').eq('id', user.id).single()
    profile = res.data
    profileError = res.error
  }
  
  return NextResponse.json({
    user: user ? user.id : null,
    userError,
    profile,
    profileError
  })
}
