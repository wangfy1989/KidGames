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
    } else if (i < crossed + highlight) {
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

function dots(v) {
  const total = Math.min(v.a, 30);
  let s = '';
  for (let i = 0; i < total; i++) {
    const x = 25 + (i % 10) * 30; const y = 35 + Math.floor(i / 10) * 32;
    const gone = v.b && i >= total - Math.min(v.b, total);
    s += `<text x="${x}" y="${y}" font-size="22" text-anchor="middle" opacity="${gone ? 0.35 : 1}">🍎</text>`;
    if (gone) s += `<path d="M${x - 9} ${y - 16} L${x + 9} ${y + 2}" stroke="#e53935" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 330 130" class="visual">${s}</svg>`;
}

function sticks(v) {
  const bundles = Math.floor(v.a / 10); const ones = v.a % 10;
  let s = '';
  for (let i = 0; i < Math.min(bundles, 9); i++) {
    const x = 20 + i * 24;
    s += `<rect x="${x}" y="25" width="16" height="62" rx="3" fill="#a1887f" stroke="#6d4c41"/>`;
    for (let j = 1; j < 10; j++) s += `<line x1="${x}" y1="${25 + j * 6.2}" x2="${x + 16}" y2="${25 + j * 6.2}" stroke="#6d4c41" stroke-width="0.7"/>`;
  }
  for (let i = 0; i < ones; i++) {
    s += `<rect x="${245 + i * 9}" y="25" width="5" height="62" rx="2" fill="#ffb74d" stroke="#e65100"/>`;
  }
  s += `<text x="110" y="108" text-anchor="middle" class="svg-label">${bundles}捆（${bundles}个十）</text>`;
  s += `<text x="275" y="108" text-anchor="middle" class="svg-label">${ones}根</text>`;
  return `<svg viewBox="0 0 330 120" class="visual">${s}</svg>`;
}

function arrayDots(v) {
  const rows = Math.min(v.rows, 9); const cols = Math.min(v.cols, 12);
  let s = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      s += dot(35 + c * 24, 28 + r * 22, 7, ['#ef5350', '#42a5f5', '#66bb6a', '#ffa726'][r % 4]);
    }
  }
  const h = 45 + rows * 22;
  if (v.label) s += `<text x="165" y="${h - 4}" text-anchor="middle" class="svg-label">${esc(v.label)}</text>`;
  return `<svg viewBox="0 0 330 ${h}" class="visual">${s}</svg>`;
}

function share(v) {
  const groups = Math.min(v.groups, 9);
  const per = v.perGroup ?? Math.floor(v.total / v.groups);
  const rem = v.remainder ?? 0;
  let s = '';
  const bw = 310 / groups;
  for (let g = 0; g < groups; g++) {
    const x = 10 + g * bw;
    s += `<rect x="${x + 3}" y="30" width="${bw - 6}" height="72" rx="10" fill="#e3f2fd" stroke="#42a5f5" stroke-width="1.5"/>`;
    for (let i = 0; i < Math.min(per, 9); i++) {
      s += dot(x + bw / 2 + ((i % 3) - 1) * 13, 48 + Math.floor(i / 3) * 20, 5.5, '#fb8c00');
    }
    s += `<text x="${x + bw / 2}" y="118" text-anchor="middle" class="svg-label">第${g + 1}份</text>`;
  }
  if (rem > 0) {
    s += `<text x="165" y="140" text-anchor="middle" class="svg-step">还剩 ${rem} 个不够再分一份</text>`;
    return `<svg viewBox="0 0 330 150" class="visual">${s}</svg>`;
  }
  return `<svg viewBox="0 0 330 128" class="visual">${s}</svg>`;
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
      <path d="M30 20 L30 75 A35 13 0 0 0 100 75 L100 20" fill="#ffcc80" stroke="#e65100" stroke-width="2"/>
      <ellipse cx="65" cy="20" rx="35" ry="13" fill="#ffe0b2" stroke="#e65100" stroke-width="2"/>
      <path d="M30 75 A35 13 0 0 1 100 75" fill="none" stroke="#e65100" stroke-width="1.4" stroke-dasharray="5 4"/>
    </g>`;
  }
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
  const yuan = Math.min(v.yuan || 0, 6); const jiao = Math.min(v.jiao || 0, 9);
  for (let i = 0; i < yuan; i++) {
    const x = 15 + i * 52;
    s += `<rect x="${x}" y="25" width="46" height="58" rx="6" fill="#c8e6c9" stroke="#2e7d32" stroke-width="1.6"/>
      <text x="${x + 23}" y="62" text-anchor="middle" class="svg-money">1元</text>`;
  }
  for (let i = 0; i < jiao; i++) {
    const cx = 35 + i * 32;
    s += `<circle cx="${cx}" cy="105" r="13" fill="#ffe082" stroke="#f9a825" stroke-width="1.6"/>
      <text x="${cx}" y="109" text-anchor="middle" class="svg-coin">1角</text>`;
  }
  if (v.yuan > 6) s += `<text x="320" y="60" text-anchor="end" class="svg-label">共${v.yuan}元</text>`;
  return `<svg viewBox="0 0 330 130" class="visual">${s}</svg>`;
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
  return `<svg viewBox="0 0 330 115" class="visual">
    <rect x="15" y="45" width="290" height="34" rx="4" fill="#fff9c4" stroke="#f9a825"/>
    ${ticks}
    <rect x="25" y="88" width="${cm * 28}" height="12" rx="6" fill="#42a5f5"/>
    <text x="${25 + cm * 14}" y="98" text-anchor="middle" class="svg-coin">${cm}厘米</text>
  </svg>`;
}

function angle(v) {
  const rad = v.deg * Math.PI / 180;
  const x1 = 90; const y1 = 105;
  const x2 = x1 + Math.cos(-rad) * 95; const y2 = y1 + Math.sin(-rad) * 95;
  const arcR = 34;
  const ax = x1 + arcR; const ay = y1;
  const bx = x1 + Math.cos(-rad) * arcR; const by = y1 + Math.sin(-rad) * arcR;
  const rightMark = v.deg === 90
    ? `<path d="M${x1 + 20} ${y1} L${x1 + 20} ${y1 - 20} L${x1} ${y1 - 20}" fill="none" stroke="#e53935" stroke-width="2"/>`
    : `<path d="M${ax} ${ay} A${arcR} ${arcR} 0 0 0 ${bx} ${by}" fill="none" stroke="#e53935" stroke-width="2"/>`;
  return `<svg viewBox="0 0 330 125" class="visual">
    <line x1="${x1}" y1="${y1}" x2="${x1 + 150}" y2="${y1}" stroke="#1565c0" stroke-width="4" stroke-linecap="round"/>
    <line x1="${x1}" y1="${y1}" x2="${x2 + 45}" y2="${y2}" stroke="#1565c0" stroke-width="4" stroke-linecap="round"/>
    ${rightMark}${dot(x1, y1, 5, '#e53935')}
  </svg>`;
}

function rect(v) {
  const wpx = Math.min(v.w * 18, 220); const hpx = Math.min(v.h * 13, 95);
  const x = (330 - wpx) / 2; const y = 18;
  let inner = '';
  if (v.mode === 'area') {
    for (let i = 1; i < v.w; i++) inner += `<line x1="${x + i * wpx / v.w}" y1="${y}" x2="${x + i * wpx / v.w}" y2="${y + hpx}" stroke="#a5d6a7"/>`;
    for (let i = 1; i < v.h; i++) inner += `<line x1="${x}" y1="${y + i * hpx / v.h}" x2="${x + wpx}" y2="${y + i * hpx / v.h}" stroke="#a5d6a7"/>`;
  }
  const stroke = v.mode === 'perimeter' ? '#e53935' : '#2e7d32';
  return `<svg viewBox="0 0 330 145" class="visual">
    <rect x="${x}" y="${y}" width="${wpx}" height="${hpx}" fill="${v.mode === 'area' ? '#e8f5e9' : '#fff3e0'}" stroke="${stroke}" stroke-width="${v.mode === 'perimeter' ? 5 : 2.5}"/>
    ${inner}
    <text x="165" y="${y + hpx + 22}" text-anchor="middle" class="svg-label">长 ${v.w}</text>
    <text x="${x + wpx + 8}" y="${y + hpx / 2}" class="svg-label">宽 ${v.h}</text>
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
  return `<svg viewBox="0 0 330 135" class="visual">${s}
    <text x="165" y="132" text-anchor="middle" class="svg-label">平均分成${v.d}份，涂色${v.n}份</text></svg>`;
}

function numberline(v) {
  const lo = Math.min(v.a, v.b); const hi = Math.max(v.a, v.b);
  const span = Math.max(hi - lo, 1);
  const pos = (x) => 40 + ((x - lo) / span) * 250;
  return `<svg viewBox="0 0 330 100" class="visual">
    <line x1="25" y1="55" x2="305" y2="55" stroke="#37474f" stroke-width="2.5"/>
    <polygon points="305,55 292,48 292,62" fill="#37474f"/>
    ${dot(pos(v.a), 55, 8, '#ef5350')}${dot(pos(v.b), 55, 8, '#42a5f5')}
    <text x="${pos(v.a)}" y="35" text-anchor="middle" class="svg-num">${v.a}</text>
    <text x="${pos(v.b)}" y="85" text-anchor="middle" class="svg-num">${v.b}</text>
  </svg>`;
}

function queue(v) {
  let s = '';
  const total = v.front + v.back - 1;
  for (let i = 0; i < Math.min(total, 14); i++) {
    const x = 30 + i * 22;
    const isMe = i === v.front - 1;
    s += `<text x="${x}" y="60" font-size="24" text-anchor="middle">${isMe ? '🦊' : '🐰'}</text>`;
    if (isMe) s += `<text x="${x}" y="88" text-anchor="middle" class="svg-label">我</text>`;
  }
  return `<svg viewBox="0 0 330 100" class="visual">${s}</svg>`;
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
    default: return '';
  }
}
