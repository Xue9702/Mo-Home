// 测试 sleepGuardNightKey：凌晨 02:00–05:00 的「这一晚」归到傍晚日期（跨天边界）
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
const sleepGuardNightKey = grab('sleepGuardNightKey');

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log('❌ ' + name + (detail ? '  ' + detail : '')); }
}
const bj = (s) => Date.parse(s + '+08:00'); // 北京时间 → 毫秒

check('12-27 02:00 → 12-26 晚', sleepGuardNightKey(bj('2026-12-27T02:00:00')) === '2026-12-26', sleepGuardNightKey(bj('2026-12-27T02:00:00')));
check('12-27 04:59 → 12-26 晚', sleepGuardNightKey(bj('2026-12-27T04:59:59')) === '2026-12-26');
check('12-27 05:00 → 12-27', sleepGuardNightKey(bj('2026-12-27T05:00:00')) === '2026-12-27');
check('12-26 23:00 → 12-26 晚', sleepGuardNightKey(bj('2026-12-26T23:59:00')) === '2026-12-26');
check('12-31 02:00 → 12-30（跨年）', sleepGuardNightKey(bj('2026-12-31T02:00:00')) === '2026-12-30');
check('01-01 03:00 → 12-31（跨年）', sleepGuardNightKey(bj('2027-01-01T03:00:00')) === '2026-12-31');

console.log(`\n=== 结果: ${pass} 通过 / ${fail} 失败 ===`);
process.exit(fail ? 1 : 0);
