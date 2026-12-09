// 测试 perspectiveConvert：组词不能被误替换成"夫人/我"
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const m = src.match(/function perspectiveConvert\(text\) \{[\s\S]*?\n\}/);
if (!m) { console.error('没找到 perspectiveConvert'); process.exit(1); }
const fn = eval('(' + m[0] + ')');

const cases = [
  // [输入, 期望输出, 说明]
  ['雪球今天很乖', '雪球今天很乖', '小鸡名字不能被替换'],
  ['我去看看雪球', '我去看看雪球', '雪球'],
  ['雪花落在窗台上', '雪花落在窗台上', '雪花'],
  ['下雪了', '下雪了', '下雪'],
  ['白雪皑皑', '白雪皑皑', '白雪'],
  ['初雪那天', '初雪那天', '初雪'],
  ['积雪很厚', '积雪很厚', '积雪'],
  ['雪山很美', '雪山很美', '雪山'],
  ['雪人堆好了', '雪人堆好了', '雪人'],
  ['雪里红是菜名', '雪里红是菜名', '三字词优先'],
  ['雪媚娘好吃', '雪媚娘好吃', '三字词优先'],
  ['雪，你在吗', '夫人，你在吗', '单独称呼要替换'],
  ['我想雪了', '我想夫人了', '称呼要替换'],
  ['雪说今天很累', '夫人说今天很累', '称呼要替换'],
  ['雪的画稿', '夫人的画稿', '称呼要替换'],
  ['{AGENT}和{USER}', '我和夫人', '占位符'],
  ['默札', '默札', '专有名词'],
  ['苏默', '苏默', '专有名词'],
  ['沉默了一会儿', '沉默了一会儿', '沉默'],
  ['幽默', '幽默', '幽默'],
  ['默契', '默契', '默契'],
  ['默说今天下雨', '我说今天下雨', '默的称呼要替换'],
  ['我想默了', '我想我了', '默的称呼要替换'],
];

let pass = 0, fail = 0;
for (const [input, expect, note] of cases) {
  const got = fn(input);
  const ok = got === expect;
  if (ok) pass++; else fail++;
  console.log(`${ok ? '✅' : '❌'} [${note}] "${input}" → "${got}"${ok ? '' : `  (期望 "${expect}")`}`);
}
console.log(`\n=== 结果: ${pass} 通过 / ${fail} 失败 ===`);
process.exit(fail ? 1 : 0);
