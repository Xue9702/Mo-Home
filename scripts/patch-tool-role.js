const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

function patch(fileName) {
  const p = path.join(root, fileName);
  let s = fs.readFileSync(p, 'utf8');
  const before = (s.match(/tool_event/g) || []).length;
  s = s.split("role: 'tool_event'").join("role: 'tool'");
  s = s.split("msg.role === 'tool_event'").join("msg.role === 'tool'");
  const after = (s.match(/tool_event/g) || []).length;
  fs.writeFileSync(p, s);
  console.log(`${fileName}: tool_event 出现 ${before} → ${after}`);
}

patch('server.js');
patch('chat.html');
