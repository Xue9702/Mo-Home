// 测试相对时间标签（历史消息时间前缀用）
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
function grab(name) {
  const start = src.indexOf('function ' + name + '(');
  if (start === -1) throw new Error('没找到 ' + name);
  let depth = 0;
  let begun = false;
  for (let j = start; j < src.length; j++) {
    if (src[j] === '{') { depth++; begun = true; }
    else if (src[j] === '}') {
      depth--;
      if (begun && depth === 0) return eval('(' + src.slice(start, j + 1) + ')');
    }
  }
  throw new Error(name + ' 括号不匹配');
}
const relativeTimeLabel = grab('relativeTimeLabel');
const gapLabel = grab('gapLabel');

const NOW = new Date('2026-12-09T23:00:00+08:00').getTime();
const ago = (ms) => new Date(NOW - ms).toISOString();
const MIN = 60000, HOUR = 3600000, DAY = 86400000;

const cases = [
  [ago(30 * 1000), '刚刚', '30 秒前'],
  [ago(5 * MIN), '5分钟前', '5 分钟前'],
  [ago(3 * HOUR), '3小时前', '3 小时前'],
  [ago(8 * HOUR), '半天前', '8 小时前'],
  [ago(20 * HOUR), '20小时前', '20 小时前'],
  [ago(26 * HOUR), '昨天', '26 小时前'],
  [ago(3 * DAY), '3天前', '3 天前'],
  [ago(10 * DAY), '1周前', '10 天前'],
  ['not-a-date', '', '非法时间'],
];
let pass = 0, fail = 0;
for (const [iso, expect, note] of cases) {
  const got = relativeTimeLabel(iso, NOW);
  const ok = got === expect;
  if (ok) pass++; else fail++;
  console.log(`${ok ? '✅' : '❌'} [${note}] → "${got}"${ok ? '' : ` (期望 "${expect}")`}`);
}

const gapCases = [
  [45 * MIN, '45分钟'],
  [90 * MIN, '1小时'],
  [9 * HOUR, '9小时'],
  [30 * HOUR, '1天'],
];
for (const [ms, expect] of gapCases) {
  const got = gapLabel(ms);
  const ok = got === expect;
  if (ok) pass++; else fail++;
  console.log(`${ok ? '✅' : '❌'} [间隔 ${ms / HOUR} 小时] → "${got}"${ok ? '' : ` (期望 "${expect}")`}`);
}

console.log(`\n=== 结果: ${pass} 通过 / ${fail} 失败 ===`);
process.exit(fail ? 1 : 0);
