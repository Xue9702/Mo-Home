// 测试 computeBodyState（身体状态纯函数）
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
const computeBodyState = grab('computeBodyState');

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log('❌ ' + name + (detail ? '  ' + detail : '')); }
}

// 1) 12-15 开始，12-17 → 经期第 3 天
{
  const s = computeBodyState([{ type: 'period_start', date: '2026-12-15' }], '2026-12-17');
  check('经期第 3 天', s.in_period && s.period_day === 3, JSON.stringify(s));
  check('period_start = 12-15', s.period_start === '2026-12-15');
}
// 2) 12-15 开始，12-18 → 第 4 天
{
  const s = computeBodyState([{ type: 'period_start', date: '2026-12-15' }], '2026-12-18');
  check('12-18 是第 4 天', s.in_period && s.period_day === 4, JSON.stringify({d:s.period_day}));
}
// 3) 12-15 开始，12-21 → 自动 6 天结束（15,16,17,18,19,20），21 不在经期
{
  const s = computeBodyState([{ type: 'period_start', date: '2026-12-15' }], '2026-12-21');
  check('12-21 不在经期（自动 6 天结束）', !s.in_period, JSON.stringify(s));
  check('上次持续 6 天', s.last_period && s.last_period.days === 6, JSON.stringify(s.last_period));
  check('距上次经期结束 1 天', s.last_period && s.last_period.since_days === 1, JSON.stringify(s.last_period));
}
// 4) 手动结束：12-15 开始，12-18 结束 → 持续 4 天
{
  const s = computeBodyState([
    { type: 'period_start', date: '2026-12-15' },
    { type: 'period_end', date: '2026-12-18' }
  ], '2026-12-19');
  check('手动结束：不在经期', !s.in_period);
  check('持续 4 天', s.last_period && s.last_period.days === 4, JSON.stringify(s.last_period));
  check('距上次结束 1 天', s.last_period && s.last_period.since_days === 1);
}
// 5) 亲密：12-16 记录 → 12-17 是 1 天前
{
  const s = computeBodyState([{ type: 'intimacy', date: '2026-12-16' }], '2026-12-17');
  check('距上次亲密 1 天', s.last_intimacy && s.last_intimacy.days_ago === 1, JSON.stringify(s.last_intimacy));
}
// 6) 空数据
{
  const s = computeBodyState([], '2026-12-17');
  check('空数据：不在经期', s.in_period === false);
  check('空数据：last_period null', s.last_period === null);
  check('空数据：last_intimacy null', s.last_intimacy === null);
}
// 7) 未来日期的亲密不算
{
  const s = computeBodyState([{ type: 'intimacy', date: '2026-12-20' }], '2026-12-17');
  check('未来亲密不算', s.last_intimacy === null, JSON.stringify(s.last_intimacy));
}

console.log(`\n=== 结果: ${pass} 通过 / ${fail} 失败 ===`);
process.exit(fail ? 1 : 0);
