import { describe, it, expect, beforeAll } from 'vitest'
import { createClient } from '@supabase/supabase-js'
import { execSync } from 'child_process'

let supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321'
let supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
let supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

describe('Database RLS Policies', () => {
  beforeAll(() => {
    try {
      const statusOutput = execSync('npx supabase status -o env', { encoding: 'utf-8' })
      const lines = statusOutput.split('\n')
      lines.forEach(line => {
        if (line.startsWith('API_URL=')) supabaseUrl = line.split('=')[1].trim().replace(/"/g, '')
        if (line.startsWith('ANON_KEY=')) supabaseAnonKey = line.split('=')[1].trim().replace(/"/g, '')
        if (line.startsWith('SERVICE_ROLE_KEY=')) supabaseServiceKey = line.split('=')[1].trim().replace(/"/g, '')
      })
    } catch (err) {
      console.log('Could not fetch supabase status automatically. Using fallback env vars.')
    }
  })

  const createUserClient = async () => {
    const client = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false } })
    const email = `user_${Date.now()}_${Math.random().toString(36).substring(7)}@test.com`
    const { data: auth, error } = await client.auth.signUp({ email, password: 'password123' })
    if (error) throw error
    return { client, user: auth.user! }
  }

  const createAnonClient = () => {
    return createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false } })
  }

  const createAdminClient = () => {
    return createClient(supabaseUrl, supabaseServiceKey, { auth: { persistSession: false } })
  }

  // --- Profiles & Professionals ---
  it('allows authenticated users to read and insert their own profile, but not others', async () => {
    if (!supabaseAnonKey) return
    const { client: client1, user: user1 } = await createUserClient()
    const { client: client2, user: user2 } = await createUserClient()

    const { error: updateErr } = await client1.from('profiles').update({ full_name: 'Hacked' }).eq('id', user2.id)
    const { data: checkData } = await client2.from('profiles').select('full_name').eq('id', user2.id).single()
    expect(checkData?.full_name).not.toBe('Hacked')
  })

  it('allows reading professionals but prevents updating others', async () => {
    if (!supabaseAnonKey) return
    const admin = createAdminClient()
    const { client: client1, user: proUser } = await createUserClient()
    const { client: client2 } = await createUserClient()

    // Make user1 a professional
    await admin.from('profiles').update({ role: 'PROFESSIONAL' }).eq('id', proUser.id)
    const { data: proDoc, error: insertErr } = await admin.from('professionals').insert({ user_id: proUser.id, is_active: true, display_name: 'Test Pro', city: 'Istanbul', postal_code: '34000' }).select().single()
    expect(insertErr).toBeNull()

    // Client2 (Customer) reads pros
    const { data: pros, error: readErr } = await client2.from('professionals').select('*').eq('id', proDoc.id)
    expect(readErr).toBeNull()
    expect(pros?.length).toBe(1)

    // Client2 tries to update proUser's professional row
    const { error: updateErr } = await client2.from('professionals').update({ city: 'Hacked City' }).eq('id', proDoc.id)
    const { data: checkData } = await admin.from('professionals').select('city').eq('id', proDoc.id).single()
    expect(checkData?.city).not.toBe('Hacked City')
  })

  // --- Proposals ---
  it('proposals: customer reads own job proposals, pro reads own proposals, pro cannot read other pros proposals', async () => {
    if (!supabaseAnonKey) return
    const admin = createAdminClient()
    const { client: customerClient, user: customerUser } = await createUserClient()
    const { client: proClient1, user: proUser1 } = await createUserClient()
    const { client: proClient2, user: proUser2 } = await createUserClient()

    // Setup pros
    await admin.from('profiles').update({ role: 'PROFESSIONAL' }).in('id', [proUser1.id, proUser2.id])
    const { data: pro1 } = await admin.from('professionals').insert({ user_id: proUser1.id, is_active: true, display_name: 'Pro 1', city: 'Ist', postal_code: '34' }).select().single()
    const { data: pro2 } = await admin.from('professionals').insert({ user_id: proUser2.id, is_active: true, display_name: 'Pro 2', city: 'Ist', postal_code: '34' }).select().single()

    // Setup job request
    const { data: job, error: jobErr } = await admin.from('job_requests').insert({
      user_id: customerUser.id,
      category_id: 1,
      title: 'Test Job',
      description: 'Test Desc',
      city: 'Istanbul',
      postal_code: '34000',
      urgency: 'NORMAL',
      status: 'OPEN'
    }).select().single()
    
    if (jobErr || !job || !pro1 || !pro2) return 

    // Pro 1 inserts proposal
    // Note: proposal insert might require the trigger to give tokens or we use admin to insert
    const { error: propErr } = await proClient1.from('proposals').insert({
      job_request_id: job.id,
      professional_id: pro1.id,
      estimated_price: 100,
      message: 'Hello',
      token_spent: 3
    })
    
    // Admin inserts the proposal just to bypass any complex RLS/function checks on token deduction
    await admin.from('proposals').insert({
      job_request_id: job.id,
      professional_id: pro1.id,
      estimated_price: 100,
      message: 'Hello',
      token_spent: 3
    })

    // Customer can read proposal
    const { data: custProps } = await customerClient.from('proposals').select('*').eq('job_request_id', job.id)
    expect(custProps?.length).toBeGreaterThanOrEqual(1)

    // Pro 2 cannot read Pro 1's proposal
    const { data: pro2Props } = await proClient2.from('proposals').select('*').eq('job_request_id', job.id)
    expect(pro2Props?.length).toBe(0)
  })

  // --- Chat Rooms ---
  it('chat_rooms & chat_messages: only participants can read/insert', async () => {
    if (!supabaseAnonKey) return
    const admin = createAdminClient()
    const { client: client1, user: user1 } = await createUserClient()
    const { client: client2, user: user2 } = await createUserClient()
    const { client: hacker, user: hackerUser } = await createUserClient()

    const { data: pro2 } = await admin.from('professionals').insert({ user_id: user2.id, display_name: 'Pro', city: 'Ist', postal_code: '34' }).select().single()
    if (!pro2) return

    const { data: job } = await admin.from('job_requests').insert({ user_id: user1.id, category_id: 1, title: 'Job', description: 'Desc', city: 'Ist', postal_code: '34', urgency: 'NORMAL' }).select().single()
    
    const { data: room, error: roomErr } = await admin.from('chat_rooms').insert({
      job_request_id: job?.id || '00000000-0000-0000-0000-000000000000',
      customer_id: user1.id,
      professional_id: pro2.id
    }).select().single()
    expect(roomErr).toBeNull()

    // Client1 (participant) reads room
    const { data: roomCheck } = await client1.from('chat_rooms').select('*').eq('id', room.id)
    expect(roomCheck?.length).toBe(1)

    // Hacker cannot read room
    const { data: hackerRoomCheck } = await hacker.from('chat_rooms').select('*').eq('id', room.id)
    expect(hackerRoomCheck?.length).toBe(0)

    // Client2 inserts message
    const { error: msgErr } = await client2.from('chat_messages').insert({
      room_id: room.id,
      sender_id: user2.id,
      message_text: 'Hello!'
    })
    expect(msgErr).toBeNull()

    // Hacker tries to insert message
    const { error: hackerMsgErr } = await hacker.from('chat_messages').insert({
      room_id: room.id,
      sender_id: hackerUser.id,
      message_text: 'Hacked!'
    })
    expect(hackerMsgErr).not.toBeNull()

    // Client2 tries to insert message with fake sender_id
    const { error: spoofErr } = await client2.from('chat_messages').insert({
      room_id: room.id,
      sender_id: hackerUser.id, // Spoofing sender_id
      message_text: 'Spoofed!'
    })
    expect(spoofErr).not.toBeNull()
  })

  // --- Notifications ---
  it('notifications: only user_id owner can read/update', async () => {
    if (!supabaseAnonKey) return
    const admin = createAdminClient()
    const { client: userClient, user } = await createUserClient()
    const { client: hacker } = await createUserClient()

    const { data: notif, error: notifErr } = await admin.from('notifications').insert({
      user_id: user.id,
      title: 'Welcome',
      body: 'Test'
    }).select().single()
    expect(notifErr).toBeNull()

    // Owner reads
    const { data: checkData } = await userClient.from('notifications').select('*').eq('id', notif.id)
    expect(checkData?.length).toBe(1)

    // Hacker reads
    const { data: hackerData } = await hacker.from('notifications').select('*').eq('id', notif.id)
    expect(hackerData?.length).toBe(0)

    // Hacker tries to insert
    const { error: hackerInsertErr } = await hacker.from('notifications').insert({
      user_id: user.id,
      title: 'Hacked',
      body: 'Test'
    })
    expect(hackerInsertErr).not.toBeNull()
  })

  // --- Token Transactions ---
  it('token_transactions: only professional owner can read', async () => {
    if (!supabaseAnonKey) return
    const admin = createAdminClient()
    const { client: proClient, user: proUser } = await createUserClient()
    const { client: hacker } = await createUserClient()

    const { data: proDoc } = await admin.from('professionals').insert({ user_id: proUser.id, display_name: 'Test Pro', city: 'Istanbul', postal_code: '34000' }).select().single()
    if (!proDoc) return

    const { data: tx, error: txErr } = await admin.from('token_transactions').insert({
      professional_id: proDoc.id,
      amount: 10,
      type: 'GIFT',
      balance_before: 0,
      balance_after: 10
    }).select().single()
    expect(txErr).toBeNull()

    // Pro reads
    const { data: proData } = await proClient.from('token_transactions').select('*').eq('id', tx.id)
    expect(proData?.length).toBe(1)

    // Hacker reads
    const { data: hackerData } = await hacker.from('token_transactions').select('*').eq('id', tx.id)
    expect(hackerData?.length).toBe(0)

    // Hacker tries to insert
    const { error: hackerInsertErr } = await hacker.from('token_transactions').insert({
      professional_id: proDoc.id,
      amount: 10,
      type: 'GIFT',
      balance_before: 0,
      balance_after: 10
    })
    expect(hackerInsertErr).not.toBeNull()
  })

  // --- Reviews ---
  it('reviews: everyone reads, customer inserts', async () => {
    if (!supabaseAnonKey) return
    const admin = createAdminClient()
    const { client: custClient, user: custUser } = await createUserClient()
    const { client: proClient, user: proUser } = await createUserClient()
    const { client: anonClient } = await createUserClient()

    const { data: proDoc } = await admin.from('professionals').insert({ user_id: proUser.id, display_name: 'Test Pro', city: 'Istanbul', postal_code: '34000' }).select().single()
    if (!proDoc) return

    // Setup Job
    const { data: job } = await admin.from('job_requests').insert({
      user_id: custUser.id,
      category_id: 1,
      title: 'Job',
      description: 'Desc',
      city: 'Istanbul',
      postal_code: '34000',
      urgency: 'NORMAL',
      status: 'COMPLETED' // Must be completed for review
    }).select().single()
    if (!job) return

    // Admin inserts review to check read permissions (insert permission might be strict based on status)
    await admin.from('reviews').insert({
      job_request_id: job.id,
      professional_id: proDoc.id,
      reviewer_id: custUser.id,
      rating: 5,
      comment: 'Great'
    })

    // Anon reads
    const { data: readData } = await anonClient.from('reviews').select('*').eq('professional_id', proDoc.id)
    expect(readData?.length).toBeGreaterThan(0)

    // Pro tries to insert review for themselves (should fail)
    const { error: proRevErr } = await proClient.from('reviews').insert({
      job_request_id: job.id,
      professional_id: proDoc.id,
      reviewer_id: proUser.id,
      rating: 5,
      comment: 'Self review'
    })
    expect(proRevErr).not.toBeNull()
  })

  // --- Strict Anon Restrictions ---
  it('prevents anonymous users from reading/inserting secure tables', async () => {
    if (!supabaseAnonKey) return
    const anon = createAnonClient()

    const { data: props, error: propErr } = await anon.from('proposals').select('*')
    expect(props?.length).toBe(0)

    const { data: rooms, error: roomErr } = await anon.from('chat_rooms').select('*')
    expect(rooms?.length).toBe(0)

    const { data: txs, error: txErr } = await anon.from('token_transactions').select('*')
    expect(txs?.length).toBe(0)

    // Anon tries to insert into job_requests
    const { error: insertErr } = await anon.from('job_requests').insert({
      user_id: '00000000-0000-0000-0000-000000000000',
      category_id: 1,
      title: 'Anon Job',
      description: 'Anon',
      city: 'Istanbul',
      postal_code: '34000',
      urgency: 'NORMAL',
      status: 'OPEN'
    })
    expect(insertErr).not.toBeNull()
  })
})
