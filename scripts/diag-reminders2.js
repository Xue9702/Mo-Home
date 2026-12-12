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
  // 北京时间 22:00~23:30 = UTC 14:00~15:30
  const { data } = await supabase.from('reminders')
    .select('id, content, remind_at, created_at, status, fired_at')
    .gte('created_at', '2026-12-12T13:00:00Z')
    .order('id');
  console.log('=== 12-12 21:00 之后创建的闹钟 ===');
  for (const r of data || []) {
    console.log(`#${r.id} created=${r.created_at} remind=${r.remind_at} [${r.status}] fired=${r.fired_at || '-'}`);
    console.log(`    content=${JSON.stringify(String(r.content || ''))}`);
  }
  if (!(data || []).length) console.log('（没有）');
})().catch(e => console.error(e.message));
