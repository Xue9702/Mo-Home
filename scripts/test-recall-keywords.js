// 测试 extractRecallKeywords（2026-12-28 改的 2/3-gram 关键词候选）
// 回归：旧逻辑按标点切整句 → ilike 永不命中；现在要能切出「八字」「扁食」「两本」等
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');

const a = src.indexOf('const RECALL_KW_STOP');
const f = src.indexOf('function extractRecallKeywords');
if (a === -1 || f === -1) throw new Error('没找到 extractRecallKeywords 或其常量');
let i = src.indexOf('{', f), depth = 0, end = -1;
for (; i < src.length; i++) {
  if (src[i] === '{') depth++;
  else if (src[i] === '}') { depth--; if (depth === 0) { end = i + 1; break; } }
}
eval(src.slice(a, end) + '\nglobalThis.__kw = extractRecallKeywords;');
const kwfn = globalThis.__kw;

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log('❌ ' + name + (detail ? '  ' + detail : '')); }
}

const A = kwfn('嗯嗯～点啦点啦～点了扁食+蒸饺10.7，对了老公～之前买的那两本书都到了，我晚点翻翻看～～💗希望能多学一些知识～');
console.log('A keywords:', A.join(','));
check('A: 有 扁食', A.includes('扁食'));
check('A: 有 蒸饺', A.includes('蒸饺'));
check('A: 有 两本 或 本书', A.includes('两本') || A.includes('本书'));
check('A: 不含 嗯嗯/点啦 等口水词', !A.includes('嗯嗯') && !A.includes('点啦'));
check('A: 数量 ≤ 24', A.length <= 24);

const B = kwfn('之前明明商量过一起八字课的事，也商量过买书的事');
console.log('B keywords:', B.join(','));
check('B: 有 八字', B.includes('八字'));
check('B: 有 买书', B.includes('买书') || B.includes('买书的事'));

const C = kwfn('八字课');
check('C: 单词仍保留 八字课', C.includes('八字课'));

console.log(`\n=== 结果: ${pass} 通过 / ${fail} 失败 ===`);
process.exit(fail ? 1 : 0);
