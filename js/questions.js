// KidGames 题目引擎：苏教版 1-3 年级知识点、题目生成与校验。
// 题目对象全部可序列化（方便存入错题本 localStorage）。

export const GRADES = [
  { grade: 1, world: '数字森林', emoji: '🌲', color: '#43a047' },
  { grade: 2, world: '小镇集市', emoji: '🏠', color: '#fb8c00' },
  { grade: 3, world: '星球探险', emoji: '🚀', color: '#5e35b1' },
];

export const LEVELS = [
  // 一年级（与原型一致的 8 关顺序；旧 id 尽量保留以兼容已有进度）
  { id: 'g1-basic', grade: 1, topic: 'basic10', name: '苹果小屋', knowledge: '0~9的认识和加减法', icon: '🍎', desc: '10以内加减法' },
  { id: 'g1-shapes', grade: 1, topic: 'shapes', name: '图形树洞', knowledge: '认识图形', icon: '⬜', desc: '长方体、正方体、圆柱、球' },
  { id: 'g1-make10', grade: 1, topic: 'make10', name: '凑十桥', knowledge: '凑十法', icon: '🌈', desc: '凑成10再加' },
  { id: 'g1-teen', grade: 1, topic: 'teen', name: '小树屋', knowledge: '认识11~19', icon: '🏠', desc: '1个十和几个一' },
  { id: 'g1-add20', grade: 1, topic: 'add20', name: '瀑布跳台', knowledge: '20以内进位加法', icon: '💧', desc: '凑十法进位' },
  { id: 'g1-sub20', grade: 1, topic: 'sub20', name: '松鼠粮仓', knowledge: '20以内退位减法', icon: '🐿', desc: '破十法' },
  { id: 'g1-calc100', grade: 1, topic: 'calc100', name: '百果园', knowledge: '100以内加减法', icon: '🍇', desc: '两位数加减' },
  { id: 'g1-money', grade: 1, topic: 'money', name: '森林小卖部', knowledge: '认识人民币', icon: '💰', desc: '元、角、分' },
  // 二年级
  { id: 'g2-mul', grade: 2, topic: 'mul', name: '糖果铺子', knowledge: '表内乘法', icon: '🍬', desc: '乘法口诀' },
  { id: 'g2-div', grade: 2, topic: 'div', name: '平均分蛋糕', knowledge: '表内除法', icon: '🍰', desc: '平均分' },
  { id: 'g2-rem', grade: 2, topic: 'remainder', name: '装袋小能手', knowledge: '有余数的除法', icon: '🎒', desc: '余数要比除数小' },
  { id: 'g2-calc', grade: 2, topic: 'calc2', name: '集市账本', knowledge: '两位数加减两位数', icon: '📄', desc: '进位与退位' },
  { id: 'g2-time', grade: 2, topic: 'time', name: '钟楼小镇', knowledge: '时、分、秒', icon: '⏰', desc: '认识时间' },
  { id: 'g2-length', grade: 2, topic: 'length', name: '量一量工坊', knowledge: '分米、厘米和毫米', icon: '📏', desc: '长度单位' },
  { id: 'g2-direction', grade: 2, topic: 'direction', name: '指南针小站', knowledge: '认识方向', icon: '🧭', desc: '东南西北' },
  { id: 'g2-angle', grade: 2, topic: 'angle', name: '方向与角', knowledge: '角的初步认识', icon: '📐', desc: '直角、锐角、钝角' },
  { id: 'g2-data', grade: 2, topic: 'data', name: '统计小摊', knowledge: '数据收集整理', icon: '📊', desc: '数一数、比一比' },
  // 三年级
  { id: 'g3-mixed', grade: 3, topic: 'mixed', name: '运算指挥舱', knowledge: '混合运算', icon: '⭐', desc: '先算什么' },
  { id: 'g3-mulbig', grade: 3, topic: 'mulbig', name: '星际货运', knowledge: '两、三位数乘一位数', icon: '📦', desc: '笔算乘法' },
  { id: 'g3-divbig', grade: 3, topic: 'divbig', name: '分发补给', knowledge: '两、三位数除以一位数', icon: '🚀', desc: '笔算除法' },
  { id: 'g3-mul22', grade: 3, topic: 'mul22', name: '太阳能农场', knowledge: '两位数乘两位数', icon: '☀️', desc: '点阵帮忙' },
  { id: 'g3-kmton', grade: 3, topic: 'kmton', name: '远行驿站', knowledge: '千米和吨', icon: '🚚', desc: '大单位换算' },
  { id: 'g3-calendar', grade: 3, topic: 'calendar', name: '日历小屋', knowledge: '年、月、日', icon: '📅', desc: '大月小月闰年' },
  { id: 'g3-geo', grade: 3, topic: 'geo3', name: '基地围栏', knowledge: '长方形和正方形的周长与面积', icon: '🏠', desc: '周长和面积' },
  { id: 'g3-frac', grade: 3, topic: 'fraction', name: '披萨星球', knowledge: '分数的初步认识', icon: '🍕', desc: '几分之一和几分之几' },
  { id: 'g3-dec', grade: 3, topic: 'decimal', name: '星际超市', knowledge: '小数的初步认识', icon: '🛒', desc: '小数加减' },
];

export const levelById = (id) => LEVELS.find((l) => l.id === id);
export const levelsOfGrade = (g) => LEVELS.filter((l) => l.grade === g);

// ---------- 随机工具（可播种，便于测试复现） ----------
export function makeRng(seed = Date.now() % 2147483647) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const ri = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const shuffle = (rng, arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
let uidCounter = 0;
const uid = () => `q${Date.now().toString(36)}-${++uidCounter}`;

const NAMES = ['小明', '小红', '小华', '小丽', '乐乐', '朵朵', '阳阳', '贝贝'];
const ITEMS = [
  ['苹果', '个'], ['橘子', '个'], ['铅笔', '支'], ['贴纸', '张'],
  ['气球', '个'], ['糖果', '颗'], ['图书', '本'], ['星星', '颗'],
];

// ---------- 表达式求值（校验填空/列式用） ----------
export function evalExpr(str) {
  const tokens = String(str).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
    .match(/\d+\.\d+|\d+|[+\-*/()]/g);
  if (!tokens) return NaN;
  let pos = 0;
  const peek = () => tokens[pos];
  function parseExpr() {
    let v = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = tokens[pos++];
      const r = parseTerm();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  function parseTerm() {
    let v = parseFactor();
    while (peek() === '*' || peek() === '/') {
      const op = tokens[pos++];
      const r = parseFactor();
      v = op === '*' ? v * r : v / r;
    }
    return v;
  }
  function parseFactor() {
    const t = tokens[pos++];
    if (t === '(') { const v = parseExpr(); pos++; return v; } // 跳过 ')'
    if (t === '-') return -parseFactor();
    return parseFloat(t);
  }
  const v = parseExpr();
  return pos === tokens.length ? v : NaN;
}
const near = (a, b) => Math.abs(a - b) < 1e-9;

// 把 parts（填空）或 rows（列式）拼成字符串
export function partsToString(parts, values) {
  let vi = 0;
  return parts.map((p) => (p.slot ? (values[vi++] ?? '□') : p.t)).join('');
}
export function rowsToString(rows, values) {
  let vi = 0;
  return rows.map((row) => row.map((p) => (p.slot ? (values[vi++] ?? '□') : p.t)).join('')).join('；');
}
export function slotAnswersOf(q) {
  const out = [];
  const collect = (parts) => parts.forEach((p) => { if (p.slot) out.push(String(p.answer)); });
  if (q.parts) collect(q.parts);
  if (q.rows) q.rows.forEach(collect);
  return out;
}
export function slotTypesOf(q) {
  const out = [];
  const collect = (parts) => parts.forEach((p) => { if (p.slot) out.push(p.slot); });
  if (q.parts) collect(q.parts);
  if (q.rows) q.rows.forEach(collect);
  return out;
}

// 校验答案。user: 选择题为选项字符串；填空/列式为槽位值数组。
// 返回 { ok, reason } reason: ok | incomplete | arithmetic(算式本身算错) | fit(算得对但不符合题意) | wrong
export function validateAnswer(q, user) {
  if (q.type === 'choice') {
    return { ok: String(user) === String(q.answer), reason: String(user) === String(q.answer) ? 'ok' : 'wrong' };
  }
  const values = (user || []).map((v) => String(v ?? '').trim());
  const expected = slotAnswersOf(q);
  if (values.length < expected.length || values.some((v) => v === '')) {
    return { ok: false, reason: 'incomplete' };
  }
  if (q.type === 'fill') {
    const s = partsToString(q.parts, values);
    // 带单位/文字的填空（如 5厘米=□毫米、余数□除数）按标准答案逐格比对
    if (/[\u4e00-\u9fff]/.test(s)) {
      const ok = values.every((v, i) => v === expected[i] || near(parseFloat(v), parseFloat(expected[i])));
      return { ok, reason: ok ? 'ok' : 'wrong' };
    }
    // 有余数除法填空（如 23÷6=3……□）优先处理，避免被等号比较拦截
    if (s.includes('……')) {
      const m = s.match(/^(.+?)÷(.+?)=(.+?)……(.+)$/);
      if (!m) return { ok: false, reason: 'wrong' };
      const a = evalExpr(m[1]); const b = evalExpr(m[2]);
      const quo = evalExpr(m[3]); const rem = evalExpr(m[4]);
      const ok = b !== 0 && near(a, b * quo + rem) && rem < b && rem >= 0;
      return { ok, reason: ok ? 'ok' : 'wrong' };
    }
    // 纯数字填空：拼出完整式子后按数学关系判断（填符号允许多个正确答案）
    const cmp = s.match(/^(.+?)([><=])(.+)$/);
    if (cmp) {
      const l = evalExpr(cmp[1]); const r = evalExpr(cmp[3]);
      if (Number.isNaN(l) || Number.isNaN(r)) return { ok: false, reason: 'wrong' };
      const ok = cmp[2] === '>' ? l > r : cmp[2] === '<' ? l < r : near(l, r);
      return { ok, reason: ok ? 'ok' : 'wrong' };
    }
    // 纯填数（无等号）：与标准答案比
    if (!s.includes('=')) {
      const ok = values.every((v, i) => near(parseFloat(v), parseFloat(expected[i])) || v === expected[i]);
      return { ok, reason: ok ? 'ok' : 'wrong' };
    }
    if (s.includes('……')) {
      const m = s.match(/^(.+?)÷(.+?)=(.+?)……(.+)$/);
      if (!m) return { ok: false, reason: 'wrong' };
      const a = evalExpr(m[1]); const b = evalExpr(m[2]);
      const quo = evalExpr(m[3]); const rem = evalExpr(m[4]);
      const ok = b !== 0 && near(a, b * quo + rem) && rem < b && rem >= 0;
      return { ok, reason: ok ? 'ok' : 'wrong' };
    }
    const [l, r] = s.split('=');
    const ok = near(evalExpr(l), evalExpr(r));
    return { ok, reason: ok ? 'ok' : 'wrong' };
  }
  // 列算式：先看算式本身成立，再看是否符合题意
  const arithOk = q.rows.every((row) => {
    const vals = [];
    let vi = valuesCursor(q, row, values);
    const s = row.map((p) => (p.slot ? values[vi++] : p.t)).join('');
    if (s.includes('……')) {
      const m = s.match(/^(.+?)÷(.+?)=(.+?)……(.+)$/);
      if (!m) return false;
      const a = evalExpr(m[1]); const b = evalExpr(m[2]);
      const quo = evalExpr(m[3]); const rem = evalExpr(m[4]);
      return b !== 0 && near(a, b * quo + rem) && rem < b && rem >= 0;
    }
    const sides = s.split('=');
    if (sides.length !== 2) return false;
    return near(evalExpr(sides[0]), evalExpr(sides[1]));
  });
  if (!arithOk) return { ok: false, reason: 'arithmetic' };
  // 符合题意：与标准槽位一致；单步加法/乘法允许交换两个数
  let fit = values.every((v, i) => v === expected[i] || near(parseFloat(v), parseFloat(expected[i])));
  if (!fit && q.rows.length === 1) {
    const types = slotTypesOf(q);
    if (types.join() === 'number,symbol,number,number' && (expected[1] === '+' || expected[1] === '×')) {
      fit = values[1] === expected[1] && near(parseFloat(values[3]), parseFloat(expected[3])) &&
        ((near(parseFloat(values[0]), parseFloat(expected[0])) && near(parseFloat(values[2]), parseFloat(expected[2]))) ||
         (near(parseFloat(values[0]), parseFloat(expected[2])) && near(parseFloat(values[2]), parseFloat(expected[0]))));
    }
  }
  return { ok: fit, reason: fit ? 'ok' : 'fit' };
}
function valuesCursor(q, row, values) {
  // 计算 row 在扁平槽位中的起始下标
  let idx = 0;
  for (const r of q.rows) {
    if (r === row) return idx;
    idx += r.filter((p) => p.slot).length;
  }
  return idx;
}

// ---------- 核心算式场景 ----------
function arithCore(rng, topic) {
  const name = pick(rng, NAMES);
  const [item, unit] = pick(rng, ITEMS);
  switch (topic) {
    case 'basic10': {
      if (rng() < 0.5) {
        const a = ri(rng, 1, 8); const b = ri(rng, 1, 9 - a);
        return { a, op: '+', b, result: a + b, visual: { kind: 'dots', a, b, mode: 'add' },
          word: `${name}有${a}${unit}${item}，又买来${b}${unit}，一共有多少${unit}${item}？`,
          explain: `把两部分合起来数一数：${a}+${b}=${a + b}。`, hint: '从大数接着往后数。' };
      }
      const a = ri(rng, 4, 9); const b = ri(rng, 1, a - 1);
      return { a, op: '-', b, result: a - b, visual: { kind: 'dots', a, b },
        word: `${name}有${a}${unit}${item}，送给朋友${b}${unit}，还剩多少${unit}？`,
        explain: `从${a}里面去掉${b}，还剩${a - b}：${a}-${b}=${a - b}。`, hint: '划掉送走的，再数剩下的。' };
    }
    case 'make10': {
      const a = ri(rng, 6, 9); const need = 10 - a; const b = need + ri(rng, 1, 9 - need);
      return { a, op: '+', b, result: a + b, visual: { kind: 'tenframe-add', a, b },
        word: `桥这边有${a}${unit}${item}，桥那边有${b}${unit}，一共有多少${unit}${item}？`,
        explain: `凑十法：${a}和${need}凑成10，把${b}分成${need}和${b - need}，先算${a}+${need}=10，再算10+${b - need}=${a + b}。`,
        hint: `${a}再添几个就是10？先凑成10。` };
    }
    case 'add20': {
      const a = ri(rng, 6, 9); const b = ri(rng, 11 - a, 9);
      return { a, op: '+', b, result: a + b, visual: { kind: 'tenframe-add', a, b },
        word: `${name}有${a}${unit}${item}，又买来${b}${unit}，一共有多少${unit}${item}？`,
        explain: `凑十法：${a}和${10 - a}凑成10，把${b}分成${10 - a}和${b - (10 - a)}，先算${a}+${10 - a}=10，再算10+${b - (10 - a)}=${a + b}。`,
        hint: `想一想：${a}再添几个就是10？` };
    }
    case 'sub20': {
      const b = ri(rng, 6, 9); const ones = ri(rng, 1, b - 1); const a = 10 + ones;
      return { a, op: '-', b, result: a - b, visual: { kind: 'break10', a, b },
        word: `树上有${a}只小鸟，飞走了${b}只，还剩多少只？`,
        explain: `破十法：把${a}分成10和${ones}，先算10-${b}=${10 - b}，再算${10 - b}+${ones}=${a - b}。`,
        hint: `把${a}分成10和${ones}，先从10里减。` };
    }
    case 'calc100': {
      if (rng() < 0.5) {
        const a = ri(rng, 23, 68); const b = ri(rng, 15, 89 - a > 15 ? 89 - a : 16);
        return { a, op: '+', b, result: a + b, visual: { kind: 'sticks', a, b },
          word: `图书角有${a}本书，又买来${b}本，现在一共有多少本？`,
          explain: `个位${a % 10}+${b % 10}=${(a % 10) + (b % 10)}，满十向十位进1；十位相加再加进上来的1，得${a + b}。`,
          hint: '先算个位，满十要进位。' };
      }
      const a = ri(rng, 42, 95); const b = ri(rng, 15, a - 12);
      return { a, op: '-', b, result: a - b, visual: { kind: 'sticks', a, b },
        word: `一箱橘子有${a}个，卖出${b}个，还剩多少个？`,
        explain: `个位不够减时从十位退1当10再减，结果是${a - b}。`,
        hint: '个位不够减，向十位借1。' };
    }
    case 'word1': {
      if (rng() < 0.5) {
        const a = ri(rng, 7, 15); const b = ri(rng, 4, 12);
        return { a, op: '+', b, result: a + b, visual: { kind: 'dots', a, b, mode: 'add' },
          word: `左边有${a}${unit}${item}，右边有${b}${unit}，一共有多少${unit}？`,
          explain: `把两部分合起来，用加法：${a}+${b}=${a + b}。`, hint: '求一共，用加法。' };
      }
      const a = ri(rng, 11, 19); const b = ri(rng, 3, 9);
      return { a, op: '-', b, result: a - b, visual: { kind: 'dots', a, b },
        word: `${name}有${a}${unit}${item}，送给朋友${b}${unit}，还剩多少${unit}？`,
        explain: `从总数里去掉一部分，用减法：${a}-${b}=${a - b}。`, hint: '求还剩，用减法。' };
    }
    case 'mul': {
      const a = ri(rng, 2, 9); const b = ri(rng, 2, 9);
      return { a, op: '×', b, result: a * b, visual: { kind: 'array', rows: a, cols: b },
        word: `每盒有${b}颗糖果，${a}盒一共有多少颗？`,
        explain: `${a}个${b}相加，用乘法口诀：${a}×${b}=${a * b}。`, hint: `想乘法口诀：${a}和${b}相乘。` };
    }
    case 'div': {
      const b = ri(rng, 2, 9); const q = ri(rng, 2, 9); const a = b * q;
      return { a, op: '÷', b, result: q, visual: { kind: 'share', total: a, groups: b },
        word: `把${a}块饼干平均分给${b}个小朋友，每人分到多少块？`,
        explain: `平均分用除法，想口诀：${b}×${q}=${a}，所以${a}÷${b}=${q}。`,
        hint: `想一想：${b}乘几等于${a}？` };
    }
    case 'calc2': {
      if (rng() < 0.5) {
        const a = ri(rng, 26, 67); const b = ri(rng, 18, 95 - a);
        return { a, op: '+', b, result: a + b, visual: { kind: 'sticks', a, b },
          word: `商店上午卖出${a}瓶水，下午卖出${b}瓶，一共卖出多少瓶？`,
          explain: `相同数位对齐，个位满十向十位进1，${a}+${b}=${a + b}。`, hint: '个位满十要进位。' };
      }
      const a = ri(rng, 51, 96); const b = ri(rng, 18, a - 15);
      return { a, op: '-', b, result: a - b, visual: { kind: 'sticks', a, b },
        word: `一捆绳子长${a}米，用去${b}米，还剩多少米？`,
        explain: `个位不够减从十位退1，${a}-${b}=${a - b}。`, hint: '个位不够减，向十位借1。' };
    }
    case 'mulbig': {
      const a = rng() < 0.5 ? ri(rng, 23, 98) : ri(rng, 123, 486);
      const b = ri(rng, 3, 9);
      return { a, op: '×', b, result: a * b, visual: { kind: 'array', schematic: true, label: `${b}组，每组${a}个（示意图）` },
        word: `每箱装${a}个零件，${b}箱一共装多少个？`,
        explain: `从个位乘起，哪一位满几十就向前一位进几，${a}×${b}=${a * b}。`,
        hint: '从个位开始乘，别忘了进位。' };
    }
    case 'divbig': {
      const b = ri(rng, 3, 9); const q = rng() < 0.5 ? ri(rng, 12, 48) : ri(rng, 102, 326);
      const a = b * q;
      return { a, op: '÷', b, result: q, visual: { kind: 'share', schematic: true, total: a, groups: b, label: `平均分成${b}份（示意图）` },
        word: `把${a}本书平均放到${b}个书架上，每个书架放多少本？`,
        explain: `从最高位除起，除到哪一位商就写在哪一位上面，${a}÷${b}=${q}。`,
        hint: '从最高位开始除。' };
    }
    case 'mul22': {
      const a = ri(rng, 12, 49); const b = ri(rng, 12, 39);
      return { a, op: '×', b, result: a * b, visual: { kind: 'array', schematic: true, label: `每行${a}棵，种${b}行（示意图）` },
        word: `一块菜地每行种${a}棵白菜，种了${b}行，一共种了多少棵？`,
        explain: `先用${b}个位上的数乘${a}，再用${b}十位上的数乘${a}，最后把两次结果相加，${a}×${b}=${a * b}。`,
        hint: '把第二个乘数拆成整十数和一位数分别乘。' };
    }
    default:
      return arithCore(rng, 'add20');
  }
}

// 由核心算式生成某种题型
function fromCore(level, core, type, rng) {
  const { a, op, b, result } = core;
  const base = {
    uid: uid(), grade: level.grade, levelId: level.id, knowledge: level.knowledge,
    visual: core.visual, explanation: core.explain, hint: core.hint,
  };
  if (type === 'choice') {
    const opts = new Set([result]);
    while (opts.size < 4) {
      const d = pick(rng, [-10, -2, -1, 1, 2, 10]);
      if (result + d >= 0) opts.add(result + d);
    }
    return { ...base, type, stem: `${a} ${op} ${b} = ?`,
      options: shuffle(rng, [...opts]).map(String), answer: String(result),
      answerText: `${a}${op}${b}=${result}` };
  }
  if (type === 'fillNumber') {
    // 两种挖空：a op □ = result 或 □ op b = result（减法/除法只挖第一个数时需可解，均可）
    const hideSecond = rng() < 0.6;
    const parts = hideSecond
      ? [{ t: `${a} ${op} ` }, { slot: 'number', answer: String(b) }, { t: ` = ${result}` }]
      : [{ slot: 'number', answer: String(a) }, { t: ` ${op} ${b} = ${result}` }];
    return { ...base, type: 'fill', subtype: 'fillNumber',
      stem: '在方框里填上合适的数。', parts,
      answerText: partsToString(parts, slotAnswersOf({ parts })) };
  }
  if (type === 'fillSymbol') {
    const parts = [{ t: `${a} ` }, { slot: 'symbol', answer: op }, { t: ` ${b} = ${result}` }];
    return { ...base, type: 'fill', subtype: 'fillSymbol',
      stem: '在方框里填上合适的运算符号。', parts,
      answerText: `${a}${op}${b}=${result}` };
  }
  // 列算式应用题
  return { ...base, type: 'equation', stem: core.word,
    rows: [[
      { slot: 'number', answer: String(a) }, { slot: 'symbol', answer: op },
      { slot: 'number', answer: String(b) }, { t: '=' },
      { slot: 'number', answer: String(result) },
    ]],
    answerText: `${a}${op}${b}=${result}` };
}

// ---------- 特殊知识点生成器 ----------
function specialQuestion(level, type, rng) {
  const topic = level.topic;
  const base = { uid: uid(), grade: level.grade, levelId: level.id, knowledge: level.knowledge };
  const name = pick(rng, NAMES);

  if (topic === 'teen') {
    const n = ri(rng, 11, 19); const ones = n - 10;
    if (type === 'choice') {
      return { ...base, type, visual: { kind: 'sticks', a: n, b: 0 },
        stem: `${n}是由几个十和几个一组成的？`,
        options: shuffle(rng, [`1个十和${ones}个一`, `${ones}个十和1个一`,
          `1个十和${ones + 1}个一`, `2个十和${ones}个一`]),
        answer: `1个十和${ones}个一`, answerText: `1个十和${ones}个一`,
        explanation: `${n}的十位上是1，表示1个十；个位上是${ones}，表示${ones}个一。`,
        hint: '先看十位，再看个位。' };
    }
    if (type === 'fillNumber') {
      const parts = rng() < 0.5
        ? [{ t: '10 + ' }, { slot: 'number', answer: String(ones) }, { t: ` = ${n}` }]
        : [{ t: `${n}里面有1个十和` }, { slot: 'number', answer: String(ones) }, { t: '个一。' }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: { kind: 'sticks', a: n, b: 0 },
        stem: '填一填。', parts, answerText: `10+${ones}=${n}`,
        explanation: `1捆小棒是10根，再添${ones}根就是${n}。`, hint: '1个十是10。' };
    }
    if (type === 'fillSymbol') {
      let other = ri(rng, 11, 19);
      if (other === n) other = n === 19 ? 18 : n + 1;
      const sym = n > other ? '>' : '<';
      const parts = [{ t: `${n} ` }, { slot: 'symbol', answer: sym }, { t: ` ${other}` }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual: { kind: 'numberline', a: n, b: other },
        stem: '在方框里填上 >、< 或 =。', parts, answerText: `${n}${sym}${other}`,
        explanation: `十位都是1，再比个位：${ones}和${other - 10}比，所以${n}${sym}${other}。`,
        hint: '十位相同，比个位。' };
    }
    return fromCore(level, { a: 10, op: '+', b: ones, result: n,
      visual: { kind: 'sticks', a: n, b: 0 },
      word: `${name}有1捆小棒（10根），又拿来${ones}根，一共有多少根？`,
      explain: `1个十加${ones}个一是${n}：10+${ones}=${n}。`, hint: '1捆就是10根。' }, 'equation', rng);
  }

  if (topic === 'compare') {
    const a = ri(rng, 21, 98); let b = ri(rng, 21, 98);
    if (b === a) b += 3;
    const sym = a > b ? '>' : '<';
    if (type === 'choice') {
      const tens = Math.floor(a / 10); const ones = a % 10;
      return { ...base, type, visual: { kind: 'sticks', a, b: 0 },
        stem: `${a}是由几个十和几个一组成的？`,
        options: shuffle(rng, [`${tens}个十和${ones}个一`, `${ones}个十和${tens}个一`,
          `${tens + 1}个十和${ones}个一`, `${tens}个十和${ones + 1}个一`]),
        answer: `${tens}个十和${ones}个一`,
        answerText: `${tens}个十和${ones}个一`,
        explanation: `${a}的十位上是${tens}，表示${tens}个十；个位上是${ones}，表示${ones}个一。`,
        hint: '看十位和个位上的数字。' };
    }
    if (type === 'fillSymbol') {
      const parts = [{ t: `${a} ` }, { slot: 'symbol', answer: sym }, { t: ` ${b}` }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual: { kind: 'numberline', a, b },
        stem: '在方框里填上 >、< 或 =。', parts, answerText: `${a}${sym}${b}`,
        explanation: `先比十位，十位大的数大，所以${a}${sym}${b}。`, hint: '先比十位上的数。' };
    }
    if (type === 'fillNumber') {
      const parts = [{ t: `${a}里面有` }, { slot: 'number', answer: String(Math.floor(a / 10)) },
        { t: '个十和' }, { slot: 'number', answer: String(a % 10) }, { t: '个一。' }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: { kind: 'sticks', a, b: 0 },
        stem: '填一填。', parts, answerText: `${a}里面有${Math.floor(a / 10)}个十和${a % 10}个一`,
        explanation: `十位是${Math.floor(a / 10)}，个位是${a % 10}。`, hint: '看数位。' };
    }
    const core = { a, op: '+', b: ri(rng, 3, 9), visual: { kind: 'sticks', a, b: 0 },
      word: `${name}收集了${a}枚邮票，又收集了${3}枚，现在有多少枚？`,
      explain: '', hint: '求一共，用加法。' };
    core.b = ri(rng, 3, 9); core.result = a + core.b;
    core.word = `${name}收集了${a}枚邮票，又收集了${core.b}枚，现在有多少枚？`;
    core.explain = `${a}+${core.b}=${core.result}。`;
    return fromCore(level, core, 'equation', rng);
  }

  if (topic === 'shapes') {
    const shapes = [
      { key: 'cuboid', name: '长方体', ex: '长方体像一块砖，相对的面一样大，有6个面。' },
      { key: 'cube', name: '正方体', ex: '正方体的6个面都是同样大的正方形。' },
      { key: 'cylinder', name: '圆柱', ex: '圆柱上下两个面是圆，侧面是弯曲的。' },
      { key: 'sphere', name: '球', ex: '球没有平面，可以向任意方向滚动。' },
      { key: 'rectangle', name: '长方形', ex: '长方形有4条边，对边相等，4个角都是直角。' },
      { key: 'square', name: '正方形', ex: '正方形4条边都相等，4个角都是直角。' },
      { key: 'circle', name: '圆', ex: '圆是弯曲的边围成的，没有角。' },
      { key: 'triangle', name: '三角形', ex: '三角形有3条边和3个角。' },
    ];
    const s = pick(rng, shapes);
    if (type === 'choice') {
      const others = shuffle(rng, shapes.filter((x) => x.key !== s.key)).slice(0, 3);
      return { ...base, type, visual: { kind: 'shape', shape: s.key },
        stem: '这个图形是什么？',
        options: shuffle(rng, [s, ...others].map((x) => x.name)), answer: s.name, answerText: s.name,
        explanation: s.ex,
        hint: '数一数边和角，看看面是平的还是弯的。' };
    }
    if (type === 'fillNumber') {
      const q = pick(rng, [
        { stem: '长方体有□个面。', ans: 6, shape: 'cuboid', ex: '长方体有上、下、前、后、左、右6个面。' },
        { stem: '正方体有□条棱。', ans: 12, shape: 'cube', ex: '正方体有12条棱，每条棱一样长。' },
        { stem: '长方体有□个顶点。', ans: 8, shape: 'cuboid', ex: '长方体有8个顶点。' },
        { stem: '三角形有□条边。', ans: 3, shape: 'triangle', ex: '三角形有3条边。' },
        { stem: '正方形有□条边。', ans: 4, shape: 'square', ex: '正方形有4条边，而且都相等。' },
      ]);
      const parts = q.stem.split('□').flatMap((t, i, arr) =>
        i < arr.length - 1 ? [{ t }, { slot: 'number', answer: String(q.ans) }] : [{ t }]);
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: { kind: 'shape', shape: q.shape },
        stem: '填一填。', parts, answerText: q.stem.replace('□', q.ans),
        explanation: q.ex, hint: '数一数面、棱或顶点。' };
    }
    if (type === 'fillSymbol') {
      const parts = [{ t: '长方体的面数 ' }, { slot: 'symbol', answer: '=' }, { t: ' 正方体的面数' }];
      return { ...base, type: 'fill', subtype: 'fillSymbol',
        visual: { kind: 'shape-pair', shapes: ['cuboid', 'cube'] },
        stem: '在方框里填上 >、< 或 =。', parts, answerText: '长方体的面数 = 正方体的面数',
        explanation: '长方体和正方体都有6个面，所以相等。', hint: '它们各有几个面？' };
    }
    const a = ri(rng, 4, 9); const b = ri(rng, 3, 8);
    return fromCore(level, { a, op: '+', b, result: a + b,
      visual: { kind: 'shape-pair', shapes: ['cube', 'cube'], counts: [a, b] },
      word: `左边有${a}个正方体积木，右边有${b}个，一共有多少个？`,
      explain: `把两边合起来：${a}+${b}=${a + b}。`, hint: '求一共，用加法。' }, 'equation', rng);
  }

  if (topic === 'money') {
    const yuan = ri(rng, 2, 9); const jiao = ri(rng, 1, 9);
    if (type === 'choice') {
      return { ...base, type, visual: { kind: 'money', yuan: 1, jiao: 0 },
        stem: '1元等于多少角？', options: shuffle(rng, ['10角', '100角', '5角', '2角']),
        answer: '10角', answerText: '1元=10角',
        explanation: '1元=10角，1角=10分。', hint: '想一想元和角的换算。' };
    }
    if (type === 'fillNumber') {
      const parts = [{ t: `${yuan}元${jiao}角 = ` }, { slot: 'number', answer: String(yuan * 10 + jiao) }, { t: '角' }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: { kind: 'money', yuan, jiao },
        stem: '填一填。', parts, answerText: `${yuan}元${jiao}角=${yuan * 10 + jiao}角`,
        explanation: `${yuan}元是${yuan * 10}角，再加${jiao}角是${yuan * 10 + jiao}角。`,
        hint: '先把元换成角。' };
    }
    if (type === 'fillSymbol') {
      const parts = [{ t: '1元 ' }, { slot: 'symbol', answer: '>' }, { t: ' 9角' }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual: { kind: 'money', yuan: 1, jiao: 9 },
        stem: '在方框里填上 >、< 或 =。', parts, answerText: '1元>9角',
        explanation: '1元=10角，10角比9角多。', hint: '先把1元换成角。' };
    }
    const a = ri(rng, 6, 15); const b = ri(rng, 4, 12);
    return fromCore(level, { a, op: '+', b, result: a + b, visual: { kind: 'money', yuan: a, jiao: 0 },
      word: `一支钢笔${a}元，一个笔记本${b}元，买这两样一共要多少元？`,
      explain: `把价钱合起来：${a}+${b}=${a + b}元。`, hint: '求一共，用加法。' }, 'equation', rng);
  }

  if (topic === 'remainder') {
    const b = ri(rng, 3, 8); const q = ri(rng, 3, 9); const r = ri(rng, 1, b - 1);
    const a = b * q + r;
    if (type === 'choice') {
      const opts = new Set([r]);
      while (opts.size < 4) opts.add(ri(rng, 0, b + 2));
      return { ...base, type, visual: { kind: 'share', total: a, groups: b, perGroup: q, remainder: r },
        stem: `${a} ÷ ${b} 的余数是几？`, options: shuffle(rng, [...opts]).map(String),
        answer: String(r), answerText: `${a}÷${b}=${q}……${r}`,
        explanation: `${b}×${q}=${b * q}，${a}-${b * q}=${r}，余数${r}比除数${b}小。`,
        hint: '余数一定要比除数小。' };
    }
    if (type === 'fillNumber' || type === 'fillSymbol') {
      if (type === 'fillSymbol') {
        const parts = [{ t: '余数 ' }, { slot: 'symbol', answer: '<' }, { t: ' 除数' }];
        return { ...base, type: 'fill', subtype: 'fillSymbol', visual: { kind: 'share', total: a, groups: b, perGroup: q, remainder: r },
          stem: '在方框里填上 >、< 或 =。', parts, answerText: '余数 < 除数',
          explanation: '有余数的除法里，余数一定要比除数小。', hint: '如果余数比除数大，还能再分一份。' };
      }
      const parts = [{ t: `${a} ÷ ${b} = ${q} …… ` }, { slot: 'number', answer: String(r) }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: { kind: 'share', total: a, groups: b, perGroup: q, remainder: r },
        stem: '填一填。', parts, answerText: `${a}÷${b}=${q}……${r}`,
        explanation: `${b}×${q}=${b * q}，还剩${a}-${b * q}=${r}。`, hint: '先想口诀，再算还剩多少。' };
    }
    return { ...base, type: 'equation', visual: { kind: 'share', total: a, groups: b, perGroup: q, remainder: r },
      stem: `${a}个苹果，每袋装${b}个，可以装满多少袋？还剩多少个？`,
      rows: [[
        { slot: 'number', answer: String(a) }, { slot: 'symbol', answer: '÷' },
        { slot: 'number', answer: String(b) }, { t: '=' },
        { slot: 'number', answer: String(q) }, { t: '……' },
        { slot: 'number', answer: String(r) },
      ]],
      answerText: `${a}÷${b}=${q}……${r}`,
      explanation: `每袋${b}个，${b}×${q}=${b * q}，装满${q}袋，还剩${r}个。`,
      hint: '想乘法口诀，余数要比除数小。' };
  }

  if (topic === 'time') {
    const h = ri(rng, 1, 12); const m = pick(rng, [0, 10, 15, 20, 30, 40, 45, 50]);
    const fmt = (hh, mm) => `${hh}时${mm === 0 ? '整' : `${mm}分`}`;
    if (type === 'choice') {
      const opts = new Set([fmt(h, m)]);
      while (opts.size < 4) opts.add(fmt(ri(rng, 1, 12), pick(rng, [0, 15, 30, 45])));
      return { ...base, type, visual: { kind: 'clock', h, m },
        stem: '钟面上是几时几分？', options: shuffle(rng, [...opts]),
        answer: fmt(h, m), answerText: fmt(h, m),
        explanation: `短针是时针，指向${h}附近；长针是分针，指向${m / 5}，是${m}分。`,
        hint: '短针看时，长针看分。' };
    }
    if (type === 'fillNumber') {
      const parts = [{ t: '1时 = ' }, { slot: 'number', answer: '60' }, { t: '分' }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: { kind: 'clock', h, m },
        stem: '填一填。', parts, answerText: '1时=60分',
        explanation: '分针走一圈是60分，也就是1时。', hint: '分针走一圈是多少分？' };
    }
    if (type === 'fillSymbol') {
      const parts = [{ t: '90分 ' }, { slot: 'symbol', answer: '=' }, { t: ' 1时30分' }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual: { kind: 'clock', h: 1, m: 30 },
        stem: '在方框里填上 >、< 或 =。', parts, answerText: '90分=1时30分',
        explanation: '1时=60分，60+30=90分。', hint: '先把1时换成60分。' };
    }
    const start = ri(rng, 7, 9); const dur = ri(rng, 1, 3);
    return fromCore(level, { a: start, op: '+', b: dur, result: start + dur,
      visual: { kind: 'clock', h: start, m: 0 },
      word: `${name}早上${start}时开始写作业，写了${dur}小时，几时写完？`,
      explain: `开始时间加经过时间：${start}+${dur}=${start + dur}时。`,
      hint: '用开始时间加上经过的时间。' }, 'equation', rng);
  }

  if (topic === 'length') {
    const cm = ri(rng, 2, 9);
    if (type === 'choice') {
      return { ...base, type, visual: { kind: 'ruler', cm },
        stem: '1米等于多少厘米？', options: shuffle(rng, ['100厘米', '10厘米', '1000厘米', '60厘米']),
        answer: '100厘米', answerText: '1米=100厘米',
        explanation: '1米=10分米=100厘米，1厘米=10毫米。', hint: '米、分米、厘米每级相差10倍。' };
    }
    if (type === 'fillNumber') {
      const parts = [{ t: `${cm}厘米 = ` }, { slot: 'number', answer: String(cm * 10) }, { t: '毫米' }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: { kind: 'ruler', cm },
        stem: '填一填。', parts, answerText: `${cm}厘米=${cm * 10}毫米`,
        explanation: `1厘米=10毫米，${cm}厘米就是${cm * 10}毫米。`, hint: '1厘米等于10毫米。' };
    }
    if (type === 'fillSymbol') {
      const parts = [{ t: '1分米 ' }, { slot: 'symbol', answer: '>' }, { t: ' 9厘米' }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual: { kind: 'ruler', cm: 10 },
        stem: '在方框里填上 >、< 或 =。', parts, answerText: '1分米>9厘米',
        explanation: '1分米=10厘米，比9厘米长。', hint: '先把分米换成厘米。' };
    }
    const a = ri(rng, 25, 60); const b = ri(rng, 12, 35);
    return fromCore(level, { a, op: '+', b, result: a + b, visual: { kind: 'ruler', cm: 5 },
      word: `一根绳子长${a}厘米，另一根长${b}厘米，接起来一共长多少厘米？`,
      explain: `把两段长度合起来：${a}+${b}=${a + b}厘米。`, hint: '求一共，用加法。' }, 'equation', rng);
  }

  if (topic === 'angle') {
    const kinds = [
      { key: 'right', name: '直角', deg: 90 }, { key: 'acute', name: '锐角', deg: 45 },
      { key: 'obtuse', name: '钝角', deg: 120 },
    ];
    const k = pick(rng, kinds);
    if (type === 'choice') {
      return { ...base, type, visual: { kind: 'angle', deg: k.deg },
        stem: '这个角是什么角？', options: shuffle(rng, ['直角', '锐角', '钝角']),
        answer: k.name, answerText: k.name,
        explanation: '直角是90度，比直角小的是锐角，比直角大的是钝角。',
        hint: '和三角尺上的直角比一比。' };
    }
    if (type === 'fillNumber') {
      const parts = [{ t: '一个直角是' }, { slot: 'number', answer: '90' }, { t: '度。' }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: { kind: 'angle', deg: 90 },
        stem: '填一填。', parts, answerText: '一个直角是90度',
        explanation: '直角等于90度。', hint: '三角尺上最大的角是直角。' };
    }
    if (type === 'fillSymbol') {
      const parts = [{ t: '锐角 ' }, { slot: 'symbol', answer: '<' }, { t: ' 直角' }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual: { kind: 'angle', deg: 45 },
        stem: '在方框里填上 >、< 或 =。', parts, answerText: '锐角 < 直角',
        explanation: '锐角比90度的直角小。', hint: '锐角比直角大还是小？' };
    }
    const a = pick(rng, [30, 40, 45, 60]); const b = 90 - a;
    return fromCore(level, { a: 90, op: '-', b: a, result: b, visual: { kind: 'angle', deg: a },
      word: `两个角拼成一个直角，其中一个是${a}度，另一个是多少度？`,
      explain: `直角是90度，90-${a}=${b}度。`, hint: '用直角的90度减去已知的角。' }, 'equation', rng);
  }

  if (topic === 'mixed') {
    const a = ri(rng, 3, 9); const b = ri(rng, 2, 8); const c = ri(rng, 5, 30);
    const sub = (c % (a * b)) || ri(rng, 1, a * b - 1);
    const form = rng() < 0.5
      ? { expr: `${c}+${a}×${b}`, result: c + a * b, first: `${a}×${b}=${a * b}`,
          slots: [c, '+', a, '×', b], word: `${name}有${c}元零花钱，又帮妈妈买了${a}支笔，每支${b}元。零花钱和买笔花的钱一共是多少元？列综合算式算一算。` }
      : { expr: `${a}×${b}-${sub}`, result: a * b - sub, first: `${a}×${b}=${a * b}`,
          slots: [a, '×', b, '-', sub], word: `每盒有${b}个零件，${a}盒一共有多少个？用掉${sub}个后还剩多少个？` };
    if (type === 'choice') {
      const opts = new Set([form.result]);
      while (opts.size < 4) opts.add(form.result + pick(rng, [-8, -3, 3, 8, 10]));
      return { ...base, type, visual: { kind: 'array', rows: a, cols: b },
        stem: `${form.expr} = ?`, options: shuffle(rng, [...opts]).map(String),
        answer: String(form.result), answerText: `${form.expr}=${form.result}`,
        explanation: `混合运算先算乘除：先算${form.first}，再算加减，得${form.result}。`,
        hint: '有乘法先算乘法。' };
    }
    if (type === 'fillNumber') {
      const parts = [{ t: `${form.expr} = ` }, { slot: 'number', answer: String(form.result) }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: { kind: 'array', rows: a, cols: b },
        stem: '填一填。', parts, answerText: `${form.expr}=${form.result}`,
        explanation: `先算${form.first}，再算加减。`, hint: '先算乘法。' };
    }
    if (type === 'fillSymbol') {
      const other = form.result + pick(rng, [-5, 5]);
      const sym = form.result > other ? '>' : '<';
      const parts = [{ t: `${form.expr} ` }, { slot: 'symbol', answer: sym }, { t: ` ${other}` }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual: { kind: 'array', rows: a, cols: b },
        stem: '在方框里填上 >、< 或 =。', parts, answerText: `${form.expr}${sym}${other}`,
        explanation: `${form.expr}=${form.result}，所以填${sym}。`, hint: '先算出左边得数。' };
    }
    const [n1, o1, n2, o2, n3] = form.slots;
    return { ...base, type: 'equation', visual: { kind: 'array', rows: a, cols: b },
      stem: form.word,
      rows: [[
        { slot: 'number', answer: String(n1) }, { slot: 'symbol', answer: o1 },
        { slot: 'number', answer: String(n2) }, { slot: 'symbol', answer: o2 },
        { slot: 'number', answer: String(n3) }, { t: '=' },
        { slot: 'number', answer: String(form.result) },
      ]],
      answerText: `${form.expr}=${form.result}`,
      explanation: `列综合算式：${form.expr}=${form.result}，先算${form.first}。`,
      hint: '把两步合成一个算式，先算乘法。' };
  }

  if (topic === 'geo3') {
    const w = ri(rng, 6, 12); const h = ri(rng, 3, Math.min(9, w - 1));
    const per = (w + h) * 2; const area = w * h;
    if (type === 'choice') {
      const opts = new Set([area]);
      while (opts.size < 4) opts.add(area + pick(rng, [-w, -2, 2, w, 10]));
      return { ...base, type, visual: { kind: 'rect', w, h, mode: 'area' },
        stem: `长方形长${w}厘米、宽${h}厘米，面积是多少平方厘米？`,
        options: shuffle(rng, [...opts]).map(String), answer: String(area),
        answerText: `${w}×${h}=${area}平方厘米`,
        explanation: `长方形面积=长×宽，${w}×${h}=${area}平方厘米。`, hint: '面积用长乘宽。' };
    }
    if (type === 'fillNumber') {
      const parts = [{ t: `长${w}厘米、宽${h}厘米的长方形，周长是` },
        { slot: 'number', answer: String(per) }, { t: '厘米。' }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: { kind: 'rect', w, h, mode: 'perimeter' },
        stem: '填一填。', parts, answerText: `周长${per}厘米`,
        explanation: `周长=（长+宽）×2=（${w}+${h}）×2=${per}厘米。`, hint: '周长是围一圈的长度。' };
    }
    if (type === 'fillSymbol') {
      const other = area + pick(rng, [-6, 6]);
      const sym = area > other ? '>' : '<';
      const parts = [{ t: `${w}×${h} ` }, { slot: 'symbol', answer: sym }, { t: ` ${other}` }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual: { kind: 'rect', w, h, mode: 'area' },
        stem: '在方框里填上 >、< 或 =。', parts, answerText: `${w}×${h}${sym}${other}`,
        explanation: `${w}×${h}=${area}。`, hint: '先算出左边。' };
    }
    return { ...base, type: 'equation', visual: { kind: 'rect', w, h, mode: 'perimeter' },
      stem: `给一块长${w}米、宽${h}米的菜地围篱笆，篱笆一共长多少米？`,
      rows: [[
        { t: '(' }, { slot: 'number', answer: String(w) }, { slot: 'symbol', answer: '+' },
        { slot: 'number', answer: String(h) }, { t: ')' }, { slot: 'symbol', answer: '×' },
        { slot: 'number', answer: '2' }, { t: '=' }, { slot: 'number', answer: String(per) },
      ]],
      answerText: `(${w}+${h})×2=${per}米`,
      explanation: `周长=（长+宽）×2，（${w}+${h}）×2=${per}米。`,
      hint: '先算长加宽，再乘2。' };
  }

  if (topic === 'fraction') {
    const d = pick(rng, [4, 5, 6, 8, 9, 10]);
    const n1 = ri(rng, 1, d - 2); const n2 = ri(rng, 1, d - n1 - 0) || 1;
    const sum = Math.min(n1 + n2, d);
    if (type === 'choice') {
      const opts = new Set([`${n1}/${d}`]);
      while (opts.size < 4) opts.add(`${ri(rng, 1, d)}/${d}`);
      return { ...base, type, visual: { kind: 'fraction', n: n1, d },
        stem: '涂色部分占整个图形的几分之几？',
        options: shuffle(rng, [...opts]), answer: `${n1}/${d}`, answerText: `${n1}/${d}`,
        explanation: `平均分成${d}份，涂色${n1}份，就是${d}分之${n1}。`,
        hint: '先数一共平均分成几份。' };
    }
    if (type === 'fillNumber') {
      const parts = [{ t: `${n1}/${d} + ${n2}/${d} = ` }, { slot: 'number', answer: String(sum) }, { t: `/${d}` }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: { kind: 'fraction', n: n1, d },
        stem: '填一填。', parts, answerText: `${n1}/${d}+${n2}/${d}=${sum}/${d}`,
        explanation: `分母不变，分子相加：${n1}+${n2}=${sum}。`, hint: '分母不变，只加分子。' };
    }
    if (type === 'fillSymbol') {
      let other = ri(rng, 1, d);
      if (other === n1) other = n1 === d ? n1 - 1 : n1 + 1;
      const sym = n1 > other ? '>' : '<';
      const parts = [{ t: `${n1}/${d} ` }, { slot: 'symbol', answer: sym }, { t: ` ${other}/${d}` }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual: { kind: 'fraction', n: n1, d },
        stem: '在方框里填上 >、< 或 =。', parts, answerText: `${n1}/${d}${sym}${other}/${d}`,
        explanation: `分母相同，分子大的分数大。`, hint: '分母相同比分子。' };
    }
    return { ...base, type: 'equation', visual: { kind: 'fraction', n: n1, d },
      stem: `一块披萨平均切成${d}份，${name}吃了${n1}份，妈妈吃了${n2}份，他们一共吃了这块披萨的几分之几？`,
      rows: [[
        { slot: 'number', answer: String(n1) }, { t: `/${d}` }, { slot: 'symbol', answer: '+' },
        { slot: 'number', answer: String(n2) }, { t: `/${d}` }, { t: '=' },
        { slot: 'number', answer: String(sum) }, { t: `/${d}` },
      ]],
      answerText: `${n1}/${d}+${n2}/${d}=${sum}/${d}`,
      explanation: `分母不变，分子相加，得${sum}/${d}。`, hint: '分母不变，只加分子。' };
  }

  if (topic === 'decimal') {
    const a = (ri(rng, 12, 89) / 10); const b = (ri(rng, 11, 68) / 10);
    const sum = Math.round((a + b) * 10) / 10;
    const fmt = (x) => x.toFixed(1);
    if (type === 'choice') {
      const opts = new Set([fmt(sum)]);
      while (opts.size < 4) opts.add(fmt(Math.round((sum + pick(rng, [-1, -0.2, 0.2, 1])) * 10) / 10));
      return { ...base, type, visual: { kind: 'money', yuan: Math.floor(a), jiao: Math.round((a % 1) * 10) },
        stem: `${fmt(a)} + ${fmt(b)} = ?`, options: shuffle(rng, [...opts]),
        answer: fmt(sum), answerText: `${fmt(a)}+${fmt(b)}=${fmt(sum)}`,
        explanation: `小数点对齐，十分位相加满十向个位进1，得${fmt(sum)}。`,
        hint: '小数点要对齐。' };
    }
    if (type === 'fillNumber') {
      const parts = [{ t: `${fmt(a)}元 = ` }, { slot: 'number', answer: String(Math.round(a * 10)) }, { t: '角' }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: { kind: 'money', yuan: Math.floor(a), jiao: Math.round((a % 1) * 10) },
        stem: '填一填。', parts, answerText: `${fmt(a)}元=${Math.round(a * 10)}角`,
        explanation: `1元=10角，${fmt(a)}元是${Math.round(a * 10)}角。`, hint: '小数点后一位表示角。' };
    }
    if (type === 'fillSymbol') {
      const other = Math.round((a + pick(rng, [-0.5, 0.5])) * 10) / 10;
      const sym = a > other ? '>' : '<';
      const parts = [{ t: `${fmt(a)} ` }, { slot: 'symbol', answer: sym }, { t: ` ${fmt(other)}` }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual: { kind: 'numberline', a, b: other },
        stem: '在方框里填上 >、< 或 =。', parts, answerText: `${fmt(a)}${sym}${fmt(other)}`,
        explanation: '先比整数部分，再比十分位。', hint: '先比小数点左边的数。' };
    }
    return { ...base, type: 'equation', decimal: true,
      visual: { kind: 'money', yuan: Math.floor(a), jiao: Math.round((a % 1) * 10) },
      stem: `一本笔记本${fmt(a)}元，一支笔${fmt(b)}元，一共要多少元？`,
      rows: [[
        { slot: 'number', answer: fmt(a) }, { slot: 'symbol', answer: '+' },
        { slot: 'number', answer: fmt(b) }, { t: '=' },
        { slot: 'number', answer: fmt(sum) },
      ]],
      answerText: `${fmt(a)}+${fmt(b)}=${fmt(sum)}元`,
      explanation: `小数点对齐相加，得${fmt(sum)}元。`, hint: '小数点对齐再加。' };
  }

  if (topic === 'direction') {
    // 地图：学校在中心，四个地点在东南西北；配图只标北箭头，不写答案方向
    const places = [
      { name: '书店', dir: '东', x: 268, y: 72 }, { name: '公园', dir: '西', x: 62, y: 72 },
      { name: '邮局', dir: '北', x: 165, y: 24 }, { name: '超市', dir: '南', x: 165, y: 122 },
    ];
    const visual = { kind: 'compass', places: places.map(({ name: n, x, y }) => ({ name: n, x, y })) };
    const opposite = { 东: '西', 西: '东', 南: '北', 北: '南', 东北: '西南', 西南: '东北', 东南: '西北', 西北: '东南' };
    if (type === 'choice') {
      const variant = ri(rng, 0, 2);
      if (variant === 0) {
        const p = pick(rng, places);
        return { ...base, type, visual,
          stem: `看地图，${p.name}在学校的哪一面？`,
          options: shuffle(rng, ['东面', '南面', '西面', '北面']),
          answer: `${p.dir}面`, answerText: `${p.name}在学校${p.dir}面`,
          explanation: `地图上上面是北、下面是南、左面是西、右面是东，${p.name}在学校${p.dir}面。`,
          hint: '先找到北箭头，再看地点在学校哪边。' };
      }
      if (variant === 1) {
        const d = pick(rng, Object.keys(opposite));
        const opts = new Set([`${opposite[d]}面`]);
        while (opts.size < 4) opts.add(`${pick(rng, Object.keys(opposite))}面`);
        return { ...base, type, visual,
          stem: `和${d}面相对的是哪一面？`,
          options: shuffle(rng, [...opts]), answer: `${opposite[d]}面`,
          answerText: `${d}面相对${opposite[d]}面`,
          explanation: `东和西相对，南和北相对，所以${d}面相对的是${opposite[d]}面。`,
          hint: '想一想：东对西，南对北。' };
      }
      return { ...base, type, visual,
        stem: '早晨太阳从哪一面升起？',
        options: shuffle(rng, ['东面', '南面', '西面', '北面']),
        answer: '东面', answerText: '太阳从东面升起',
        explanation: '太阳东升西落，早晨从东面升起，傍晚从西面落下。',
        hint: '想一想早晨太阳在哪边。' };
    }
    if (type === 'fillNumber') {
      const a = ri(rng, 24, 68); const b = ri(rng, 13, 45);
      const parts = [{ t: `从学校向东走${a}米到书店，再向东走${b}米到公园，一共走了` },
        { slot: 'number', answer: String(a + b) }, { t: '米。' }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual,
        stem: '填一填。', parts, answerText: `${a}+${b}=${a + b}米`,
        explanation: `两段路合起来：${a}+${b}=${a + b}米。`, hint: '把两段路加起来。' };
    }
    if (type === 'fillSymbol') {
      const a = ri(rng, 26, 85); let b = ri(rng, 26, 85);
      if (b === a) b += 7;
      const sym = a > b ? '>' : '<';
      const parts = [{ t: `向东走${a}米 ` }, { slot: 'symbol', answer: sym }, { t: ` 向西走${b}米` }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual,
        stem: '在方框里填上 >、< 或 =。', parts, answerText: `${a}米${sym}${b}米`,
        explanation: `比一比走的米数：${a}${sym}${b}。`, hint: '只比数字大小。' };
    }
    const a = ri(rng, 35, 78); const b = ri(rng, 12, a - 10);
    return fromCore(level, { a, op: '-', b, result: a - b, visual,
      word: `${name}从学校向东走${a}米，又往回向西走${b}米，现在离学校多少米？`,
      explain: `往回走要减去：${a}-${b}=${a - b}米。`, hint: '向东走的减去往回走的。' }, 'equation', rng);
  }

  if (topic === 'data') {
    // 数据收集整理：条形图每格代表1个，配图不写数量数字，孩子数格子
    const cats = shuffle(rng, [
      { label: '苹果', color: '#ef5350' }, { label: '香蕉', color: '#fbc02d' },
      { label: '橘子', color: '#fb8c00' }, { label: '葡萄', color: '#8e24aa' },
    ]);
    const counts = shuffle(rng, [ri(rng, 3, 5), ri(rng, 6, 8), ri(rng, 9, 11), ri(rng, 12, 14)]);
    const items = cats.map((c, i) => ({ ...c, count: counts[i] }));
    const visual = { kind: 'barchart', items };
    const max = items.reduce((m, x) => (x.count > m.count ? x : m), items[0]);
    const min = items.reduce((m, x) => (x.count < m.count ? x : m), items[0]);
    if (type === 'choice') {
      if (rng() < 0.5) {
        return { ...base, type, visual,
          stem: '看统计图，哪种水果的数量最多？',
          options: shuffle(rng, items.map((x) => x.label)),
          answer: max.label, answerText: `${max.label}最多，有${max.count}个`,
          explanation: `条形越长数量越多，${max.label}的条形最长，有${max.count}个。`,
          hint: '看哪一根条形最长。' };
      }
      const it = pick(rng, items);
      const opts = new Set([it.count]);
      while (opts.size < 4) opts.add(Math.max(1, it.count + pick(rng, [-2, -1, 1, 2, 3])));
      return { ...base, type, visual,
        stem: `看统计图，${it.label}有多少个？`,
        options: shuffle(rng, [...opts]).map(String),
        answer: String(it.count), answerText: `${it.label}有${it.count}个`,
        explanation: `一格代表1个，数一数${it.label}的格子，有${it.count}个。`,
        hint: '一格一格数，不要漏。' };
    }
    if (type === 'fillNumber') {
      if (rng() < 0.5) {
        const parts = [{ t: `${max.label}比${min.label}多` },
          { slot: 'number', answer: String(max.count - min.count) }, { t: '个。' }];
        return { ...base, type: 'fill', subtype: 'fillNumber', visual,
          stem: '填一填。', parts, answerText: `${max.count}-${min.count}=${max.count - min.count}个`,
          explanation: `${max.label}${max.count}个，${min.label}${min.count}个，多${max.count}-${min.count}=${max.count - min.count}个。`,
          hint: '先数出两种水果各有多少。' };
      }
      const [x, y] = shuffle(rng, items).slice(0, 2);
      const parts = [{ t: `${x.label}和${y.label}一共有` },
        { slot: 'number', answer: String(x.count + y.count) }, { t: '个。' }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual,
        stem: '填一填。', parts, answerText: `${x.count}+${y.count}=${x.count + y.count}个`,
        explanation: `${x.label}${x.count}个，${y.label}${y.count}个，一共${x.count}+${y.count}=${x.count + y.count}个。`,
        hint: '先数出两种水果各有多少，再加起来。' };
    }
    if (type === 'fillSymbol') {
      const [x, y] = shuffle(rng, items).slice(0, 2);
      const sym = x.count > y.count ? '>' : '<';
      const parts = [{ t: `${x.label}的数量 ` }, { slot: 'symbol', answer: sym }, { t: ` ${y.label}的数量` }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual,
        stem: '在方框里填上 >、< 或 =。', parts,
        answerText: `${x.label}${x.count}个${sym}${y.label}${y.count}个`,
        explanation: `${x.label}有${x.count}个，${y.label}有${y.count}个，所以填${sym}。`,
        hint: '条形长的数量多。' };
    }
    const total = items.reduce((s, x) => s + x.count, 0);
    if (rng() < 0.5) {
      return { ...base, type: 'equation', visual,
        stem: `${max.label}有${max.count}个，${min.label}有${min.count}个，${max.label}比${min.label}多多少个？`,
        rows: [[
          { slot: 'number', answer: String(max.count) }, { slot: 'symbol', answer: '-' },
          { slot: 'number', answer: String(min.count) }, { t: '=' },
          { slot: 'number', answer: String(max.count - min.count) },
        ]],
        answerText: `${max.count}-${min.count}=${max.count - min.count}个`,
        explanation: `求多多少用减法：${max.count}-${min.count}=${max.count - min.count}个。`,
        hint: '求相差多少，用减法。' };
    }
    const [x, y] = shuffle(rng, items).slice(0, 2);
    return { ...base, type: 'equation', visual,
      stem: `统计图里${x.label}有${x.count}个，${y.label}有${y.count}个，这两种水果一共有多少个？`,
      rows: [[
        { slot: 'number', answer: String(x.count) }, { slot: 'symbol', answer: '+' },
        { slot: 'number', answer: String(y.count) }, { t: '=' },
        { slot: 'number', answer: String(x.count + y.count) },
      ]],
      answerText: `${x.count}+${y.count}=${x.count + y.count}个`,
      explanation: `把两种水果合起来：${x.count}+${y.count}=${x.count + y.count}个。`,
      hint: '求一共，用加法。' };
  }

  if (topic === 'calendar') {
    const bigMonths = [1, 3, 5, 7, 8, 10, 12];
    const smallMonths = [4, 6, 9, 11];
    const month = ri(rng, 1, 12);
    const visual = { kind: 'calendar', year: 2027, month, highlight: ri(rng, 5, 20) };
    const daysOf = (m, leap = false) => (m === 2 ? (leap ? 29 : 28) : bigMonths.includes(m) ? 31 : 30);
    if (type === 'choice') {
      const variant = ri(rng, 0, 2);
      if (variant === 0) {
        const big = pick(rng, bigMonths);
        const opts = shuffle(rng, [`${big}月`, ...shuffle(rng, smallMonths).slice(0, 2).map((m) => `${m}月`), '2月']);
        return { ...base, type, visual,
          stem: '下面哪个月是大月，有31天？', options: opts,
          answer: `${big}月`, answerText: `${big}月是大月，31天`,
          explanation: '大月有1、3、5、7、8、10、12月，都是31天。',
          hint: '想一想大月的口诀：一三五七八十腊。' };
      }
      if (variant === 1) {
        const leap = rng() < 0.5;
        const year = leap ? pick(rng, [2024, 2028, 2032]) : pick(rng, [2025, 2026, 2027, 2029]);
        return { ...base, type, visual: { kind: 'calendar', year, month: 2, highlight: 1 },
          stem: `${year}年是${leap ? '闰年' : '平年'}，这一年的2月有多少天？`,
          options: shuffle(rng, ['28天', '29天', '30天', '31天']),
          answer: leap ? '29天' : '28天', answerText: `${year}年2月${leap ? 29 : 28}天`,
          explanation: leap ? '闰年2月有29天，全年366天。' : '平年2月有28天，全年365天。',
          hint: '闰年2月多一天。' };
      }
      return { ...base, type, visual,
        stem: '一年有多少个月？其中大月有几个？',
        options: shuffle(rng, ['12个月，7个大月', '12个月，5个大月', '10个月，7个大月', '12个月，6个大月']),
        answer: '12个月，7个大月', answerText: '12个月，7个大月',
        explanation: '一年12个月，大月7个，小月4个，再加上2月。',
        hint: '7个大月、4个小月、1个2月。' };
    }
    if (type === 'fillNumber') {
      const variant = ri(rng, 0, 2);
      if (variant === 0) {
        const m = pick(rng, [...bigMonths, ...smallMonths]);
        const parts = [{ t: `${m}月有` }, { slot: 'number', answer: String(daysOf(m)) }, { t: '天。' }];
        return { ...base, type: 'fill', subtype: 'fillNumber',
          visual: { kind: 'calendar', year: 2027, month: m, highlight: 1 },
          stem: '填一填。', parts, answerText: `${m}月有${daysOf(m)}天`,
          explanation: bigMonths.includes(m) ? `${m}月是大月，有31天。` : `${m}月是小月，有30天。`,
          hint: '大月31天，小月30天。' };
      }
      if (variant === 1) {
        const weeks = ri(rng, 2, 9);
        const parts = [{ t: `${weeks}个星期有` }, { slot: 'number', answer: String(weeks * 7) }, { t: '天。' }];
        return { ...base, type: 'fill', subtype: 'fillNumber', visual,
          stem: '填一填。', parts, answerText: `${weeks}×7=${weeks * 7}天`,
          explanation: `一个星期7天，${weeks}个星期是${weeks}×7=${weeks * 7}天。`,
          hint: '一个星期有7天。' };
      }
      const leap = rng() < 0.5;
      const parts = [{ t: `${leap ? '闰年' : '平年'}全年有` },
        { slot: 'number', answer: leap ? '366' : '365' }, { t: '天。' }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual,
        stem: '填一填。', parts, answerText: `${leap ? '闰年366' : '平年365'}天`,
        explanation: leap ? '闰年2月29天，全年366天。' : '平年2月28天，全年365天。',
        hint: '平年365，闰年多一天。' };
    }
    if (type === 'fillSymbol') {
      if (rng() < 0.5) {
        const parts = [{ t: '1月的天数 ' }, { slot: 'symbol', answer: '>' }, { t: ' 平年2月的天数' }];
        return { ...base, type: 'fill', subtype: 'fillSymbol', visual,
          stem: '在方框里填上 >、< 或 =。', parts, answerText: '31天>28天',
          explanation: '1月是大月31天，平年2月28天。', hint: '先想每个月有多少天。' };
      }
      const weeks = ri(rng, 2, 6);
      const other = weeks * 7 + pick(rng, [-3, 3]);
      const sym = weeks * 7 > other ? '>' : '<';
      const parts = [{ t: `${weeks}个星期 ` }, { slot: 'symbol', answer: sym }, { t: ` ${other}天` }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual,
        stem: '在方框里填上 >、< 或 =。', parts, answerText: `${weeks}个星期=${weeks * 7}天${sym}${other}天`,
        explanation: `${weeks}个星期是${weeks * 7}天，再和${other}天比。`,
        hint: '先把星期换成天。' };
    }
    const weeks = ri(rng, 3, 9);
    return fromCore(level, { a: weeks, op: '×', b: 7, result: weeks * 7, visual,
      word: `${name}每天坚持读绘本，坚持了${weeks}个星期，一共坚持了多少天？`,
      explain: `一个星期7天，${weeks}个星期是${weeks}×7=${weeks * 7}天。`,
      hint: '一个星期有7天，用乘法。' }, 'equation', rng);
  }

  if (topic === 'kmton') {
    const visualRoad = { kind: 'road', label: '学校到公园的路' };
    const visualTruck = { kind: 'truck', sacks: 4, sackLabel: '500千克' };
    if (type === 'choice') {
      const variant = ri(rng, 0, 2);
      if (variant === 0) {
        return { ...base, type, visual: visualRoad,
          stem: '1千米等于多少米？',
          options: shuffle(rng, ['1000米', '100米', '10000米', '60米']),
          answer: '1000米', answerText: '1千米=1000米',
          explanation: '千米是比米大的长度单位，1千米=1000米。',
          hint: '千米的“千”就是1000。' };
      }
      if (variant === 1) {
        return { ...base, type, visual: visualTruck,
          stem: '1吨等于多少千克？',
          options: shuffle(rng, ['1000千克', '100千克', '10000千克', '500千克']),
          answer: '1000千克', answerText: '1吨=1000千克',
          explanation: '吨是比千克大的质量单位，1吨=1000千克。',
          hint: '1吨是1000个1千克。' };
      }
      return { ...base, type, visual: visualTruck,
        stem: '一辆卡车的载质量大约是5（　），括号里填什么单位？',
        options: shuffle(rng, ['吨', '千克', '克', '米']),
        answer: '吨', answerText: '卡车载质量约5吨',
        explanation: '卡车装的东西很重，要用吨作单位。',
        hint: '很重的东西用吨。' };
    }
    if (type === 'fillNumber') {
      const variant = ri(rng, 0, 2);
      if (variant === 0) {
        const km = ri(rng, 2, 9);
        const parts = [{ t: `${km}千米 = ` }, { slot: 'number', answer: String(km * 1000) }, { t: '米' }];
        return { ...base, type: 'fill', subtype: 'fillNumber', visual: visualRoad,
          stem: '填一填。', parts, answerText: `${km}千米=${km * 1000}米`,
          explanation: `1千米=1000米，${km}千米就是${km * 1000}米。`, hint: '千米换米，添3个0。' };
      }
      if (variant === 1) {
        const ton = ri(rng, 2, 8);
        const parts = [{ t: `${ton}吨 = ` }, { slot: 'number', answer: String(ton * 1000) }, { t: '千克' }];
        return { ...base, type: 'fill', subtype: 'fillNumber', visual: visualTruck,
          stem: '填一填。', parts, answerText: `${ton}吨=${ton * 1000}千克`,
          explanation: `1吨=1000千克，${ton}吨就是${ton * 1000}千克。`, hint: '吨换千克，添3个0。' };
      }
      const ton = ri(rng, 2, 9);
      const parts = [{ t: `${ton * 1000}千克 = ` }, { slot: 'number', answer: String(ton) }, { t: '吨' }];
      return { ...base, type: 'fill', subtype: 'fillNumber', visual: visualTruck,
        stem: '填一填。', parts, answerText: `${ton * 1000}千克=${ton}吨`,
        explanation: `1000千克=1吨，${ton * 1000}千克就是${ton}吨。`, hint: '千克换吨，去掉3个0。' };
    }
    if (type === 'fillSymbol') {
      if (rng() < 0.5) {
        const km = ri(rng, 2, 6);
        const other = km * 1000 + pick(rng, [-200, 200, 0]);
        const sym = km * 1000 > other ? '>' : km * 1000 < other ? '<' : '=';
        const parts = [{ t: `${km}千米 ` }, { slot: 'symbol', answer: sym }, { t: ` ${other}米` }];
        return { ...base, type: 'fill', subtype: 'fillSymbol', visual: visualRoad,
          stem: '在方框里填上 >、< 或 =。', parts, answerText: `${km}千米=${km * 1000}米${sym}${other}米`,
          explanation: `先换算：${km}千米=${km * 1000}米，再比较。`, hint: '先把千米换成米。' };
      }
      const ton = ri(rng, 2, 6);
      const other = ton * 1000 + pick(rng, [-500, 500, 0]);
      const sym = ton * 1000 > other ? '>' : ton * 1000 < other ? '<' : '=';
      const parts = [{ t: `${ton}吨 ` }, { slot: 'symbol', answer: sym }, { t: ` ${other}千克` }];
      return { ...base, type: 'fill', subtype: 'fillSymbol', visual: visualTruck,
        stem: '在方框里填上 >、< 或 =。', parts, answerText: `${ton}吨=${ton * 1000}千克${sym}${other}千克`,
        explanation: `先换算：${ton}吨=${ton * 1000}千克，再比较。`, hint: '先把吨换成千克。' };
    }
    if (rng() < 0.5) {
      const sacks = ri(rng, 3, 8);
      return fromCore(level, { a: 500, op: '×', b: sacks, result: 500 * sacks,
        visual: { kind: 'truck', sacks: Math.min(sacks, 6), sackLabel: '500千克' },
        word: `卡车上装了${sacks}袋水泥，每袋重500千克，一共重多少千克？`,
        explain: `每袋500千克，${sacks}袋是500×${sacks}=${500 * sacks}千克。`,
        hint: '求几个500相加，用乘法。' }, 'equation', rng);
    }
    const a = ri(rng, 12, 48); const b = ri(rng, 9, 35);
    return fromCore(level, { a, op: '+', b, result: a + b, visual: visualRoad,
      word: `从家到学校有${a}千米，从学校到公园有${b}千米，从家经过学校到公园一共多少千米？`,
      explain: `两段路合起来：${a}+${b}=${a + b}千米。`, hint: '把两段路加起来。' }, 'equation', rng);
  }

  // 兜底
  return fromCore(level, arithCore(rng, 'add20'), type === 'equation' ? 'equation' : type, rng);
}

const SPECIAL_TOPICS = new Set(['teen', 'compare', 'shapes', 'money', 'remainder', 'time', 'length', 'direction', 'angle', 'data', 'mixed', 'kmton', 'calendar', 'geo3', 'fraction', 'decimal']);
const TYPE_ROTATION = ['choice', 'fillNumber', 'fillSymbol', 'choice', 'fillNumber', 'equation'];

export function makeQuestion(level, index = 0, rng = makeRng(), forcedType = null) {
  const type = forcedType || TYPE_ROTATION[index % TYPE_ROTATION.length];
  if (SPECIAL_TOPICS.has(level.topic)) return specialQuestion(level, type, rng);
  return fromCore(level, arithCore(rng, level.topic), type, rng);
}

export function makeLevelQuestions(level, rng = makeRng()) {
  return TYPE_ROTATION.map((t, i) => makeQuestion(level, i, rng, t));
}

// 同类题（错题重练）
export function makeSimilar(question, rng = makeRng()) {
  if (REAL_EXAM_KINDS.includes(question.subtype)) {
    return realExamQuestion(question.subtype, rng, question.grade || 1);
  }
  const level = levelById(question.levelId) || LEVELS[0];
  const type = question.type === 'fill' ? question.subtype : question.type;
  return makeQuestion(level, 0, rng, type);
}


// ---------- 真题型模板（学真卷结构，换数字换情境，不照抄原题） ----------
export const REAL_EXAM_KINDS = [
  'chainCalc', 'fillOpsDouble', 'placeValue', 'changeDiff', 'shapeEq',
  'cylinderPick', 'cubeCount', 'patternFill', 'queueProblem', 'moneyCompare',
  'positionPick', 'pictureEq', 'wordOne', 'wordTwo', 'wordReverse',
];
const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥'];
function rq(grade, levelId, knowledge, kind, obj) {
  return { uid: uid(), grade, levelId, knowledge: `真题型·${knowledge}`, subtype: kind, ...obj };
}
const numSlot = (answer) => ({ slot: 'number', answer: String(answer) });
const symSlot = (answer) => ({ slot: 'symbol', answer });
function choiceOpts(rng, answer, cands) {
  const opts = new Set([String(answer)]);
  for (const c of shuffle(rng, cands)) { if (opts.size < 4) opts.add(String(c)); }
  let d = 1;
  while (opts.size < 4) { opts.add(String(Number(answer) + d)); d += 1; }
  return shuffle(rng, [...opts]);
}

export function realExamQuestion(kind, rng = makeRng(), grade = 1) {
  const name = pick(rng, NAMES);
  const name2 = pick(rng, NAMES.filter((n) => n !== name));
  const maxN = grade === 1 ? 20 : grade === 2 ? 100 : 200;
  switch (kind) {
    case 'chainCalc': { // 连加连减口算
      const a = ri(rng, 4, grade === 1 ? 12 : 60);
      const op1 = pick(rng, ['+', '-']);
      const b = op1 === '+' ? ri(rng, 2, 9) : ri(rng, 2, Math.min(9, a - 2));
      const mid = op1 === '+' ? a + b : a - b;
      const op2 = pick(rng, ['+', '-']);
      const c = op2 === '+' ? ri(rng, 2, 9) : ri(rng, 2, Math.min(9, mid - 1));
      const result = op2 === '+' ? mid + c : mid - c;
      const parts = [{ t: `${a} ${op1} ${b} ${op2} ${c} = ` }, numSlot(result)];
      return rq(grade, 'g1-add20', '连加连减口算', kind, {
        type: 'fill', stem: '算一算，填出得数。', parts,
        answerText: `${a}${op1}${b}${op2}${c}=${result}`,
        explanation: `从左往右算：先算${a}${op1}${b}=${mid}，再算${mid}${op2}${c}=${result}。`,
        hint: '连加连减从左往右一步一步算。',
      });
    }
    case 'fillOpsDouble': { // 填 +/− 号双空
      const a = ri(rng, 5, grade === 1 ? 14 : 60);
      const op1 = pick(rng, ['+', '-']);
      const b = op1 === '+' ? ri(rng, 2, 8) : ri(rng, 2, Math.min(8, a - 2));
      const mid = op1 === '+' ? a + b : a - b;
      const op2 = pick(rng, ['+', '-']);
      const c = op2 === '+' ? ri(rng, 2, 8) : ri(rng, 1, Math.min(8, mid - 1));
      const result = op2 === '+' ? mid + c : mid - c;
      const parts = [{ t: `${a} ` }, symSlot(op1), { t: ` ${b} ` }, symSlot(op2), { t: ` ${c} = ${result}` }];
      return rq(grade, 'g1-add20', '填运算符号', kind, {
        type: 'fill', stem: '在方框里填上“+”或“-”，使算式成立。', parts,
        answerText: `${a}${op1}${b}${op2}${c}=${result}`,
        explanation: `先想第一步得多少，再凑到${result}：${a}${op1}${b}${op2}${c}=${result}。`,
        hint: '可以先试一试加号，再试减号。',
      });
    }
    case 'placeValue': { // 数位与相邻数
      const tens = grade === 1 ? 1 : ri(rng, 2, 8);
      const diff = ri(rng, 1, 9 - tens > 3 ? 3 : Math.max(1, 9 - tens));
      const ones = tens + diff;
      const n = tens * 10 + ones;
      const parts = [
        { t: `一个数的十位上是${tens}，个位上的数比十位上的数多${diff}，这个数是` },
        numSlot(n), { t: '，与它相邻的两个数是' }, numSlot(n - 1), { t: '和' }, numSlot(n + 1), { t: '。' },
      ];
      return rq(grade, 'g1-teen', '数位与相邻数', kind, {
        type: 'fill', stem: '填一填。', parts, visual: { kind: 'numberline', a: n - 1, b: n + 1 },
        answerText: `${n}，相邻数是${n - 1}和${n + 1}`,
        explanation: `个位是${tens}+${diff}=${ones}，这个数是${n}；相邻数是它前面的${n - 1}和后面的${n + 1}。`,
        hint: '先算个位上是几。',
      });
    }
    case 'changeDiff': { // 减数/被减数变化
      const b = ri(rng, 4, 9); const diff0 = ri(rng, 3, 9); const a = b + diff0;
      const k = ri(rng, 1, 3);
      const variant = rng() < 0.5;
      const answer = variant ? diff0 + k : diff0 - k;
      if (!variant && answer <= 0) return realExamQuestion(kind, rng, grade);
      const parts = variant
        ? [{ t: `在减法算式${a}-${b}=${diff0}中，减数减小${k}，差会变成` }, numSlot(answer), { t: '。' }]
        : [{ t: `在减法算式${a}-${b}=${diff0}中，被减数减小${k}，差会变成` }, numSlot(answer), { t: '。' }];
      return rq(grade, 'g1-sub20', '差的变化', kind, {
        type: 'fill', stem: '填一填。', parts,
        answerText: String(answer),
        explanation: variant
          ? `减数变小，减去的少了，差就变大${k}：${diff0}+${k}=${answer}。`
          : `被减数变小，差也跟着变小${k}：${diff0}-${k}=${answer}。`,
        hint: variant ? '减得少，剩下的就多。' : '原来的数变小，剩下的也变小。',
      });
    }
    case 'shapeEq': { // 图形等式推理 △□○
      const tri = ri(rng, 2, 5); const sq = ri(rng, 2, 6); const cir = ri(rng, 3, 8);
      const parts = [
        { t: `已知△+△+△=${tri * 3}，△+□+□=${tri + sq * 2}，□+□+○+○=${sq * 2 + cir * 2}，那么△=` },
        numSlot(tri), { t: '，□=' }, numSlot(sq), { t: '，○=' }, numSlot(cir), { t: '。' },
      ];
      return rq(grade, 'g1-add20', '图形等式推理', kind, {
        type: 'fill', stem: '想一想，填一填。', parts,
        answerText: `△=${tri}，□=${sq}，○=${cir}`,
        explanation: `3个△是${tri * 3}，△=${tri}；再求□=${sq}；最后求○=${cir}。一个一个往下推。`,
        hint: '先求出△是几。',
      });
    }
    case 'cylinderPick': { // 圆柱/立体图形辨认
      const shapes = shuffle(rng, ['cylinder', 'cuboid', 'cube', 'sphere']);
      const idx = shapes.indexOf('cylinder');
      return rq(grade, 'g1-shapes', '立体图形辨认', kind, {
        type: 'choice', visual: { kind: 'solids-row', shapes },
        stem: '下面图形中，是圆柱的是几号？',
        options: shapes.map((_, i) => CIRCLED[i]), answer: CIRCLED[idx],
        answerText: `${CIRCLED[idx]}是圆柱`,
        explanation: '圆柱上下两个面是圆圆的，侧面是弯弯的。',
        hint: '找上下都是圆形的图形。',
      });
    }
    case 'cubeCount': { // 数小正方体
      const stacks = [];
      let total = 0;
      for (let x = 0; x < 3; x++) for (let y = 0; y < 2; y++) {
        const h = ri(rng, 0, 2);
        if (h) { stacks.push({ x, y, h }); total += h; }
      }
      if (total < 3 || total > 7) return realExamQuestion(kind, rng, grade);
      return rq(grade, 'g1-shapes', '数小正方体', kind, {
        type: 'choice', visual: { kind: 'cubes', stacks },
        stem: '这个图形一共用了几个小正方体？',
        options: choiceOpts(rng, total, [total - 1, total + 1, total + 2, Math.max(1, total - 2)]),
        answer: String(total), answerText: `${total}个`,
        explanation: `一层一层数，藏在下面的也要数，一共${total}个。`,
        hint: '别漏掉被挡住的小正方体。',
      });
    }
    case 'patternFill': { // 找规律
      const start = ri(rng, 12, grade === 1 ? 19 : 60);
      const step = pick(rng, [2, 3]);
      const seq = [start, start - step, start - step * 2, start - step * 3, start - step * 4];
      if (seq[4] <= 0) return realExamQuestion(kind, rng, grade);
      const parts = [{ t: `${seq[0]}，${seq[1]}，` }, numSlot(seq[2]), { t: `，${seq[3]}，${seq[4]}，按规律填数。` }];
      return rq(grade, 'g1-teen', '找规律填数', kind, {
        type: 'fill', stem: '找规律，填一填。', parts,
        answerText: String(seq[2]),
        explanation: `每次减少${step}：${seq[1]}-${step}=${seq[2]}。`,
        hint: '看看相邻两个数差几。',
      });
    }
    case 'queueProblem': { // 排队问题
      const total = ri(rng, 7, 12); const front = ri(rng, 2, total - 2);
      const back = total - front - 1;
      return rq(grade, 'g1-add20', '排队问题', kind, {
        type: 'choice', visual: { kind: 'queue', front: front + 1, back: back + 1 },
        stem: `${total}个小朋友排成一排，排在${name}前面的有${front}人，排在${name}后面的有几人？`,
        options: choiceOpts(rng, back, [back + 1, back - 1, front, total - front]),
        answer: String(back), answerText: `${back}人`,
        explanation: `总人数减去前面的人，再减去${name}自己：${total}-${front}-1=${back}。`,
        hint: '别忘了减去他自己。',
      });
    }
    case 'moneyCompare': { // 剩钱比谁花得多
      const left1 = ri(rng, 2, 8); let left2 = ri(rng, 2, 8);
      if (left2 === left1) left2 += 1;
      const more = left1 < left2 ? name : name2;
      return rq(grade, 'g1-money', '比谁花的钱多', kind, {
        type: 'choice',
        stem: `${name}和${name2}有同样多的钱，买完东西后，${name}剩${left1}元，${name2}剩${left2}元，谁花掉的钱多？`,
        options: shuffle(rng, [name, name2, '同样多']), answer: more,
        answerText: `${more}花掉的钱多`,
        explanation: `原来同样多，剩得越少，花掉的越多。${more}剩得少，所以花得多。`,
        hint: '剩得少说明花得多。',
      });
    }
    case 'positionPick': { // 位置上下左右
      const fruits = ['🍎', '🍐', '🍇', '🍒', '🍓', '🍊', '🍋', '🍑', '🥝'];
      const cells = shuffle(rng, fruits);
      const center = 4;
      const dir = pick(rng, [
        { word: '左边', idx: 3 }, { word: '右边', idx: 5 },
        { word: '上面', idx: 1 }, { word: '下面', idx: 7 },
      ]);
      const answer = cells[dir.idx];
      const others = shuffle(rng, cells.filter((c) => c !== answer && c !== cells[center])).slice(0, 3);
      return rq(grade, 'g1-shapes', '位置上下左右', kind, {
        type: 'choice', visual: { kind: 'shelf', cells },
        stem: `货架上，${cells[center]}的${dir.word}是什么水果？`,
        options: shuffle(rng, [answer, ...others]), answer,
        answerText: answer,
        explanation: `先找到${cells[center]}，再看它的${dir.word}，是${answer}。`,
        hint: '先找到中间的水果，再分清上下左右。',
      });
    }
    case 'pictureEq': { // 看图列式 □○□=□
      const [item, unit] = pick(rng, ITEMS);
      const left = ri(rng, 5, 12); const right = ri(rng, 3, 9);
      const add = rng() < 0.5;
      if (add) {
        return rq(grade, 'g1-add20', '看图列式', kind, {
          type: 'equation', visual: { kind: 'groups', left, right, crossed: 0 },
          stem: `左边有${left}${unit}${item}，右边有${right}${unit}，一共有多少${unit}？列算式算一算。`,
          rows: [[numSlot(left), symSlot('+'), numSlot(right), { t: '=' }, numSlot(left + right)]],
          answerText: `${left}+${right}=${left + right}`,
          explanation: `把两边合起来：${left}+${right}=${left + right}。`,
          hint: '一共是多少，用加法。',
        });
      }
      const gone = ri(rng, 2, left - 2);
      return rq(grade, 'g1-sub20', '看图列式', kind, {
        type: 'equation', visual: { kind: 'groups', left, right: 0, crossed: gone },
        stem: `一共有${left}${unit}${item}，拿走了${gone}${unit}，还剩多少${unit}？列算式算一算。`,
        rows: [[numSlot(left), symSlot('-'), numSlot(gone), { t: '=' }, numSlot(left - gone)]],
        answerText: `${left}-${gone}=${left - gone}`,
        explanation: `从总数里去掉拿走的：${left}-${gone}=${left - gone}。`,
        hint: '还剩多少，用减法。',
      });
    }
    case 'wordOne': { // 解决问题一步
      const [item, unit] = pick(rng, ITEMS);
      const a = ri(rng, 8, grade === 1 ? 19 : 80); const b = ri(rng, 3, Math.min(9, a - 2));
      return rq(grade, 'g1-sub20', '解决问题一步', kind, {
        type: 'equation',
        stem: `${name}有${a}${unit}${item}，送给${name2}${b}${unit}，${name}还剩多少${unit}？`,
        rows: [[numSlot(a), symSlot('-'), numSlot(b), { t: '=' }, numSlot(a - b)]],
        answerText: `${a}-${b}=${a - b}`,
        explanation: `送出去的要减掉：${a}-${b}=${a - b}。`,
        hint: '还剩多少，用减法。',
      });
    }
    case 'wordTwo': { // 解决问题两步
      const a = ri(rng, 6, 12); const b = ri(rng, 2, 5); const c = ri(rng, 2, 6);
      const result = a - b + c;
      return rq(grade, 'g1-add20', '解决问题两步', kind, {
        type: 'equation',
        stem: `原来有${a}人在打扫卫生，走了${b}人，又来了${c}人，现在一共有多少人？`,
        rows: [[numSlot(a), symSlot('-'), numSlot(b), symSlot('+'), numSlot(c), { t: '=' }, numSlot(result)]],
        answerText: `${a}-${b}+${c}=${result}`,
        explanation: `先减去走的，再加上来的：${a}-${b}+${c}=${result}。`,
        hint: '走了用减法，来了用加法。',
      });
    }
    case 'wordReverse': { // 逆向一半一半压轴
      const rest = ri(rng, 2, 5); const total = rest * 4;
      const [item, unit] = pick(rng, [['包子', '个'], ['饺子', '个'], ['汤圆', '个'], ['饼干', '块']]);
      return rq(grade, 'g1-add20', '逆向思考压轴', kind, {
        type: 'equation',
        stem: `奶奶买了一些${item}，${name}第一天吃了一半，第二天又吃了剩下的一半，这时还剩${rest}${unit}。奶奶一共买了多少${unit}${item}？`,
        rows: [[numSlot(rest), symSlot('+'), numSlot(rest), symSlot('+'), numSlot(rest * 2), { t: '=' }, numSlot(total)]],
        answerText: `${rest}+${rest}+${rest * 2}=${total}`,
        explanation: `倒着想：还剩${rest}${unit}是第二天吃之前的一半，第二天吃之前有${rest * 2}${unit}；这又是原来的一半，原来有${total}${unit}。`,
        hint: '从最后剩下的倒着往回想。',
      });
    }
    default:
      return realExamQuestion('chainCalc', rng, grade);
  }
}

// ---------- 模拟试卷（真题型仿真） ----------
// 真卷七大题结构（一年级上册期末卷版式）：口算/填符号/填空/选一选/作答/看图列式/解决问题
export const EXAM_SECTIONS = {
  1: [
    { name: '一、口算', score: 24, kinds: ['chainCalc', 'oral'] },
    { name: '二、填符号', score: 12, kinds: ['fillOpsDouble', 'fillSymbol'] },
    { name: '三、填空', score: 14, kinds: ['placeValue', 'changeDiff', 'patternFill', 'shapeEq'] },
    { name: '四、选一选', score: 10, kinds: ['queueProblem', 'moneyCompare', 'cylinderPick', 'cubeCount'] },
    { name: '五、按要求作答', score: 4, kinds: ['positionPick', 'cylinderPick'] },
    { name: '六、看图列式', score: 8, kinds: ['pictureEq'] },
    { name: '七、解决问题', score: 28, kinds: ['wordOne', 'wordTwo', 'wordReverse'] },
  ],
  2: [
    { name: '一、口算', score: 24, kinds: ['chainCalc', 'oral'] },
    { name: '二、填符号', score: 12, kinds: ['fillOpsDouble', 'fillSymbol'] },
    { name: '三、填空', score: 14, kinds: ['placeValue', 'changeDiff', 'patternFill', 'shapeEq'] },
    { name: '四、选一选', score: 10, kinds: ['queueProblem', 'moneyCompare', 'cubeCount'] },
    { name: '五、按要求作答', score: 4, kinds: ['positionPick', 'cubeCount'] },
    { name: '六、看图列式', score: 8, kinds: ['pictureEq', 'equation'] },
    { name: '七、解决问题', score: 28, kinds: ['wordOne', 'wordTwo', 'wordReverse'] },
  ],
  3: [
    { name: '一、口算', score: 24, kinds: ['chainCalc', 'oral'] },
    { name: '二、填符号', score: 12, kinds: ['fillOpsDouble', 'fillSymbol'] },
    { name: '三、填空', score: 14, kinds: ['placeValue', 'changeDiff', 'patternFill', 'shapeEq'] },
    { name: '四、选一选', score: 10, kinds: ['queueProblem', 'moneyCompare', 'judge'] },
    { name: '五、按要求作答', score: 4, kinds: ['positionPick', 'cubeCount'] },
    { name: '六、看图列式', score: 8, kinds: ['pictureEq', 'equation'] },
    { name: '七、解决问题', score: 28, kinds: ['wordOne', 'wordTwo', 'wordReverse'] },
  ],
};
const EXAM_DIST = {
  quiz: { 1: [2, 1, 2, 1, 1, 1, 2], 2: [2, 1, 2, 1, 1, 1, 2], 3: [2, 1, 2, 1, 1, 1, 2] },
  formal: { 1: [4, 2, 3, 3, 2, 2, 4], 2: [4, 2, 3, 3, 2, 2, 4], 3: [4, 2, 3, 3, 2, 2, 4] },
};

function judgeQuestion(level, rng) {
  const q = makeQuestion(level, 0, rng, 'choice');
  const correct = rng() < 0.5;
  const shown = correct ? q.answer : q.options.find((o) => o !== q.answer);
  return {
    uid: uid(), grade: level.grade, levelId: level.id, knowledge: level.knowledge,
    type: 'choice', visual: q.visual,
    stem: `判断对错：${q.stem.replace('?', shown)}`,
    options: ['对', '错'], answer: correct ? '对' : '错',
    answerText: correct ? '对' : `错，正确答案是${q.answer}`,
    explanation: q.explanation, hint: q.hint,
  };
}

function bonusQuestion(grade, rng) {
  const name = pick(rng, NAMES);
  if (grade === 1) {
    const front = ri(rng, 4, 8); const back = ri(rng, 3, 7);
    const total = front + back - 1;
    return {
      uid: uid(), grade, levelId: 'g1-add20', knowledge: '解决问题', type: 'equation',
      visual: { kind: 'queue', front, back },
      stem: `小朋友排队，${name}从前往后数排第${front}，从后往前数排第${back}，一共有多少个小朋友？`,
      rows: [[
        { slot: 'number', answer: String(front) }, { slot: 'symbol', answer: '+' },
        { slot: 'number', answer: String(back) }, { slot: 'symbol', answer: '-' },
        { slot: 'number', answer: '1' }, { t: '=' },
        { slot: 'number', answer: String(total) },
      ]],
      answerText: `${front}+${back}-1=${total}`,
      explanation: `${name}被数了两次，要减去1：${front}+${back}-1=${total}。`,
      hint: '他自己被数了两次哦。',
    };
  }
  const level = pick(rng, levelsOfGrade(grade));
  const q = makeQuestion(level, 5, rng, 'equation');
  q.knowledge = `${level.knowledge}（附加）`;
  return q;
}

// scope: 'all' 或 levelId；mode: 'quiz'(10题) | 'formal'(20题)
// 按真卷七大题结构组卷，题型模板随机换数字换情境，标注真题型仿真卷。
export function makeExam({ grade = 1, scope = 'all', mode = 'quiz', rng = makeRng() } = {}) {
  const sections = EXAM_SECTIONS[grade];
  const dist = EXAM_DIST[mode][grade];
  const pool = scope === 'all' ? levelsOfGrade(grade) : [levelById(scope)].filter(Boolean);
  const questions = [];
  sections.forEach((sec, si) => {
    for (let i = 0; i < dist[si]; i++) {
      const level = pool[(questions.length + si) % pool.length];
      const kind = sec.kinds[i % sec.kinds.length];
      let q;
      if (REAL_EXAM_KINDS.includes(kind)) q = realExamQuestion(kind, rng, grade);
      else if (kind === 'judge') q = judgeQuestion(level, rng);
      else if (kind === 'oral') {
        q = makeQuestion(level, 1, rng, 'fillNumber');
        q.knowledge = '真题型·口算';
      } else {
        q = makeQuestion(level, i, rng, kind);
        q.knowledge = `真题型·${sec.name.replace(/^[一二三四五六七]、/, '')}`;
      }
      if (scope !== 'all') q.levelId = level.id;
      q.section = sec.name;
      q.score = Math.round((sec.score / dist[si]) * 10) / 10;
      questions.push(q);
    }
  });
  const sum = questions.reduce((s2, q) => s2 + q.score, 0);
  questions[questions.length - 1].score = Math.round((questions[questions.length - 1].score + (100 - sum)) * 10) / 10;
  const bonus = grade === 1 ? realExamQuestion('wordReverse', rng, grade) : bonusQuestion(grade, rng);
  bonus.section = '附加题';
  bonus.score = 10;
  return {
    id: `exam-${Date.now().toString(36)}`,
    grade, scope, mode,
    title: `${['', '一', '二', '三'][grade]}年级数学真题型仿真卷${mode === 'quiz' ? '（小测）' : ''}`,
    durationSec: mode === 'quiz' ? 10 * 60 : 25 * 60,
    sections: sections.map((sec) => ({ name: sec.name, score: sec.score })),
    questions, bonus,
  };
}
