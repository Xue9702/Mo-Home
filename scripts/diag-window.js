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
  // 最近 24 条可见消息（= 锁定窗口的查询范围），看覆盖时间
  const { data: msgs } = await supabase
    .from('messages')
    .select('id, role, content, created_at')
    .eq('session_id', 1)
    .eq('visible', true)
    .order('id', { ascending: false })
    .limit(24);
  const arr = (msgs || []).slice().reverse();
  console.log('=== 锁定窗口范围：最近 24 条消息 ===');
  console.log(`最早: ${arr[0]?.created_at}  |  最新: ${arr[arr.length-1]?.created_at}`);
  const users = arr.filter(m => m.role === 'user');
  console.log(`其中 user 消息 ${users.length} 条 = ${Math.floor(users.length)} 轮`);
  // 按天看
  const byDay = {};
  for (const m of arr) { const d = String(m.created_at).slice(0,10); byDay[d] = (byDay[d]||0)+1; }
  console.log('按天分布:', JSON.stringify(byDay));

  // 看窗口起点之前的记忆里，有没有"夫人欲言又止"这类近期内容
  const windowStart = arr[0]?.created_at;
  if (windowStart) {
    const { data: mems } = await supabase
      .from('aevum_memories')
      .select('id, content, created_at, event_time')
      .eq('status', 'active')
      .gt('created_at', windowStart)
      .order('created_at', { ascending: true })
      .limit(10);
    console.log(`\n=== 窗口起点(${windowStart})之后创建的记忆（这些会被排除）: ${(mems||[]).length} 条 ===`);
    for (const m of (mems||[]).slice(0,5)) console.log(`  #${m.id} ${m.created_at} | ${String(m.content).slice(0,50)}`);
    const { data: before } = await supabase
      .from('aevum_memories')
      .select('id, content, created_at')
      .eq('status', 'active')
      .lte('created_at', windowStart)
      .order('created_at', { ascending: false })
      .limit(5);
    console.log(`\n=== 窗口起点之前的最近记忆（这些可以被召回） ===`);
    for (const m of (before||[])) console.log(`  #${m.id} ${m.created_at} | ${String(m.content).slice(0,50)}`);
  }
})().catch(e => console.error(e.message));
