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
  // 通过试插入探测允许的 role（插完立即删）
  const tries = ['user', 'assistant', 'system', 'tool', 'tool_event'];
  for (const role of tries) {
    const { data, error } = await supabase.from('messages').insert({
      session_id: 1, role, content: '__probe__', visible: false
    }).select('id');
    if (error) console.log(`role=${role}: ❌ ${error.message.slice(0, 70)}`);
    else {
      console.log(`role=${role}: ✅ 允许`);
      await supabase.from('messages').delete().eq('id', data[0].id);
    }
  }
})().catch(e => console.error(e.message));
