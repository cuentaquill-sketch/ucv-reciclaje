import { createClient } from '@supabase/supabase-js'

function getArg(name) {
  const idx = process.argv.indexOf(name)
  if (idx !== -1 && process.argv[idx + 1]) return process.argv[idx + 1]
  return null
}

const url = process.env.EXPO_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const email = getArg('--email')
const password = getArg('--password')

if (!url || !serviceRoleKey) {
  console.error('Missing Supabase URL or service role key in environment')
  process.exit(1)
}
if (!email || !password) {
  console.error('Usage: node scripts/create-user.mjs --email <email> --password <password>')
  process.exit(1)
}

const supabase = createClient(url, serviceRoleKey)

async function main() {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })
  if (error) {
    console.error('Create user failed:', error.message)
    process.exit(1)
  }
  console.log('User created:', { id: data.user?.id, email: data.user?.email })
}

main().catch(err => { console.error(err?.message || err); process.exit(1) })

