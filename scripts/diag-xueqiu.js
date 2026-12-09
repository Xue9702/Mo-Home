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
    .from('aevum_memories')
    .select('id, content, created_at, status')
    .ilike('content', '%雪球%')
    .limit(10);
  if (error) { console.log('ERR', error.message); return; }
  console.log('含"雪球"的记忆条数:', (data || []).length);
  for (const m of data || []) console.log(`  #${m.id} ${String(m.created_at).slice(0,10)} ${m.status} | ${String(m.content).slice(0, 80)}`);
  // 顺便看含"雪"字但不是雪球/雪花的
  const { data: xue } = await supabase
    .from('aevum_memories')
    .select('id, content')
    .ilike('content', '%雪%')
    .limit(5);
  console.log('\n含"雪"的记忆抽样:', (xue || []).length, '条（仅抽样 5）');
})().catch(e => console.error(e.message));
