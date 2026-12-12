const fs = require('fs');
const path = require('path');
const envFile = path.join(__dirname, '..', '.env');
for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
  const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
  if (m && !m[1].startsWith('#') && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL_V2, process.env.SUPABASE_ANON_KEY_V2);
(async () => {
  // 1) fcm_tokens
  try {
    const { data: t, error } = await supabase.from('fcm_tokens').select('*').limit(5);
    console.log('fcm_tokens:', error ? ('ERR ' + error.message) : (t || []).length + ' 条');
    for (const r of t || []) console.log('  ', String(r.token || '').slice(0, 40), '|', r.device, '|', r.created_at);
  } catch (e) { console.log('fcm_tokens ERR', e.message); }

  // 2) 通知表（名字可能是 notifications / push_notifications / reminders）
  for (const name of ['notifications', 'push_notifications', 'reminders', 'todo_items', 'todos']) {
    try {
      const { data, error, count } = await supabase.from(name).select('*', { count: 'exact' }).limit(3).order('created_at', { ascending: false });
      if (error) { console.log(`${name}: ERR ${error.message.slice(0, 60)}`); continue; }
      console.log(`${name}: ${count} 条`);
      for (const r of data || []) console.log('   ', JSON.stringify(r).slice(0, 150));
    } catch (e) { console.log(`${name}: ERR ${e.message.slice(0, 60)}`); }
  }
})().catch(e => console.error(e.message));
