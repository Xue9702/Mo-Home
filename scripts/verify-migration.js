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
  const { data: left } = await supabase.from('messages').select('id').eq('role', 'assistant').like('content', '\u2063%');
  console.log('仍带 U+2063 标记的 assistant 消息:', (left || []).length);
  const { data: tools } = await supabase.from('messages').select('id, content, created_at').eq('role', 'tool').order('id', { ascending: false }).limit(3);
  console.log('role=tool 最新 3 条:');
  for (const t of tools || []) console.log(`  #${t.id} ${String(t.created_at).slice(11,19)} | ${String(t.content).slice(0, 45)}`);
})().catch(e => console.error(e.message));
