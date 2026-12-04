// 排查：最近的消息有没有"不是雪发的"异常内容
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
    .eq('role', 'user')
    .order('id', { ascending: false })
    .limit(40);
  if (error) { console.log('ERR', error.message); return; }
  console.log('=== 最近 40 条"用户"消息（看有没有不像雪说的话）===');
  for (const m of (data || []).reverse()) {
    const c = String(m.content || '').replace(/\s+/g, ' ').slice(0, 70);
    const t = String(m.created_at || '').slice(5, 16).replace('T', ' ');
    console.log(`${t} #${m.id} | ${c}`);
  }
  // 统计最近 7 天每天的用户消息条数（盗刷会表现为某天暴涨）
  const since = new Date(Date.now() - 7 * 86400000).toISOString();
  const { data: cnt } = await supabase
    .from('messages')
    .select('created_at')
    .eq('session_id', 1)
    .eq('role', 'user')
    .gte('created_at', since);
  const byDay = {};
  for (const r of cnt || []) {
    const d = String(r.created_at).slice(0, 10);
    byDay[d] = (byDay[d] || 0) + 1;
  }
  console.log('\n=== 最近 7 天每天用户消息数 ===');
  Object.keys(byDay).sort().forEach(d => console.log(`  ${d}: ${byDay[d]}`));
})().catch(e => { console.error(e.message); process.exit(1); });
