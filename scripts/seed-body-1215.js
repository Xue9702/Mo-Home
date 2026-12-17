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
  const { data: exist, error: e0 } = await supabase.from('xue_body_events').select('*').limit(5);
  if (e0) { console.log('表不存在？', e0.message); return; }
  console.log('当前条数:', (exist || []).length);
  if ((exist || []).some(x => x.type === 'period_start' && x.date === '2026-12-15')) {
    console.log('已经有一条 12-15 的 period_start，不重复插');
    return;
  }
  const { data, error } = await supabase.from('xue_body_events').insert({ type: 'period_start', date: '2026-12-15', note: '这次是15号来的' }).select();
  if (error) { console.log('插入失败:', error.message); return; }
  console.log('已插入:', JSON.stringify(data));
})().catch(e => console.error(e.message));
