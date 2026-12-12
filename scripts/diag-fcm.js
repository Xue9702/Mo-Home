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
  const { data, error } = await supabase.from('fcm_tokens').select('*').order('id', { ascending: false }).limit(10);
  if (error) { console.log('查 fcm_tokens 失败:', error.message); return; }
  console.log('fcm_tokens 条数:', (data || []).length);
  for (const t of data || []) {
    console.log(`  #${t.id} device=${t.device || '-'} created=${t.created_at || '-'} token=${String(t.token || '').slice(0, 30)}…`);
  }
  // 顺便看 push_subscriptions（Web Push）
  const { data: subs } = await supabase.from('push_subscriptions').select('*').limit(5);
  console.log('\npush_subscriptions 条数:', (subs || []).length);
})().catch(e => console.error(e.message));
