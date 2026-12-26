// 测试 llmHistoryMessage：历史里的 role='tool'（工具事件）必须转成 assistant，
// 否则发给 DeepSeek 会 400: missing field `tool_call_id`（2026-12-26 唤醒失败根因）
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');

function grab(name) {
  const start = src.indexOf('function ' + name + '(');
  if (start === -1) throw new Error('没找到 ' + name);
  let depth = 0, begun = false;
  for (let j = start; j < src.length; j++) {
    if (src[j] === '{') { depth++; begun = true; }
    else if (src[j] === '}') { depth--; if (begun && depth === 0) return eval('(' + src.slice(start, j + 1) + ')'); }
  }
  throw new Error(name + ' 括号不匹配');
}
const trimContextMessage = grab('trimContextMessage');
const llmHistoryMessage = grab('llmHistoryMessage');

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log('❌ ' + name + (detail ? '  ' + detail : '')); }
}

// 1) role='tool' → assistant + 〔系统事件〕前缀
{
  const m = llmHistoryMessage({ role: 'tool', content: '⏰ 你设置了闹钟：「测试」' });
  check('tool → assistant', m.role === 'assistant', JSON.stringify(m));
  check('tool 内容加〔系统事件〕前缀', m.content === '〔系统事件〕⏰ 你设置了闹钟：「测试」', JSON.stringify(m.content));
}
// 2) 普通 assistant 不动
{
  const m = llmHistoryMessage({ role: 'assistant', content: '晚安，雪。' });
  check('普通 assistant 原样', m.role === 'assistant' && m.content === '晚安，雪。');
}
// 3) 旧格式 \u2063【工具事件】前缀 → assistant + 〔系统事件〕
{
  const m = llmHistoryMessage({ role: 'assistant', content: '\u2063【工具事件】⏰ 你设置了闹钟：「x」' });
  check('旧格式工具事件 → 去掉\u2063 + 〔系统事件〕', m.role === 'assistant' && m.content === '〔系统事件〕⏰ 你设置了闹钟：「x」', JSON.stringify(m));
}
// 4) user 不动
{
  const m = llmHistoryMessage({ role: 'user', content: '你好' });
  check('user 原样', m.role === 'user' && m.content === '你好');
}
// 5) 截断仍生效
{
  const m = llmHistoryMessage({ role: 'assistant', content: 'a'.repeat(1500) });
  check('超长被截断', m.content.length < 1100 && m.content.includes('已截断'), String(m.content.length));
}
// 6) 关键：绝不能把 role='tool' 原样返回
{
  const m = llmHistoryMessage({ role: 'tool', content: 'x' });
  check('绝不返回 role=tool', m.role !== 'tool');
}

console.log(`\n=== 结果: ${pass} 通过 / ${fail} 失败 ===`);
process.exit(fail ? 1 : 0);
