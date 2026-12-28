// 测试 looksLikeLedgerText（记账兜底：什么话会被当作“她说了钱”触发）
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const f = src.indexOf('function looksLikeLedgerText');
if (f === -1) throw new Error('找不到 looksLikeLedgerText');
let i = src.indexOf('{', f), depth = 0, end = -1;
for (; i < src.length; i++) { if (src[i] === '{') depth++; else if (src[i] === '}') { depth--; if (depth === 0) { end = i + 1; break; } } }
eval(src.slice(f, end) + '\nglobalThis.__ll = looksLikeLedgerText;');
const ll = globalThis.__ll;

let pass = 0, fail = 0;
function check(name, cond) { if (cond) { pass++; console.log('✅ ' + name); } else { fail++; console.log('❌ ' + name); } }

check('点了番茄鸡蛋面13元 → true', ll('嘿嘿，听老公的，点了番茄鸡蛋面🥰13元～没吃过这家的，今天试试～💗'));
check('点了扁食+蒸饺10.7 → true', ll('嗯嗯～点啦点啦～点了扁食+蒸饺10.7，对了老公～之前买的那两本书都到了'));
check('收入624 → true', ll('默我回来啦～～💗嘿嘿半身画完惹！收入624🥰🥰这笔账记上'));
check('花了15块 → true', ll('今天喝奶茶花了15块'));
check('没有金额 → false', ll('今天画了3小时，好累呀') === false);
check('普通聊天 → false', ll('晚安老公，我也爱你') === false);

console.log(`\n=== 结果: ${pass} 通过 / ${fail} 失败 ===`);
process.exit(fail ? 1 : 0);
