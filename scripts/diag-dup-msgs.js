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
  const { data, error } = await supabase
    .from('messages')
    .select('id, role, content, created_at')
    .eq('session_id', 1)
    .order('id', { ascending: false })
    .limit(30);
  if (error) { console.log('ERR', error.message); return; }
  console.log('=== 最近 30 条（倒序）===');
  for (const m of data || []) {
    console.log(`#${String(m.id).padEnd(5)} ${m.role.padEnd(9)} ${String(m.created_at).slice(5, 19)} | ${String(m.content || '').replace(/\s+/g, ' ').slice(0, 55)}`);
  }
  // 找内容重复的 user 消息
  const users = (data || []).filter(m => m.role === 'user');
  const seen = new Map();
  console.log('\n=== 重复内容检查 ===');
  for (const u of users) {
    const key = String(u.content || '').trim();
    if (seen.has(key)) console.log(`重复: #${seen.get(key)} 和 #${u.id} | ${key.slice(0, 40)}`);
    else seen.set(key, u.id);
  }
})().catch(e => console.error(e.message));
