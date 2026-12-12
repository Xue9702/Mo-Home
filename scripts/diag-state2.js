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
  // 1) fcm token 还在不在
  const { data: t } = await supabase.from('fcm_tokens').select('*').limit(5);
  console.log('=== fcm_tokens:', (t || []).length, '条 ===');
  for (const r of t || []) console.log('  ', String(r.token).slice(0, 36), '|', r.created_at);

  // 2) 最新通知
  const { data: n } = await supabase.from('notifications').select('id,title,body,push_sent,created_at').order('id', { ascending: false }).limit(4);
  console.log('\n=== 最新通知 ===');
  for (const r of n || []) console.log(`  #${r.id} push_sent=${r.push_sent} ${String(r.created_at).slice(11,19)} | ${String(r.body).slice(0,40)}`);

  // 3) 默那条"模仿"消息的原始内容（看开头有没有 U+2063）
  const { data: msgs } = await supabase.from('messages')
    .select('id, role, content, created_at')
    .eq('session_id', 1)
    .eq('role', 'assistant')
    .order('id', { ascending: false })
    .limit(4);
  console.log('\n=== 最近 assistant 消息（检查是否模仿工具事件）===');
  for (const m of msgs || []) {
    const c = String(m.content || '');
    const head = c.slice(0, 12);
    const codes = [...head].map(ch => ch.codePointAt(0)).join(',');
    console.log(`  #${m.id} ${String(m.created_at).slice(11,19)} | 开头字符码: ${codes}`);
    console.log(`      文本: ${c.replace(/\s+/g, ' ').slice(0, 70)}`);
  }
})().catch(e => console.error(e.message));
