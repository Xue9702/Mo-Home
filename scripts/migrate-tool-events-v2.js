// 迁移：旧格式工具事件（role=assistant + \u2063【工具事件】前缀）→ role='tool_event' + 纯文本
// 目的：历史里不再出现 \u2063 这个可被模型模仿的标记
const fs = require('fs');
const path = require('path');
const envFile = path.join(__dirname, '..', '.env');
for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
  const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
  if (m && !m[1].startsWith('#') && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL_V2, process.env.SUPABASE_ANON_KEY_V2);
const MARK = '\u2063';
const PREFIX = MARK + '【工具事件】';

(async () => {
  let total = 0, updated = 0, failed = 0;
  let offset = 0;
  const PAGE = 500;
  for (;;) {
    const { data, error } = await supabase
      .from('messages')
      .select('id, content')
      .eq('role', 'assistant')
      .like('content', PREFIX + '%')
      .order('id', { ascending: true })
      .range(offset, offset + PAGE - 1);
    if (error) { console.log('查询失败:', error.message); break; }
    if (!data || !data.length) break;
    total += data.length;
    for (const row of data) {
      const body = String(row.content || '').slice(PREFIX.length);
      const { error: uerr } = await supabase
        .from('messages')
        .update({ role: 'tool', content: body })
        .eq('id', row.id);
      if (uerr) { failed++; console.log(`  #${row.id} 失败: ${uerr.message}`); }
      else updated++;
    }
    offset += PAGE;
    if (data.length < PAGE) break;
  }
  console.log(`扫描旧工具事件 ${total} 条，已转成 role=tool_event ${updated} 条，失败 ${failed} 条`);
})().catch(e => { console.error(e.message); process.exit(1); });
