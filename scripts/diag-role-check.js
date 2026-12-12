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
  const { data } = await supabase.from('messages')
    .select('id, role, content, created_at, group_id, version_number, is_selected')
    .eq('session_id', 1)
    .gte('created_at', '2026-12-12T14:44:00Z')
    .order('id');
  console.log('=== 22:44 之后的所有消息（含 role）===');
  for (const m of data || []) {
    const c = String(m.content || '');
    const firstChar = c.length ? c.codePointAt(0) : 0;
    const flag = firstChar === 0x2063 ? ' [带U+2063]' : '';
    console.log(`#${m.id} role=${m.role} ${String(m.created_at).slice(11,19)} v=${m.version_number || '-'} sel=${m.is_selected}${flag}`);
    console.log(`    ${c.replace(/\s+/g, ' ').slice(0, 80)}`);
  }
})().catch(e => console.error(e.message));
