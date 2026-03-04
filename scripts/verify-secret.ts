
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const secret = 'sb_secret_I9wudfr1J_mby9BQIXW2Vw_e9-H64Gm'

if (!supabaseUrl) {
    console.error('No Supabase URL found in .env.local')
    process.exit(1)
}

console.log(`Testing secret against ${supabaseUrl}...`)

const supabase = createClient(supabaseUrl, secret, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
})

async function test() {
    // Try to list users, which requires service_role permissions
    const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1 })

    if (error) {
        console.log('Error authenticating with secret:', error.message)
        // Check if it's a specific "Unauthorized" or "Invalid token" error
    } else {
        console.log('Success! Secret is valid for admin operations.')
        console.log(`Found ${data.users.length} users (sample).`)
    }
}

test()
