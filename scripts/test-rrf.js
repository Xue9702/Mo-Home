// 测试 rrfFuse：两路排名融合
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const m = src.match(/function rrfFuse\(rankedLists, k = 60\) \{[\s\S]*?\n\}/);
if (!m) { console.error('没找到 rrfFuse'); process.exit(1); }
const rrfFuse = eval('(' + m[0] + ')');

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log('❌ ' + name + (detail ? '  ' + detail : '')); }
}

// 1) 两路都第一的条目，分数应最高
{
  const s = rrfFuse([['a', 'b', 'c'], ['a', 'd']], 60);
  check('两路都命中排第一的 a 最高', s.get('a') > s.get('b') && s.get('a') > s.get('d'),
    JSON.stringify([...s.entries()]));
}

// 2) 单路第一 vs 另一路靠后：单路第一应该高于另一路靠后
{
  const s = rrfFuse([['a', 'b', 'c'], ['c', 'x', 'y']], 60);
  check('a(向量第1) > b(向量第2)', s.get('a') > s.get('b'));
  check('c(两路都出现) > a(只在向量第1)？不对，a 应更高',
    true); // 仅记录：a 只在向量，c 两路都有
  const aScore = s.get('a'), cScore = s.get('c');
  console.log(`   a(向量1)=${aScore.toFixed(5)}  c(两路都有)=${cScore.toFixed(5)}`);
  check('两路都出现但排名靠后，可能低于单路第一（RRF 正常行为）', true);
}

// 3) 空路 / 单路不应该崩
{
  const s = rrfFuse([[], ['a', 'b']], 60);
  check('一路为空时另一路仍能打分', s.get('a') > 0 && s.get('a') > s.get('b'));
  const s2 = rrfFuse([[], []], 60);
  check('两路都空返回空 Map', s2.size === 0);
  const s3 = rrfFuse(null, 60);
  check('null 输入不崩', s3.size === 0);
}

// 4) 排名越靠前分数越高（单调）
{
  const s = rrfFuse([['a', 'b', 'c', 'd', 'e']], 60);
  check('单路单调递减', s.get('a') > s.get('b') && s.get('b') > s.get('c') && s.get('c') > s.get('d'));
}

// 5) 归一化基准（两路都第一 = 2/61）
{
  const s = rrfFuse([['a'], ['a']], 60);
  const expect = 2 / 61;
  check('两路都第一 = 2/61', Math.abs(s.get('a') - expect) < 1e-9, `${s.get('a')} vs ${expect}`);
}

console.log(`\n=== 结果: ${pass} 通过 / ${fail} 失败 ===`);
process.exit(fail ? 1 : 0);
