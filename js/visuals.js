// 动画教具配图（SVG）。注意破十法画法：分叉标注分解，十格框划掉减去的点，
// 不能在 10 和个位数之间放加号误导孩子。
import { esc } from './pinyin.js';

const dot = (cx, cy, r, fill, extra = '') =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;

// 十格框：filled 个实心点，crossed 个打叉变灰，highlight 个绿色高亮
function tenFrame({ filled = 10, crossed = 0, highlight = 0, x = 10, y = 10, cell = 26 }) {
  let s = '';
  for (let i = 0; i < 10; i++) {
    const cx = x + (i % 5) * cell + cell / 2;
    const cy = y + Math.floor(i / 5) * cell + cell / 2;
    s += `<rect x="${x + (i % 5) * cell}" y="${y + Math.floor(i / 5) * cell}" width="${cell}" height="${cell}" rx="5" fill="#fff8e1" stroke="#ffb300" stroke-width="1.5"/>`;
    if (i < crossed) {
      s += dot(cx, cy, cell * 0.32, '#cfd8dc');
      s += `<path d="M${cx - 7} ${cy - 7} L${cx + 7} ${cy + 7} M${cx + 7} ${cy - 7} L${cx - 7} ${cy + 7}" stroke="#e53935" stroke-width="2.5" stroke-linecap="round"/>`;
    } else if (highlight && i >= 10 - highlight) {
      s += dot(cx, cy, cell * 0.36, '#43a047', 'class="pulse-dot"');
    } else if (i < filled) {
      s += dot(cx, cy, cell * 0.32, '#fb8c00');
    }
  }
  return s;
}

function break10(v) {
  const { a, b } = v;
  const ones = a - 10;
  const left = 10 - b;
  let side = '';
  for (let i = 0; i < ones; i++) {
    side += dot(215 + (i % 5) * 26, 62 + Math.floor(i / 5) * 26, 9, '#42a5f5');
  }
  return `<svg viewBox="0 0 330 150" class="visual" role="img" aria-label="破十法示意图">
    <text x="80" y="18" text-anchor="middle" class="svg-label">${a} 分成</text>
    <path d="M80 24 L45 40 M80 24 L235 40" stroke="#8d6e63" stroke-width="2" fill="none"/>
    <text x="45" y="38" text-anchor="middle" class="svg-num">10</text>
    <text x="235" y="38" text-anchor="middle" class="svg-num">${ones}</text>
    ${tenFrame({ filled: 10, crossed: b, highlight: left, x: 15, y: 48 })}
    ${side}
    <text x="165" y="140" text-anchor="middle" class="svg-step">① 10-${b}=${left}　→　② ${left}+${ones}=?</text>
  </svg>`;
}

function tenframeAdd(v) {
  const { a, b } = v;
  const need = 10 - a;
  let side = '';
  for (let i = 0; i < b; i++) {
    side += dot(215 + (i % 5) * 26, 42 + Math.floor(i / 5) * 26, 9, i < need ? '#43a047' : '#42a5f5');
  }
  return `<svg viewBox="0 0 330 140" class="visual" role="img" aria-label="凑十法示意图">
    ${tenFrame({ filled: a, x: 15, y: 30 })}
    <text x="175" y="62" class="svg-plus">+</text>
    ${side}
    <text x="165" y="130" text-anchor="middle" class="svg-step">${a}和${need}凑成10，先算${a}+${need}=10</text>
  </svg>`;
}

function apple(cx, cy, gone, plusSide) {
  const fill = gone ? '#cfd8dc' : plusSide ? '#66bb6a' : '#ef5350';
  const cls = gone ? 'apple-gone' : plusSide ? 'apple-green' : 'apple-red';
  return `<g class="${cls}" opacity="${gone ? 0.55 : 1}">
    <path d="M${cx} ${cy - 9} q2 -7 9 -8 q-1 7 -9 8" fill="#43a047"/>
    <path d="M${cx} ${cy - 8} q1 -5 4 -7" fill="none" stroke="#6d4c41" stroke-width="2"/>
    <circle cx="${cx - 5}" cy="${cy}" r="9" fill="${fill}"/>
    <circle cx="${cx + 5}" cy="${cy}" r="9" fill="${fill}"/>
    <circle cx="${cx}" cy="${cy + 4}" r="9" fill="${fill}"/>
    ${gone ? `<path d="M${cx - 10} ${cy - 10} L${cx + 10} ${cy + 12}" stroke="#e53935" stroke-width="2.5" stroke-linecap="round"/>` : ''}
  </g>`;
}
function dots(v) {
  const add = v.mode === 'add';
  if (add) {
    // 加法：红、绿两组分开画，中间放加号，数量与 a、b 一一对应
    const perRow = 5; const step = 34;
    const groupW = (n) => Math.min(n, perRow) * step;
    const rows = Math.max(Math.ceil(v.a / perRow), Math.ceil(v.b / perRow), 1);
    const totalW = groupW(v.a) + 44 + groupW(v.b);
    const startX = (330 - totalW) / 2 + step / 2;
    let s = '';
    for (let i = 0; i < v.a; i++) {
      s += apple(startX + (i % perRow) * step, 42 + Math.floor(i / perRow) * 40, false, false);
    }
    const plusX = startX + groupW(v.a) + 6;
    s += `<text x="${plusX}" y="${42 + (rows - 1) * 20 + 10}" text-anchor="middle" class="svg-plus">+</text>`;
    const bx = plusX + 38;
    for (let i = 0; i < v.b; i++) {
      s += apple(bx + (i % perRow) * step, 42 + Math.floor(i / perRow) * 40, false, true);
    }
    const h = 66 + rows * 40;
    s += `<text x="165" y="${h - 8}" text-anchor="middle" class="svg-label">红苹果 ${v.a} 个，绿苹果 ${v.b} 个，合起来数一数</text>`;
    return `<svg viewBox="0 0 330 ${h}" class="visual" role="img" aria-label="苹果数量示意图">${s}</svg>`;
  }
  const total = Math.min(v.a, 30);
  let s = '';
  for (let i = 0; i < total; i++) {
    const x = 28 + (i % 10) * 30; const y = 38 + Math.floor(i / 10) * 34;
    const gone = v.b && i >= total - Math.min(v.b, total);
    s += apple(x, y, gone, false);
  }
  return `<svg viewBox="0 0 330 130" class="visual" role="img" aria-label="苹果数量示意图">${s}</svg>`;
}

function sticks(v) {
  const bundles = Math.floor(v.a / 10); const ones = v.a % 10;
  let s = '';
  for (let i = 0; i < Math.min(bundles, 9); i++) {
    const x = 18 + i * 27;
    for (let j = 0; j < 10; j++) {
      s += `<rect x="${x + (j % 5) * 4.4}" y="${24 + Math.floor(j / 5) * 4}" width="3.2" height="58" rx="1.6" fill="#ffb74d" stroke="#e65100" stroke-width="0.6"/>`;
    }
    s += `<rect x="${x - 2}" y="48" width="26" height="8" rx="3" fill="#8d6e63"/>`;
  }
  for (let i = 0; i < ones; i++) {
    s += `<rect x="${258 + i * 7.5}" y="24" width="4.5" height="62" rx="2" fill="#ffb74d" stroke="#e65100"/>`;
  }
  if (bundles) s += `<text x="${18 + Math.min(bundles, 9) * 13.5}" y="108" text-anchor="middle" class="svg-label">一捆是10根</text>`;
  if (ones) s += `<text x="${258 + ones * 3.75}" y="108" text-anchor="middle" class="svg-label">单根小棒</text>`;
  return `<svg viewBox="0 0 330 120" class="visual" role="img" aria-label="小棒示意图">${s}</svg>`;
}

function arrayDots(v) {
  if (v.schematic) {
    let s = '';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) s += dot(55 + c * 28, 32 + r * 26, 7, ['#ef5350', '#42a5f5', '#66bb6a'][r]);
      s += `<text x="205" y="${38 + r * 26}" class="svg-num">…</text>`;
    }
    s += `<text x="165" y="122" text-anchor="middle" class="svg-label">${esc(v.label || '点阵示意图（没有全部画出）')}</text>`;
    return `<svg viewBox="0 0 330 132" class="visual" role="img" aria-label="点阵示意图">${s}</svg>`;
  }
  const rows = Math.min(v.rows, 9); const cols = Math.min(v.cols, 12);
  let s = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      s += dot(35 + c * 24, 28 + r * 22, 7, ['#ef5350', '#42a5f5', '#66bb6a', '#ffa726'][r % 4]);
    }
  }
  const h = 48 + rows * 22;
  if (v.label) s += `<text x="165" y="${h - 6}" text-anchor="middle" class="svg-label">${esc(v.label)}</text>`;
  return `<svg viewBox="0 0 330 ${h}" class="visual" role="img" aria-label="点阵图">${s}</svg>`;
}

function share(v) {
  const groups = Math.min(v.groups, 9);
  const per = v.perGroup ?? Math.floor(v.total / v.groups);
  const rem = v.remainder ?? 0;
  let s = '';
  const bw = 310 / groups;
  for (let g = 0; g < groups; g++) {
    const x = 10 + g * bw;
    s += `<rect x="${x + 3}" y="24" width="${bw - 6}" height="68" rx="10" fill="#e3f2fd" stroke="#42a5f5" stroke-width="1.5"/>`;
    if (v.schematic) {
      for (let i = 0; i < 3; i++) s += dot(x + bw / 2 + (i - 1) * 12, 52, 5.5, '#fb8c00');
      s += `<text x="${x + bw / 2}" y="80" text-anchor="middle" class="svg-num">…</text>`;
    } else {
      for (let i = 0; i < Math.min(per, 9); i++) {
        s += dot(x + bw / 2 + ((i % 3) - 1) * 12, 42 + Math.floor(i / 3) * 19, 5.5, '#fb8c00');
      }
    }
    s += `<text x="${x + bw / 2}" y="110" text-anchor="middle" class="svg-label">第${g + 1}份</text>`;
  }
  if (rem > 0) {
    for (let i = 0; i < rem; i++) s += dot(130 + i * 24, 132, 7, '#ab47bc');
    s += `<text x="${130 + rem * 24 + 4}" y="137" class="svg-label">剩下的</text>`;
    return `<svg viewBox="0 0 330 150" class="visual" role="img" aria-label="平均分示意图">${s}</svg>`;
  }
  if (v.schematic) s += `<text x="165" y="132" text-anchor="middle" class="svg-label">${esc(v.label || '平均分示意图（没有全部画出）')}</text>`;
  return `<svg viewBox="0 0 330 ${v.schematic ? 142 : 120}" class="visual" role="img" aria-label="平均分示意图">${s}</svg>`;
}

function shapeSvg(key, x = 0, y = 0, scale = 1) {
  const t = `transform="translate(${x} ${y}) scale(${scale})"`;
  if (key === 'cuboid') {
    // 长方体：砖块比例，三面深浅分明，隐藏棱虚线
    return `<g ${t}>
      <polygon points="20,70 110,70 110,25 20,25" fill="#90caf9" stroke="#1565c0" stroke-width="2"/>
      <polygon points="110,70 145,45 145,5 110,25" fill="#42a5f5" stroke="#1565c0" stroke-width="2"/>
      <polygon points="20,25 110,25 145,5 55,5" fill="#bbdefb" stroke="#1565c0" stroke-width="2"/>
      <path d="M55 5 L55 50 L145 50" fill="none" stroke="#1565c0" stroke-width="1.6" stroke-dasharray="5 4"/>
      ${[[20,70],[110,70],[110,25],[20,25],[145,45],[145,5],[55,5]].map(([cx,cy]) => dot(cx, cy, 3, '#0d47a1')).join('')}
    </g>`;
  }
  if (key === 'cube') {
    return `<g ${t}>
      <polygon points="35,80 95,80 95,20 35,20" fill="#a5d6a7" stroke="#2e7d32" stroke-width="2"/>
      <polygon points="95,80 125,55 125,0 95,20" fill="#66bb6a" stroke="#2e7d32" stroke-width="2"/>
      <polygon points="35,20 95,20 125,0 65,0" fill="#c8e6c9" stroke="#2e7d32" stroke-width="2"/>
      <path d="M65 0 L65 55 L125 55" fill="none" stroke="#2e7d32" stroke-width="1.6" stroke-dasharray="5 4"/>
    </g>`;
  }
  if (key === 'cylinder') {
    return `<g ${t}>
      <path d="M30 20 L30 75 A35 13 0 0 0 100 75 L100 20 Z" fill="#ffcc80" stroke="none"/>
      <path d="M30 20 L30 75 M100 20 L100 75" stroke="#e65100" stroke-width="2"/>
      <path d="M30 75 A35 13 0 0 0 100 75" fill="none" stroke="#e65100" stroke-width="2"/>
      <path d="M30 75 A35 13 0 0 1 100 75" fill="none" stroke="#e65100" stroke-width="1.4" stroke-dasharray="5 4"/>
      <ellipse cx="65" cy="20" rx="35" ry="13" fill="#ffe0b2" stroke="#e65100" stroke-width="2"/>
    </g>`;
  }
  if (key === 'rectangle') return `<g ${t}><rect x="12" y="22" width="106" height="58" rx="3" fill="#90caf9" stroke="#1565c0" stroke-width="2.5"/></g>`;
  if (key === 'square') return `<g ${t}><rect x="28" y="8" width="74" height="74" rx="3" fill="#a5d6a7" stroke="#2e7d32" stroke-width="2.5"/></g>`;
  if (key === 'circle') return `<g ${t}><circle cx="65" cy="45" r="40" fill="#ffcc80" stroke="#e65100" stroke-width="2.5"/></g>`;
  if (key === 'triangle') return `<g ${t}><polygon points="65,6 118,84 12,84" fill="#ce93d8" stroke="#6a1b9a" stroke-width="2.5" stroke-linejoin="round"/></g>`;
  return `<g ${t}><circle cx="65" cy="42" r="40" fill="#ce93d8" stroke="#6a1b9a" stroke-width="2"/>
    <ellipse cx="50" cy="28" rx="14" ry="9" fill="#f3e5f5" opacity="0.8"/></g>`;
}

function shape(v) {
  return `<svg viewBox="0 0 330 110" class="visual">${shapeSvg(v.shape, 85, 12, 1.05)}</svg>`;
}
function shapePair(v) {
  const [s1, s2] = v.shapes;
  let counts = '';
  if (v.counts) {
    counts = `<text x="82" y="105" text-anchor="middle" class="svg-num">${v.counts[0]}个</text>
      <text x="248" y="105" text-anchor="middle" class="svg-num">${v.counts[1]}个</text>`;
  }
  return `<svg viewBox="0 0 330 115" class="visual">${shapeSvg(s1, 8, 10, 0.95)}${shapeSvg(s2, 175, 10, 0.95)}${counts}</svg>`;
}

function money(v) {
  let s = '';
  const yuan = Math.max(0, v.yuan || 0); const jiao = Math.max(0, v.jiao || 0);
  const perRow = 5;
  for (let i = 0; i < Math.min(yuan, 15); i++) {
    const x = 18 + (i % perRow) * 58; const y = 14 + Math.floor(i / perRow) * 48;
    s += `<rect x="${x}" y="${y}" width="50" height="40" rx="6" fill="#c8e6c9" stroke="#2e7d32" stroke-width="1.6"/>
      <circle cx="${x + 25}" cy="${y + 20}" r="13" fill="#e8f5e9" stroke="#66bb6a"/>
      <text x="${x + 25}" y="${y + 25}" text-anchor="middle" class="svg-money">1元</text>`;
  }
  const coinY = yuan > 10 ? 158 : yuan > 5 ? 118 : yuan > 0 ? 82 : 48;
  for (let i = 0; i < Math.min(jiao, 9); i++) {
    const cx = 32 + i * 34;
    s += `<circle cx="${cx}" cy="${coinY}" r="14" fill="#ffe082" stroke="#f9a825" stroke-width="1.6"/>
      <text x="${cx}" y="${coinY + 4}" text-anchor="middle" class="svg-coin">1角</text>`;
  }
  const h = coinY + 24;
  return `<svg viewBox="0 0 330 ${h}" class="visual" role="img" aria-label="人民币示意图">${s}</svg>`;
}

function clock(v) {
  const cx = 165; const cy = 68; const r = 56;
  let ticks = '';
  for (let i = 0; i < 12; i++) {
    const ang = (i * 30 - 90) * Math.PI / 180;
    ticks += `<text x="${cx + Math.cos(ang) * (r - 13)}" y="${cy + Math.sin(ang) * (r - 13) + 5}" text-anchor="middle" class="svg-clock-num">${i === 0 ? 12 : i}</text>`;
  }
  const hAng = (((v.h % 12) + v.m / 60) * 30 - 90) * Math.PI / 180;
  const mAng = (v.m * 6 - 90) * Math.PI / 180;
  return `<svg viewBox="0 0 330 140" class="visual">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#fffde7" stroke="#f9a825" stroke-width="4"/>
    ${ticks}
    <line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(hAng) * 30}" y2="${cy + Math.sin(hAng) * 30}" stroke="#37474f" stroke-width="6" stroke-linecap="round"/>
    <line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(mAng) * 44}" y2="${cy + Math.sin(mAng) * 44}" stroke="#e53935" stroke-width="3.5" stroke-linecap="round"/>
    ${dot(cx, cy, 5, '#37474f')}
  </svg>`;
}

function ruler(v) {
  let ticks = '';
  for (let i = 0; i <= 10; i++) {
    const x = 25 + i * 28;
    ticks += `<line x1="${x}" y1="45" x2="${x}" y2="${i % 5 === 0 ? 68 : 58}" stroke="#37474f" stroke-width="1.6"/>
      <text x="${x}" y="40" text-anchor="middle" class="svg-label">${i}</text>`;
  }
  const cm = Math.min(v.cm || 5, 10);
  return `<svg viewBox="0 0 330 120" class="visual" role="img" aria-label="尺子示意图">
    <rect x="15" y="45" width="290" height="34" rx="4" fill="#fff9c4" stroke="#f9a825"/>
    ${ticks}
    <rect x="25" y="88" width="${Math.max(cm * 28 - 14, 8)}" height="12" rx="3" fill="#42a5f5"/>
    <polygon points="${25 + cm * 28 - 14},88 ${25 + cm * 28},94 ${25 + cm * 28 - 14},100" fill="#ffe0b2" stroke="#e65100"/>
    <text x="165" y="112" text-anchor="middle" class="svg-label">铅笔从0刻度开始量</text>
  </svg>`;
}

function angle(v) {
  const rad = v.deg * Math.PI / 180;
  const x1 = 90; const y1 = 105;
  const x2 = x1 + Math.cos(-rad) * 145; const y2 = y1 + Math.sin(-rad) * 145;
  const arcR = 34;
  const ax = x1 + arcR; const ay = y1;
  const bx = x1 + Math.cos(-rad) * arcR; const by = y1 + Math.sin(-rad) * arcR;
  const rightMark = v.deg === 90
    ? `<path d="M${x1 + 20} ${y1} L${x1 + 20} ${y1 - 20} L${x1} ${y1 - 20}" fill="none" stroke="#e53935" stroke-width="2"/>`
    : `<path d="M${ax} ${ay} A${arcR} ${arcR} 0 0 0 ${bx} ${by}" fill="none" stroke="#e53935" stroke-width="2"/>`;
  return `<svg viewBox="0 0 330 125" class="visual">
    <line x1="${x1}" y1="${y1}" x2="${x1 + 150}" y2="${y1}" stroke="#1565c0" stroke-width="4" stroke-linecap="round"/>
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1565c0" stroke-width="4" stroke-linecap="round"/>
    ${rightMark}${dot(x1, y1, 5, '#e53935')}
  </svg>`;
}

function rect(v) {
  const scale = Math.min(215 / v.w, 92 / v.h);
  const wpx = v.w * scale; const hpx = v.h * scale;
  const x = (330 - wpx) / 2; const y = 16;
  let inner = '';
  if (v.mode === 'area') {
    for (let i = 1; i < v.w; i++) inner += `<line x1="${x + i * scale}" y1="${y}" x2="${x + i * scale}" y2="${y + hpx}" stroke="#a5d6a7"/>`;
    for (let i = 1; i < v.h; i++) inner += `<line x1="${x}" y1="${y + i * scale}" x2="${x + wpx}" y2="${y + i * scale}" stroke="#a5d6a7"/>`;
  }
  const stroke = v.mode === 'perimeter' ? '#e53935' : '#2e7d32';
  return `<svg viewBox="0 0 330 145" class="visual" role="img" aria-label="长方形示意图">
    <rect x="${x}" y="${y}" width="${wpx}" height="${hpx}" fill="${v.mode === 'area' ? '#e8f5e9' : '#fff3e0'}" stroke="${stroke}" stroke-width="${v.mode === 'perimeter' ? 5 : 2.5}"/>
    ${inner}
    <text x="165" y="${y + hpx + 24}" text-anchor="middle" class="svg-label">长 ${v.w}</text>
    <text x="${Math.min(x + wpx + 8, 292)}" y="${y + hpx / 2 + 5}" class="svg-label">宽 ${v.h}</text>
  </svg>`;
}

function fraction(v) {
  const cx = 165; const cy = 65; const r = 52;
  let s = '';
  for (let i = 0; i < v.d; i++) {
    const a1 = (i / v.d) * Math.PI * 2 - Math.PI / 2;
    const a2 = ((i + 1) / v.d) * Math.PI * 2 - Math.PI / 2;
    const large = (a2 - a1) > Math.PI ? 1 : 0;
    s += `<path d="M${cx} ${cy} L${cx + Math.cos(a1) * r} ${cy + Math.sin(a1) * r}
      A${r} ${r} 0 ${large} 1 ${cx + Math.cos(a2) * r} ${cy + Math.sin(a2) * r} Z"
      fill="${i < v.n ? '#ffb74d' : '#fff3e0'}" stroke="#e65100" stroke-width="1.6"/>`;
  }
  return `<svg viewBox="0 0 330 135" class="visual" role="img" aria-label="分数披萨示意图">
    <circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#d7a05a"/>${s}</svg>`;
}

function numberline(v) {
  const lo = Math.min(v.a, v.b); const hi = Math.max(v.a, v.b);
  const span = Math.max(hi - lo, 1);
  const pos = (x) => 40 + ((x - lo) / span) * 250;
  return `<svg viewBox="0 0 330 100" class="visual">
    <line x1="25" y1="55" x2="305" y2="55" stroke="#37474f" stroke-width="2.5"/>
    <polygon points="305,55 292,48 292,62" fill="#37474f"/>
    ${dot(pos(v.a), 55, 8, '#ef5350')}${dot(pos(v.b), 55, 8, '#42a5f5')}
    <text x="${Math.max(24, Math.min(306, pos(v.a)))}" y="35" text-anchor="middle" class="svg-num">${v.a}</text>
    <text x="${Math.max(24, Math.min(306, pos(v.b)))}" y="85" text-anchor="middle" class="svg-num">${v.b}</text>
  </svg>`;
}

function queue(v) {
  let s = '';
  const total = v.front + v.back - 1;
  const step = total > 1 ? Math.min(26, 280 / (total - 1)) : 26;
  const startX = 165 - step * (total - 1) / 2;
  for (let i = 0; i < total; i++) {
    const x = startX + i * step;
    const isMe = i === v.front - 1;
    if (isMe) {
      s += `<polygon points="${x - 9},28 ${x - 3},12 ${x + 1},27" fill="#fb8c00"/>
        <polygon points="${x + 9},28 ${x + 3},12 ${x - 1},27" fill="#fb8c00"/>
        <circle cx="${x}" cy="38" r="12" fill="#ffb74d" stroke="#e65100" stroke-width="1.6"/>
        <circle cx="${x - 4}" cy="36" r="1.8" fill="#37474f"/><circle cx="${x + 4}" cy="36" r="1.8" fill="#37474f"/>
        <polygon points="${x - 4},43 ${x + 4},43 ${x},49" fill="#fff3e0"/>
        <text x="${x}" y="74" text-anchor="middle" class="svg-label">我</text>`;
    } else {
      s += `<ellipse cx="${x - 5}" cy="20" rx="4" ry="12" fill="#eceff1" stroke="#90a4ae"/>
        <ellipse cx="${x + 5}" cy="20" rx="4" ry="12" fill="#eceff1" stroke="#90a4ae"/>
        <circle cx="${x}" cy="42" r="11" fill="#fafafa" stroke="#90a4ae" stroke-width="1.4"/>
        <circle cx="${x - 4}" cy="40" r="1.6" fill="#37474f"/><circle cx="${x + 4}" cy="40" r="1.6" fill="#37474f"/>`;
    }
  }
  return `<svg viewBox="0 0 330 86" class="visual" role="img" aria-label="排队示意图">${s}</svg>`;
}

function compass(v) {
  const cx = 165; const cy = 72;
  let s = `<rect x="18" y="10" width="294" height="128" rx="14" fill="#e8f5e9" stroke="#a5d6a7" stroke-width="2"/>
    <path d="M18 ${cy} H312 M${cx} 10 V138" stroke="#c8e6c9" stroke-width="2" stroke-dasharray="6 5"/>
    <polygon points="292,16 284,34 300,34" fill="#e53935"/>
    <text x="292" y="52" text-anchor="middle" class="svg-num">北</text>
    <rect x="${cx - 26}" y="${cy - 16}" width="52" height="32" rx="8" fill="#fff3e0" stroke="#fb8c00" stroke-width="2"/>
    <text x="${cx}" y="${cy + 6}" text-anchor="middle" class="svg-label">学校</text>`;
  const icons = { 书店: '📚', 公园: '🌳', 邮局: '✉️', 超市: '🛒' };
  for (const p of v.places || []) {
    s += `<circle cx="${p.x}" cy="${p.y}" r="17" fill="#ffffff" stroke="#42a5f5" stroke-width="2"/>
      <text x="${p.x}" y="${p.y + 5}" text-anchor="middle" font-size="15">${icons[p.name] || '📍'}</text>
      <text x="${p.x}" y="${p.y + (p.y < cy - 20 ? -22 : p.y > cy + 20 ? 30 : 32)}" text-anchor="middle" class="svg-label">${esc(p.name)}</text>`;
  }
  return `<svg viewBox="0 0 330 148" class="visual" role="img" aria-label="方向地图示意图">${s}</svg>`;
}

function barchart(v) {
  const items = v.items || [];
  const max = Math.max(...items.map((x) => x.count), 1);
  const baseY = 118; const cellH = Math.min(8, 92 / max);
  let s = `<line x1="28" y1="${baseY}" x2="312" y2="${baseY}" stroke="#37474f" stroke-width="2.5"/>`;
  items.forEach((it, i) => {
    const x = 48 + i * 68;
    for (let j = 0; j < it.count; j++) {
      s += `<rect class="bar-cell" x="${x}" y="${baseY - (j + 1) * cellH}" width="42" height="${Math.max(cellH - 1, 3)}" rx="2" fill="${it.color}"/>`;
    }
    s += `<text x="${x + 21}" y="${baseY + 20}" text-anchor="middle" class="svg-label">${esc(it.label)}</text>`;
  });
  s += `<text x="165" y="16" text-anchor="middle" class="svg-label">水果数量统计图（一格代表1个）</text>`;
  return `<svg viewBox="0 0 330 148" class="visual" role="img" aria-label="条形统计图">${s}</svg>`;
}

function calendar(v) {
  const year = v.year || 2027; const month = v.month || 1;
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0=周日
  const offset = (first + 6) % 7; // 周一为第一列
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cellW = 40; const cellH = 17; const x0 = 25; const y0 = 44;
  let s = `<rect x="15" y="6" width="300" height="138" rx="12" fill="#ffffff" stroke="#ef5350" stroke-width="2"/>
    <rect x="15" y="6" width="300" height="26" rx="12" fill="#ef5350"/>
    <text x="165" y="25" text-anchor="middle" class="svg-cal-title">${year}年${month}月</text>`;
  ['一', '二', '三', '四', '五', '六', '日'].forEach((d, i) => {
    s += `<text x="${x0 + i * cellW + cellW / 2}" y="${y0 - 4}" text-anchor="middle" class="svg-label">周${d}</text>`;
  });
  for (let d = 1; d <= days; d++) {
    const idx = offset + d - 1;
    const x = x0 + (idx % 7) * cellW; const y = y0 + Math.floor(idx / 7) * cellH;
    const hl = d === v.highlight;
    if (hl) s += `<circle cx="${x + cellW / 2}" cy="${y + 6}" r="9" fill="#ffc93c"/>`;
    s += `<text x="${x + cellW / 2}" y="${y + 10}" text-anchor="middle" class="svg-cal-day">${d}</text>`;
  }
  return `<svg viewBox="0 0 330 150" class="visual" role="img" aria-label="日历示意图">${s}</svg>`;
}

function road(v) {
  return `<svg viewBox="0 0 330 140" class="visual" role="img" aria-label="道路示意图">
    <rect x="0" y="86" width="330" height="44" fill="#90a4ae"/>
    <path d="M0 108 H330" stroke="#ffffff" stroke-width="5" stroke-dasharray="26 18"/>
    <rect x="34" y="30" width="86" height="34" rx="8" fill="#43a047"/>
    <text x="77" y="53" text-anchor="middle" class="svg-sign">学校</text>
    <rect x="70" y="64" width="7" height="26" fill="#6d4c41"/>
    <rect x="214" y="30" width="86" height="34" rx="8" fill="#fb8c00"/>
    <text x="257" y="53" text-anchor="middle" class="svg-sign">公园</text>
    <rect x="250" y="64" width="7" height="26" fill="#6d4c41"/>
    <path d="M128 47 H206" stroke="#37474f" stroke-width="3"/>
    <polygon points="206,47 194,41 194,53" fill="#37474f"/>
    <text x="167" y="36" text-anchor="middle" class="svg-label">${esc(v.label || '一段路')}</text>
  </svg>`;
}

function truck(v) {
  const sacks = Math.min(v.sacks || 4, 6);
  let bags = '';
  for (let i = 0; i < sacks; i++) {
    const x = 58 + (i % 3) * 52; const y = i < 3 ? 34 : 62;
    bags += `<rect x="${x}" y="${y}" width="46" height="26" rx="9" fill="#ffe0b2" stroke="#e65100" stroke-width="1.6"/>
      <text x="${x + 23}" y="${y + 17}" text-anchor="middle" class="svg-coin">${esc(v.sackLabel || '')}</text>`;
  }
  return `<svg viewBox="0 0 330 145" class="visual" role="img" aria-label="卡车载货示意图">
    ${bags}
    <path d="M42 92 H218 V44 H42 Z" fill="none" stroke="#1565c0" stroke-width="4"/>
    <path d="M218 92 V62 H252 L282 92 Z" fill="#42a5f5" stroke="#1565c0" stroke-width="3" stroke-linejoin="round"/>
    <rect x="228" y="68" width="24" height="16" rx="3" fill="#e3f2fd"/>
    <circle cx="84" cy="104" r="17" fill="#37474f"/><circle cx="84" cy="104" r="7" fill="#eceff1"/>
    <circle cx="188" cy="104" r="17" fill="#37474f"/><circle cx="188" cy="104" r="7" fill="#eceff1"/>
    <circle cx="262" cy="104" r="17" fill="#37474f"/><circle cx="262" cy="104" r="7" fill="#eceff1"/>
    <line x1="16" y1="124" x2="316" y2="124" stroke="#90a4ae" stroke-width="3" stroke-dasharray="14 10"/>
  </svg>`;
}

function solidsRow(v) {
  const shapes = v.shapes || [];
  let s = '';
  shapes.forEach((key, i) => {
    s += shapeSvg(key, i * 82 + 2, 8, 0.58);
    s += `<text x="${i * 82 + 42}" y="112" text-anchor="middle" class="svg-num">${['①', '②', '③', '④', '⑤', '⑥'][i]}</text>`;
  });
  return `<svg viewBox="0 0 330 122" class="visual" role="img" aria-label="立体图形辨认">${s}</svg>`;
}

function cubes(v) {
  const stacks = v.stacks || [];
  const sorted = [...stacks].sort((a, b) => (a.y - b.y) || (a.x - b.x));
  let s = '';
  const cube = (cx, cy) => {
    const w = 34; const h = 30; const dx = 13; const dy = -11;
    return `<polygon points="${cx},${cy} ${cx + w},${cy} ${cx + w},${cy + h} ${cx},${cy + h}" fill="#a5d6a7" stroke="#2e7d32" stroke-width="1.8"/>
      <polygon points="${cx + w},${cy} ${cx + w + dx},${cy + dy} ${cx + w + dx},${cy + h + dy} ${cx + w},${cy + h}" fill="#66bb6a" stroke="#2e7d32" stroke-width="1.8"/>
      <polygon points="${cx},${cy} ${cx + dx},${cy + dy} ${cx + w + dx},${cy + dy} ${cx + w},${cy}" fill="#c8e6c9" stroke="#2e7d32" stroke-width="1.8"/>`;
  };
  sorted.forEach((st) => {
    const baseX = 78 + st.x * 52 + st.y * 26;
    const baseY = 96 - st.y * 22;
    for (let i = 0; i < st.h; i++) s += cube(baseX, baseY - i * 30);
  });
  return `<svg viewBox="0 0 330 140" class="visual" role="img" aria-label="小正方体堆叠">${s}</svg>`;
}

function shelf(v) {
  const cells = v.cells || [];
  let s = `<rect x="90" y="8" width="150" height="126" rx="10" fill="#fff8e1" stroke="#8d6e63" stroke-width="3"/>`;
  cells.forEach((c, i) => {
    const x = 90 + (i % 3) * 50; const y = 8 + Math.floor(i / 3) * 42;
    s += `<rect x="${x}" y="${y}" width="50" height="42" fill="none" stroke="#bcaaa4" stroke-width="1.6"/>
      <text x="${x + 25}" y="${y + 31}" text-anchor="middle" font-size="26">${esc(c)}</text>`;
  });
  s += `<text x="165" y="148" text-anchor="middle" class="svg-label">水果货架</text>`;
  return `<svg viewBox="0 0 330 156" class="visual" role="img" aria-label="水果货架位置图">${s}</svg>`;
}

function groups(v) {
  const left = v.left || 0; const right = v.right || 0; const crossed = v.crossed || 0;
  let s = '';
  const drawGroup = (count, x0, cross) => {
    let g = '';
    for (let i = 0; i < count; i++) {
      const cx = x0 + (i % 5) * 27; const cy = 42 + Math.floor(i / 5) * 34;
      const isCross = i >= count - cross;
      g += `<circle cx="${cx}" cy="${cy}" r="11" fill="${isCross ? '#cfd8dc' : '#ef5350'}" stroke="#b71c1c" stroke-width="1.6"/>`;
      g += `<path d="M${cx} ${cy - 11} q3 -8 9 -8" fill="none" stroke="#43a047" stroke-width="2.4"/>`;
      if (isCross) g += `<path d="M${cx - 8} ${cy - 8} L${cx + 8} ${cy + 8} M${cx + 8} ${cy - 8} L${cx - 8} ${cy + 8}" stroke="#37474f" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    return g;
  };
  s += drawGroup(left, 42, crossed);
  if (right) {
    s += `<text x="188" y="66" text-anchor="middle" class="svg-plus">+</text>`;
    s += drawGroup(right, 218, 0);
  }
  return `<svg viewBox="0 0 330 122" class="visual" role="img" aria-label="看图列式示意图">${s}</svg>`;
}

export function renderVisual(v) {
  if (!v || !v.kind) return '';
  switch (v.kind) {
    case 'break10': return break10(v);
    case 'tenframe-add': return tenframeAdd(v);
    case 'dots': return dots(v);
    case 'sticks': return sticks(v);
    case 'array': return arrayDots(v);
    case 'share': return share(v);
    case 'shape': return shape(v);
    case 'shape-pair': return shapePair(v);
    case 'money': return money(v);
    case 'clock': return clock(v);
    case 'ruler': return ruler(v);
    case 'angle': return angle(v);
    case 'rect': return rect(v);
    case 'fraction': return fraction(v);
    case 'numberline': return numberline(v);
    case 'queue': return queue(v);
    case 'compass': return compass(v);
    case 'barchart': return barchart(v);
    case 'calendar': return calendar(v);
    case 'road': return road(v);
    case 'truck': return truck(v);
    case 'solids-row': return solidsRow(v);
    case 'cubes': return cubes(v);
    case 'shelf': return shelf(v);
    case 'groups': return groups(v);
    default: return '';
  }
}
