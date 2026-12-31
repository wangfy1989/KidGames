// KidGames 正式版 v1 主程序：首页 / 闯关 / 错题本 / 模拟试卷 / 家长报告。
import {
  GRADES, LEVELS, levelsOfGrade, levelById, makeRng, makeLevelQuestions,
  makeSimilar, makeExam, validateAnswer, slotTypesOf, partsToString, rowsToString,
} from './questions.js';
import { annotate, esc } from './pinyin.js';
import { renderVisual } from './visuals.js';
import {
  BADGES, loadState, saveState, resetState, doCheckin, checkBadges, titleOf,
  chestStatus, openChest,
} from './store.js';

const app = document.getElementById('app');
let state = loadState();
// 旧版关卡 id 迁移（不清空进度/金币/错题/成绩）：
// g1-compare（数的认识与比大小）→ g1-teen（认识11~19）；g1-word（解决问题）→ g1-add20
(function migrateLevelIds() {
  const map = { 'g1-compare': 'g1-teen', 'g1-word': 'g1-add20' };
  for (const [oldId, newId] of Object.entries(map)) {
    const old = state.levels?.[oldId];
    if (old) {
      const cur = state.levels[newId] || { stars: 0, plays: 0 };
      state.levels[newId] = {
        stars: Math.max(cur.stars || 0, old.stars || 0),
        plays: (cur.plays || 0) + (old.plays || 0),
      };
      delete state.levels[oldId];
    }
  }
  (state.mistakes || []).forEach((m) => {
    if (m.question && map[m.question.levelId]) m.question.levelId = map[m.question.levelId];
  });
  state.stars = Object.values(state.levels || {}).reduce((sum, l) => sum + (l.stars || 0), 0);
})();
let view = 'home';
let session = null;      // 闯关/重练会话
let examSession = null;  // 试卷会话
let examResult = null;
let mistakeFilter = { grade: 'all', status: 'pending', type: 'all' };
let examSetup = { grade: 1, scope: 'all', mode: 'quiz' };
let toastTimer = null;
let openingChest = null; // 正在开箱动画的年级，防重复点击

const APP_VERSION = 'v11 · 2026-12-31';
const py = (t) => annotate(t, state.settings.pinyin);
const save = () => saveState(state);

// ---------- 音效（WebAudio 合成，无外部文件） ----------
let audioCtx = null;
function ensureAudio() {
  if (state.settings.sound === false) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function tone(freq, delay = 0, dur = 0.18, type = 'sine', vol = 0.16, glideTo = null) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
function playSound(name) {
  if (state.settings.sound === false) return;
  if (name === 'correct') {          // 清脆上行叮咚 E6→A6 + 星星闪烁
    tone(1318.5, 0, 0.22, 'sine', 0.18);
    tone(1760, 0.11, 0.3, 'sine', 0.18);
    tone(2637, 0.24, 0.16, 'triangle', 0.07);
    tone(3520, 0.34, 0.14, 'triangle', 0.05);
  } else if (name === 'wrong') {     // 温和低音，不吓孩子
    tone(262, 0, 0.22, 'sine', 0.1, 196);
  } else if (name === 'click') {
    tone(740, 0, 0.06, 'triangle', 0.05);
  } else if (name === 'coin') {
    tone(1568, 0, 0.1, 'square', 0.045);
    tone(2093, 0.08, 0.2, 'square', 0.045);
  } else if (name === 'chest') {     // 开箱：低沉吱呀 + 盖子弹开
    tone(196, 0, 0.35, 'sawtooth', 0.05, 98);
    tone(523.25, 0.32, 0.18, 'triangle', 0.12);
    tone(783.99, 0.44, 0.24, 'triangle', 0.12);
  } else if (name === 'diamond') {   // 钻石叮当声
    [2093, 2637, 3136, 4186].forEach((f, i) => tone(f, i * 0.09, 0.22, 'triangle', 0.1));
    tone(5274, 0.4, 0.3, 'sine', 0.06);
  } else if (name === 'levelup') {   // 通关小旋律
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.13, 0.26, 'triangle', 0.14));
    tone(1318.5, 0.56, 0.4, 'sine', 0.14);
  }
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.innerHTML = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

function awardBadges() {
  const fresh = checkBadges(state, LEVELS);
  if (fresh.length) {
    toast(fresh.map((b) => `${b.icon} 解锁徽章「${b.name}」`).join('<br>'));
  }
  return fresh;
}

function addCoins(n) {
  state.coins += n;
  if (n > 0) state.totalCoinsEarned += n;
}

function recordMastery(q, ok) {
  const m = state.mastery[q.knowledge] || { right: 0, total: 0 };
  m.total += 1;
  if (ok) m.right += 1;
  state.mastery[q.knowledge] = m;
}

function userAnswerText(q, user) {
  if (q.type === 'choice') return user ? String(user) : '（未作答）';
  const values = user || [];
  if (!values.some((v) => v)) return '（未作答）';
  return q.type === 'fill' ? partsToString(q.parts, values) : rowsToString(q.rows, values);
}

function addMistake(q, user) {
  const text = userAnswerText(q, user);
  const exist = state.mistakes.find((m) =>
    m.status === 'pending' && m.question.stem === q.stem && m.question.answerText === q.answerText);
  if (exist) {
    exist.count += 1;
    exist.userAnswer = text;
    exist.updatedAt = Date.now();
    return exist;
  }
  const m = {
    id: `m${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    question: q, userAnswer: text, status: 'pending', count: 1,
    createdAt: Date.now(), updatedAt: Date.now(),
  };
  state.mistakes.unshift(m);
  return m;
}

// ---------- 通用组件 ----------
// 吉祥物小白兔「算算」：长耳朵粉内耳、圆脸、腮红、门牙，SVG 手绘可爱风
function bunnySvg(cls = '') {
  return `<svg class="bunny-svg ${cls}" viewBox="0 0 120 124" aria-hidden="true" focusable="false">
    <g class="bunny-ear ear-l">
      <ellipse cx="41" cy="30" rx="11.5" ry="29" transform="rotate(-9 41 30)" fill="#ffffff" stroke="#ecd3dc" stroke-width="2.5"/>
      <ellipse cx="41" cy="33" rx="5.5" ry="19" transform="rotate(-9 41 33)" fill="#ffb7c9"/>
    </g>
    <g class="bunny-ear ear-r">
      <ellipse cx="79" cy="30" rx="11.5" ry="29" transform="rotate(9 79 30)" fill="#ffffff" stroke="#ecd3dc" stroke-width="2.5"/>
      <ellipse cx="79" cy="33" rx="5.5" ry="19" transform="rotate(9 79 33)" fill="#ffb7c9"/>
    </g>
    <ellipse cx="60" cy="82" rx="35" ry="31" fill="#ffffff" stroke="#ecd3dc" stroke-width="2.5"/>
    <ellipse cx="35" cy="92" rx="7.5" ry="4.8" fill="#ffc2d1" opacity="0.95"/>
    <ellipse cx="85" cy="92" rx="7.5" ry="4.8" fill="#ffc2d1" opacity="0.95"/>
    <circle cx="48" cy="78" r="4.2" fill="#3a2e39"/>
    <circle cx="72" cy="78" r="4.2" fill="#3a2e39"/>
    <circle cx="49.5" cy="76.5" r="1.4" fill="#ffffff"/>
    <circle cx="73.5" cy="76.5" r="1.4" fill="#ffffff"/>
    <ellipse cx="60" cy="87" rx="4.2" ry="3.1" fill="#ff8fab"/>
    <path d="M60 90 Q60 95 54 95 M60 90 Q60 95 66 95" stroke="#c97b92" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <rect x="54" y="95" width="12" height="9.5" rx="2.5" fill="#ffffff" stroke="#e5cdd6" stroke-width="1.8"/>
    <line x1="60" y1="95" x2="60" y2="104.5" stroke="#e5cdd6" stroke-width="1.8"/>
    <g class="bunny-bow">
      <path d="M88 52 L102 44 L102 60 Z" fill="#ff8fab"/>
      <path d="M88 52 L74 44 L74 60 Z" fill="#ffa4bc"/>
      <circle cx="88" cy="52" r="4.6" fill="#ff6b93"/>
    </g>
  </svg>`;
}

function header() {
  return `<header class="topbar">
    <button class="logo" data-action="go" data-view="home">${bunnySvg('logo-bunny')} KidGames</button>
    <div class="stats">
      <span title="金币">💰 ${state.coins}</span>
      <span title="钻石">💎 ${state.diamonds || 0}</span>
      <span title="星星">⭐ ${state.stars}</span>
      <span title="连对">🔥 ${state.streak}</span>
    </div>
    <div class="top-actions">
      <button class="chip-btn ${state.settings.pinyin ? 'on' : ''}" data-action="toggle-pinyin" title="拼音开关">拼</button>
      <button class="chip-btn ${state.settings.countdown ? 'on' : ''}" data-action="toggle-countdown" title="倒计时开关">⏰</button>
      <button class="chip-btn ${state.settings.sound !== false ? 'on' : ''}" data-action="toggle-sound" title="音效开关">${state.settings.sound !== false ? '🔊' : '🔇'}</button>
      <button class="chip-btn" data-action="go" data-view="parent">家长</button>
    </div>
  </header>`;
}

function slotButton(value, type, idx, active) {
  return `<button type="button" class="slot ${type} ${idx === active ? 'active' : ''} ${value ? 'filled' : ''}"
    data-action="slot" data-idx="${idx}" aria-label="${type === 'number' ? '数字框' : '符号框'}">${esc(value || '')}</button>`;
}

// 答题区：选择题按钮，或类型化方框（数字框/符号框）+ 对应键盘
function answerArea(q, values, active, selected) {
  if (q.type === 'choice') {
    return `<div class="options">${q.options.map((o) =>
      `<button type="button" class="option ${String(o).length > 6 ? 'long' : ''} ${selected === o ? 'selected' : ''}"
        data-action="choice" data-value="${esc(o)}">${py(o)}</button>`).join('')}</div>`;
  }
  let idx = 0;
  const renderParts = (parts) => parts.map((p) => {
    if (!p.slot) return `<span class="expr-text">${py(p.t)}</span>`;
    const i = idx++;
    return slotButton(values[i] || '', p.slot, i, active);
  }).join('');
  const expr = q.type === 'fill'
    ? `<div class="expr">${renderParts(q.parts)}</div>`
    : q.rows.map((row) => `<div class="expr">${renderParts(row)}</div>`).join('');
  const types = slotTypesOf(q);
  const activeType = types[Math.min(active, types.length - 1)] || 'number';
  let keys;
  if (activeType === 'number') {
    keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];
  } else if (q.type === 'equation') {
    keys = q.grade === 1 ? ['+', '-'] : ['+', '-', '×', '÷'];
  } else {
    keys = q.grade === 1 ? ['+', '-', '>', '<', '='] : ['+', '-', '×', '÷', '>', '<', '='];
  }
  const keypad = `<div class="keypad ${activeType}">
    <div class="keypad-label">${activeType === 'number' ? '● 数字框：只能选数字' : '● 符号框：只能选运算符'}</div>
    <div class="keys">${keys.map((k) =>
      `<button type="button" class="key" data-action="key" data-key="${k}">${k}</button>`).join('')}</div>
  </div>`;
  return `${expr}${keypad}`;
}

// 题目展示拆分：短算式做大字 display，文字题做 prompt
function promptAndDisplay(q) {
  const stem = String(q.stem || '');
  const isArith = /^[\d\s+\-×÷=<>？?./……()]+$/.test(stem) && /\d/.test(stem);
  if (q.type === 'choice' && isArith) {
    return { prompt: '算一算，选出正确答案。', display: stem, displayLong: stem.length > 14 };
  }
  if (q.type === 'choice') return { prompt: stem, display: '', displayLong: false };
  // 填空 / 列算式：题干是 prompt，方框算式本身就是 display（在答题区）
  return { prompt: stem, display: '', displayLong: false };
}

const TYPE_LABEL = { choice: '选择题', fill: '填空题', equation: '列算式' };

// 答对庆祝：绿色圆形徽章 + SVG 白色 ✔ 一笔画 + 星星/彩带粒子散开（纯装饰，不挡点击）
// 直接 append 到 body 的 fixed overlay，不依赖整页重渲染，倒计时/反馈重渲染都不会打断它
function correctCelebration() {
  const colors = ['#ffc93c', '#ff7a45', '#4dabf7', '#58b368', '#ff8fab', '#9775fa'];
  const particles = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2 + (i % 2 ? 0.18 : -0.1);
    const dist = 104 + (i % 3) * 26;
    const x = Math.round(Math.cos(angle) * dist);
    const y = Math.round(Math.sin(angle) * dist * 0.82);
    const shape = i % 3 === 0 ? 'star' : i % 3 === 1 ? 'dot' : 'ribbon';
    return `<span class="celebrate-particle ${shape}" style="--x:${x}px;--y:${y}px;--r:${i * 47}deg;--c:${colors[i % colors.length]};--d:${(i % 4) * 0.045}s"></span>`;
  }).join('');
  return `<div class="correct-celebration correct-overlay" aria-hidden="true">
    <div class="celebrate-badge">
      <svg class="check-svg" viewBox="0 0 100 100" focusable="false">
        <path class="check-path" d="M28 53 L44 69 L74 34" fill="none" stroke="#fff"
          stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
    ${particles}
  </div>`;
}

// 时序：中央大√停留 800ms → 缩小飞向气泡落点 700ms → 落定显示气泡小✔
const CHECK_HOLD_MS = 800;
const CHECK_FLY_MS = 700;

function landCheckBadge() {
  if (session?.feedback?.ok) session.feedback.checkLanded = true;
  document.querySelector('.check-landing')?.classList.add('landed');
}

function showCorrectOverlay() {
  document.querySelectorAll('.correct-overlay').forEach((el) => el.remove());
  // 减少动态：不飞，直接在气泡里显示小✔
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    setTimeout(landCheckBadge, 0);
    return;
  }
  const holder = document.createElement('div');
  holder.innerHTML = correctCelebration();
  const overlay = holder.firstElementChild;
  document.body.appendChild(overlay);
  const badge = overlay.querySelector('.celebrate-badge');

  const fly = () => {
    const landing = document.querySelector('.check-landing');
    if (!landing || !badge.isConnected) { landCheckBadge(); overlay.remove(); return; }
    // 气泡不在视口内时先平滑滚过去，再重新计算落点
    const lr0 = landing.getBoundingClientRect();
    if (lr0.bottom < 0 || lr0.top > window.innerHeight) {
      landing.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(fly, 380);
      return;
    }
    const br = badge.getBoundingClientRect();
    const lr = landing.getBoundingClientRect();
    const dx = (lr.left + lr.width / 2) - (br.left + br.width / 2);
    const dy = (lr.top + lr.height / 2) - (br.top + br.height / 2);
    const endScale = lr.width / br.width; // 180px → 约36px
    badge.style.animation = 'none'; // 结束入场动画，交给飞行 transform
    badge.animate([
      { transform: 'translate(0, 0) scale(1)' },
      // 中点抬高形成弧线
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) scale(${(1 + endScale) / 2})`, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(${endScale})` },
    ], { duration: CHECK_FLY_MS, easing: 'ease-in-out', fill: 'forwards' });
    setTimeout(() => { landCheckBadge(); overlay.remove(); }, CHECK_FLY_MS);
  };
  setTimeout(fly, CHECK_HOLD_MS);
}

function questionCard(q, parts = {}) {
  const { answer = '', hint = '', feedback = '', actions = '', coins = null } = parts;
  const { prompt, display, displayLong } = promptAndDisplay(q);
  const visual = renderVisual(q.visual);
  return `<section class="card question-card">
    <div class="q-meta"><span class="tag">${py(q.knowledge)}</span>
      <span class="tag light">${TYPE_LABEL[q.type] || '题目'}</span>
      ${coins !== null ? `<span class="tag coin">💰 本题 ${coins} 金币</span>` : ''}</div>
    <p class="q-prompt ${prompt.length > 26 ? 'long' : ''}">${py(prompt)}</p>
    ${visual ? `<div class="visual-wrap">${visual}</div>` : ''}
    ${display ? `<div class="q-display ${displayLong ? 'long' : ''}">${esc(display)}</div>` : ''}
    <div class="answer-area">${answer}</div>
    ${hint}
    ${feedback}
    ${actions}
  </section>`;
}

// 小白兔算算气泡（鼓励 / 判定结果；解析默认不显示，点「看解析」才展开）
function bunnyBubble(html, mood = '') {
  return `<div class="bunny-row ${mood}">
    <span class="bunny-face" aria-hidden="true">${bunnySvg()}</span>
    <div class="speech">${html}</div>
  </div>`;
}


// 地图宝箱：locked 上锁 / ready 可开 / opening 开箱动画 / opened 已打开
function chestSvg(st, opening) {
  const open = !!st.opened || opening;
  return `<svg class="chest-svg ${st.opened ? 'opened' : opening ? 'opening' : st.unlocked ? 'ready' : 'locked'}"
      viewBox="0 0 180 140" aria-hidden="true" focusable="false">
    <g class="chest-rays">
      ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) =>
        `<line x1="90" y1="52" x2="${90 + Math.round(58 * Math.cos(a * Math.PI / 180))}" y2="${52 + Math.round(58 * Math.sin(a * Math.PI / 180))}" stroke="#ffc93c" stroke-width="5" stroke-linecap="round"/>`).join('')}
    </g>
    <g class="chest-gems">
      <path d="M62 58 L74 40 L86 58 L74 72 Z" fill="#4dabf7" stroke="#1971c2" stroke-width="2"/>
      <path d="M92 56 L106 36 L120 56 L106 72 Z" fill="#66d9e8" stroke="#1971c2" stroke-width="2"/>
      <path d="M76 62 L88 46 L100 62 L88 76 Z" fill="#a5d8ff" stroke="#1971c2" stroke-width="2"/>
    </g>
    <g class="chest-lid">
      <path d="M28 66 Q28 30 90 30 Q152 30 152 66 Z" fill="#a9743f" stroke="#7c4a21" stroke-width="3"/>
      <rect x="28" y="58" width="124" height="10" fill="#8a5a2b"/>
      <rect x="80" y="31" width="20" height="37" fill="#ffc93c" stroke="#e8a100" stroke-width="2"/>
    </g>
    <rect x="28" y="66" width="124" height="58" rx="8" fill="#c07f45" stroke="#7c4a21" stroke-width="3"/>
    <rect x="28" y="66" width="124" height="10" fill="#8a5a2b"/>
    <rect x="80" y="66" width="20" height="58" fill="#ffc93c" stroke="#e8a100" stroke-width="2"/>
    ${open ? '' : `<g class="chest-lock">
      <path d="M78 82 v-8 a12 12 0 0 1 24 0 v8" fill="none" stroke="#868e96" stroke-width="6"/>
      <rect x="72" y="80" width="36" height="30" rx="7" fill="#ffd43b" stroke="#e8a100" stroke-width="3"/>
      <circle cx="90" cy="92" r="5" fill="#7c4a21"/>
      <rect x="87.5" y="92" width="5" height="9" fill="#7c4a21"/>
    </g>`}
  </svg>`;
}

function chestZone(g) {
  const st = chestStatus(state, LEVELS, g.grade);
  const opening = openingChest === g.grade;
  const label = st.opened
    ? `宝箱已打开，得到 💎 ${st.opened.diamonds} 颗钻石`
    : opening ? '宝箱打开啦……'
    : st.unlocked ? `全部通关！点我打开宝箱，里面有 💎 ${st.reward} 颗钻石`
    : `宝箱上锁啦，还差 ${st.remaining} 关通关就能打开`;
  return `<div class="chest-zone">
    <button class="chest-btn ${st.opened ? 'opened' : st.unlocked ? 'ready' : 'locked'}"
      data-action="open-chest" data-grade="${g.grade}"
      aria-label="${['', '一', '二', '三'][g.grade]}年级${g.world}宝箱：${esc(label)}">
      ${chestSvg(st, opening)}
      <span class="chest-label">${st.opened ? '✅ 已打开' : st.unlocked ? '🎁 打开宝箱' : `🔒 还差 ${st.remaining} 关`}</span>
      <span class="chest-sub">${esc(label)}</span>
    </button>
  </div>`;
}

// 开箱庆祝：小白兔开心跳 + 钻石飞出
function showChestCelebration(diamonds) {
  document.querySelectorAll('.chest-overlay').forEach((el) => el.remove());
  const gems = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    const dist = 110 + (i % 3) * 34;
    return `<span class="chest-gem-fly" style="--x:${Math.round(Math.cos(angle) * dist)}px;--y:${Math.round(Math.sin(angle) * dist * 0.8)}px;--d:${(i % 4) * 0.06}s">💎</span>`;
  }).join('');
  const holder = document.createElement('div');
  holder.innerHTML = `<div class="chest-overlay" aria-hidden="true">
    <div class="chest-celebrate">${bunnySvg('celebrate-bunny')}
      <div class="chest-celebrate-text">💎 +${diamonds} 颗钻石！</div>${gems}
    </div></div>`;
  const overlay = holder.firstElementChild;
  document.body.appendChild(overlay);
  setTimeout(() => overlay.remove(), 1900);
}

function tryOpenChest(grade) {
  if (openingChest !== null) return;
  const st = chestStatus(state, LEVELS, grade);
  if (st.opened) { toast(`这个宝箱已经打开啦，得到过 💎 ${st.opened.diamonds} 颗钻石。`); return; }
  if (!st.unlocked) { toast(`🔒 宝箱还锁着，还差 ${st.remaining} 关通关就能打开啦！`); playSound('wrong'); return; }
  openingChest = grade;
  playSound('chest');
  render(); // 先播盖子弹开动画
  setTimeout(() => {
    const res = openChest(state, LEVELS, grade);
    openingChest = null;
    if (res.ok) {
      save();
      playSound('diamond');
      showChestCelebration(res.diamonds);
      toast(`🎉 宝箱打开啦！得到 💎 ${res.diamonds} 颗钻石！`);
    }
    render();
  }, 900);
}

const ENCOURAGE = [
  '仔细看图，慢慢想，你可以的！',
  '先想一想用什么方法，再动手算。',
  '数一数、画一画，答案就出来啦。',
  '不着急，算算陪你一起想。',
  '看清题目里的数字和符号哦。',
  '最后一题啦，加油冲刺！',
];

// ---------- 首页 ----------
function viewHome() {
  const cleared = LEVELS.filter((l) => (state.levels[l.id]?.stars || 0) > 0).length;
  const pending = state.mistakes.filter((m) => m.status === 'pending').length;
  return `${header()}
  <main class="page">
    <section class="hero card">
      <div class="bunny-hero" aria-hidden="true">${bunnySvg()}</div>
      <div>
        <h1>${py('你好，我是算算！')}</h1>
        <p>${py('和我一起去数学世界探险吧。')}</p>
        <div class="hero-stats">
          <span>★ ${titleOf(state.stars)}</span>
          <span>💰 ${state.coins} 金币</span>
          <span>💎 ${state.diamonds || 0} 钻石</span>
          <span>⭐ ${state.stars} 星星</span>
          <span>🔥 连对 ${state.streak}</span>
          <span>📅 打卡 ${state.checkin.streak} 天</span>
          <span>🧭 已通关 ${cleared}/${LEVELS.length} 关</span>
        </div>
      </div>
    </section>
    <nav class="entries">
      <button class="entry entry-map" data-action="go" data-view="map">
        <span class="entry-icon">🧭</span><strong>${py('闯关地图')}</strong>
        <small>${py('一年级数字森林 · 二年级小镇集市 · 三年级星球探险')}</small>
      </button>
      <button class="entry entry-mistake" data-action="go" data-view="mistakes">
        <span class="entry-icon">📕</span><strong>${py('错题本')}</strong>
        <small>${pending ? `有 ${pending} 道错题等你订正` : '暂时没有待订正的错题'}</small>
      </button>
      <button class="entry entry-exam" data-action="go" data-view="examSetup">
        <span class="entry-icon">📝</span><strong>${py('模拟试卷')}</strong>
        <small>${py('按苏教版期末卷结构组卷，小测或正式卷')}</small>
      </button>
      <button class="entry entry-parent" data-action="go" data-view="parent">
        <span class="entry-icon">👪</span><strong>家长报告</strong>
        <small>知识点掌握度 · 错题统计 · 成绩趋势</small>
      </button>
    </nav>
    <section class="card">
      <h3>★ 我的徽章 <small>（${state.badges.length}/${BADGES.length}）</small></h3>
      <div class="badges">${BADGES.map((b) => `
        <div class="badge ${state.badges.includes(b.id) ? 'got' : 'locked'}" title="${esc(b.desc)}">
          <span>${b.icon}</span><small>${esc(b.name)}</small>
        </div>`).join('')}
      </div>
    </section>
    <section class="card settings">
      <label><input type="checkbox" data-action-change="toggle-pinyin" ${state.settings.pinyin ? 'checked' : ''}> 拼音标注</label>
      <label><input type="checkbox" data-action-change="toggle-countdown" ${state.settings.countdown ? 'checked' : ''}> 答题倒计时</label>
      <label><input type="checkbox" data-action-change="toggle-sound" ${state.settings.sound !== false ? 'checked' : ''}> 音效</label>
    </section>
  </main>`;
}

// ---------- 闯关地图（原型式：场景横幅 + 小白兔算算气泡 + 蜿蜒虚线路径 + 编号圆形节点） ----------
const MAP_THEMES = {
  1: { cls: 'forest', deco: '🌲🌳🍄🌲', sub: '跟着算算穿过数字森林，一关一关往前走！' },
  2: { cls: 'town', deco: '🏠🛒🏮🏠', sub: '在小镇集市里边逛边算，乘除法都藏在摊位里。' },
  3: { cls: 'space', deco: '🪐⭐🚀🌙', sub: '坐上飞船去星球探险，混合运算来护航。' },
};

function mapPathSvg(points, height) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]; const cur = points[i];
    const midY = (prev.y + cur.y) / 2;
    d += ` C ${prev.x} ${midY}, ${cur.x} ${midY}, ${cur.x} ${cur.y}`;
  }
  return `<svg class="map-path" viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true">
    <path d="${d}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"
      stroke-dasharray="0.1 9" vector-effect="non-scaling-stroke" opacity="0.95"/>
    <path d="${d}" fill="none" stroke="rgba(46,125,50,0.35)" stroke-width="2.5" stroke-linecap="round"
      stroke-dasharray="7 8" vector-effect="non-scaling-stroke"/>
  </svg>`;
}

function viewMap() {
  return `${header()}
  <main class="page map-page">
    ${GRADES.map((g) => {
      const levels = levelsOfGrade(g.grade);
      const theme = MAP_THEMES[g.grade];
      const currentIdx = levels.findIndex((l) => (state.levels[l.id]?.stars || 0) === 0);
      const clearedCount = levels.filter((l) => (state.levels[l.id]?.stars || 0) > 0).length;
      const bubble = currentIdx === -1
        ? `${g.world}全部通关啦，你太厉害了！`
        : clearedCount === 0
          ? `我们从第1关「${levels[0].name}」出发吧！`
          : `已经通关 ${clearedCount} 关，下一站是「${levels[currentIdx].name}」！`;
      const spacing = 122;
      const height = levels.length * spacing + 30;
      const points = levels.map((l, i) => ({
        x: i % 2 === 0 ? 27 : 73,
        y: 54 + i * spacing,
      }));
      return `<section class="map-world ${theme.cls}">
        <div class="map-banner">
          <div class="map-deco" aria-hidden="true">${theme.deco}</div>
          <h2>${['', '一', '二', '三'][g.grade]}年级 · ${g.world}</h2>
          <p>${theme.sub}</p>
          <div class="bunny-bubble"><span class="bunny-face" aria-hidden="true">${bunnySvg()}</span>
            <span class="bubble-text">算算：${esc(bubble)}</span></div>
        </div>
        <div class="map-track" style="height:${height}px">
          ${mapPathSvg(points, height)}
          ${levels.map((l, i) => {
            const stars = state.levels[l.id]?.stars || 0;
            const done = stars > 0;
            const current = i === currentIdx;
            return `<button class="map-node ${done ? 'done' : ''} ${current ? 'current' : ''}"
              style="left:${points[i].x}%;top:${points[i].y - 34}px"
              data-action="start-level" data-id="${l.id}"
              aria-label="第${i + 1}关 ${esc(l.name)} ${esc(l.knowledge)}">
              <span class="node-circle">${done ? '✓' : i + 1}</span>
              <span class="node-name">${esc(l.name)}</span>
              <span class="node-knowledge">${esc(l.knowledge)}</span>
              <span class="node-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
            </button>`;
          }).join('')}
        </div>
        ${chestZone(g)}
      </section>`;
    }).join('')}
  </main>`;
}

// ---------- 闯关答题 ----------
function startLevel(levelId) {
  const level = levelById(levelId);
  session = {
    mode: 'level', level,
    questions: makeLevelQuestions(level, makeRng()),
    idx: 0, firstRight: 0, coinsEarned: 0,
  };
  setupQuestion();
  view = 'play';
  render();
}

function startRetry(mistake, similar) {
  const q = similar ? makeSimilar(mistake.question, makeRng()) : mistake.question;
  session = {
    mode: similar ? 'similar' : 'mistake',
    level: levelById(q.levelId), questions: [q], idx: 0,
    firstRight: 0, coinsEarned: 0, mistakeId: mistake.id,
  };
  setupQuestion();
  view = 'play';
  render();
}

function questionDuration(q) {
  const base = { 1: 45, 2: 40, 3: 35 }[q.grade] || 40;
  return base + (q.type === 'equation' ? 15 : q.type === 'fill' ? 5 : 0);
}

function setupQuestion() {
  const q = session.questions[session.idx];
  session.values = slotTypesOf(q).map(() => '');
  session.active = 0;
  session.selected = '';
  session.feedback = null;
  session.explainUsed = false;
  session.attempts = 0;
  session.hintUsed = false;
  session.showHint = false;
  session.timedOut = false;
  session.startedAt = Date.now();
  session.timeLeft = questionDuration(q);
  startTimer();
}

function stopTimer() {
  if (session?.timer) clearInterval(session.timer);
  if (examSession?.timer) clearInterval(examSession.timer);
}

function startTimer() {
  stopTimer();
  if (!state.settings.countdown || view === 'examPlay') return;
  session.timer = setInterval(() => {
    if (view !== 'play' || session.feedback || session.showHint) return;
    session.timeLeft -= 0.25;
    const bar = document.getElementById('timer-bar');
    const label = document.getElementById('timer-label');
    if (bar) {
      const total = questionDuration(session.questions[session.idx]);
      bar.style.width = `${Math.max(0, session.timeLeft / total * 100)}%`;
      bar.classList.toggle('low', session.timeLeft < 10);
    }
    if (label) { label.textContent = `⏰ ${Math.max(0, Math.ceil(session.timeLeft))}秒`; label.classList.toggle('low', session.timeLeft < 10); }
    if (session.timeLeft <= 0 && !session.timedOut) {
      session.timedOut = true;
      session.showHint = true;
      toast('⏰ 时间到啦，没关系，看看提示再慢慢想，不扣分。');
      render();
    }
  }, 250);
}

function viewPlay() {
  const q = session.questions[session.idx];
  const total = session.questions.length;
  const fb = session.feedback;
  const duration = questionDuration(q);
  const segments = session.questions.map((_, i) =>
    `<span class="segment ${i < session.idx || (i === session.idx && fb?.ok) ? 'done' : i === session.idx ? 'current' : ''}"></span>`).join('');
  const title = session.mode === 'level'
    ? `${session.level.icon} <span class="level-name">${py(session.level.name)}</span>`
    : session.mode === 'mistake' ? '📕 <span class="level-name">重练错题</span>' : '📕 <span class="level-name">练同类题</span>';
  // 提交只判定对错，默认不给正确答案/解析；点「看解析」才展开
  const explainHtml = fb?.showExplain
    ? `<p class="explain explain-box">正确答案：<strong>${py(q.answerText)}</strong><br>${py(q.explanation)}</p>`
    : '';
  const bubble = fb
    ? (fb.ok
      ? `<p><span class="check-landing ${fb.checkLanded ? 'landed' : ''}" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false"><path d="M28 53 L44 69 L74 34" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg></span>${py('答对啦，你真棒！')}</p><p class="explain">${py(fb.message)}</p>${explainHtml}`
      : `<p>🤔 ${py(fb.message)}</p>${explainHtml}`)
    : `<p>${py(ENCOURAGE[Math.min(session.idx, ENCOURAGE.length - 1)])}</p>`;
  const coins = session.mode === 'level' ? 10 : 5;
  return `
  <main class="page narrow play-page">
    <div class="play-top">
      <button class="chip-btn round" data-action="quit-play" aria-label="返回地图">←</button>
      ${title}
      <div class="segments" aria-label="答题进度">${segments}</div>
      <span class="chip-btn coins" title="金币">💰 ${state.coins}</span>
      <button class="chip-btn ${state.settings.pinyin ? 'on' : ''}" data-action="toggle-pinyin" title="拼音开关">拼</button>
      <button class="chip-btn ${state.settings.countdown ? 'on' : ''}" data-action="toggle-countdown" title="倒计时开关">⏰</button>
      <button class="chip-btn ${state.settings.sound !== false ? 'on' : ''}" data-action="toggle-sound" title="音效开关">${state.settings.sound !== false ? '🔊' : '🔇'}</button>
      <span class="play-count">第 ${session.idx + 1}/${total} 题</span>
    </div>
    ${bunnyBubble(bubble, fb ? (fb.ok ? 'happy' : 'shake') : '')}
    ${state.settings.countdown ? `<div class="timer-row">
      <div class="timer-track"><div id="timer-bar" class="${session.timeLeft < 10 ? 'low' : ''}" style="width:${Math.max(0, session.timeLeft / duration * 100)}%"></div></div>
      <span class="timer-label ${session.timeLeft < 10 ? 'low' : ''}" id="timer-label">⏰ ${Math.max(0, Math.ceil(session.timeLeft))}秒</span>
    </div>` : ''}
    ${questionCard(q, {
      coins,
      answer: answerArea(q, session.values, session.active, session.selected),
      hint: session.showHint ? `<div class="hint-box">💡 ${py(q.hint)}</div>` : '',
    })}
    <div class="actions center play-actions">
        ${fb?.ok
          ? `<button class="btn ghost" data-action="show-explain">${fb.showExplain ? '收起解析' : '👀 看解析'}</button>
             <button class="btn primary big" data-action="next-question">${session.idx + 1 >= total ? '看成绩 🏆' : '下一题 →'}</button>`
          : fb
            ? `<button class="btn primary big" data-action="retry-question">再试一次 ↻</button>
               <button class="btn ghost" data-action="show-explain">${fb.showExplain ? '收起解析' : '👀 看解析'}</button>`
            : `<button class="btn ghost" data-action="hint">💡 提示</button>
               <button class="btn primary big" data-action="submit-answer">提交答案 ✓</button>`}
    </div>
  </main>`;
}

function submitAnswer() {
  const q = session.questions[session.idx];
  const user = q.type === 'choice' ? session.selected : session.values;
  const res = validateAnswer(q, user);
  if (res.reason === 'incomplete') { toast('还有方框没填完哦。'); return; }
  if (q.type === 'choice' && !session.selected) { toast('先选一个答案吧。'); return; }
  session.attempts += 1;
  const first = session.attempts === 1;
  if (first) recordMastery(q, res.ok);

  if (!res.ok) {
    state.streak = 0;
    if (session.mode === 'level') addMistake(q, user);
    if (session.mode !== 'level') {
      const m = state.mistakes.find((x) => x.id === session.mistakeId);
      if (m && first) { m.count += 1; m.updatedAt = Date.now(); }
    }
    session.feedback = {
      ok: false,
      showExplain: false,
      message: res.reason === 'arithmetic' ? '算式本身算错啦，检查一下得数，再试一次。'
        : res.reason === 'fit' ? '算式算得对，但和题目说的不一样哦，再想想。'
        : '还不对哦，再想一想，你可以的！',
    };
    playSound('wrong');
    save(); render();
    return;
  }

  // 答对：发奖（温和惩罚只影响本题金币，不扣星不倒扣）
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  let coins = first ? 10 : 4;
  if (state.streak >= 3) coins += Math.min(state.streak, 8);
  if (session.hintUsed || session.explainUsed) coins = Math.ceil(coins / 2);
  if (session.timedOut) coins = Math.ceil(coins / 2);
  const elapsed = (Date.now() - session.startedAt) / 1000;
  if (first && !session.timedOut && elapsed < questionDuration(q) / 3) coins += 3;
  if (session.mode !== 'level') coins = 5;
  addCoins(coins);
  session.coinsEarned += coins;
  if (first) session.firstRight += 1;

  if (session.mode !== 'level') {
    const m = state.mistakes.find((x) => x.id === session.mistakeId);
    if (m && m.status === 'pending') {
      m.status = 'fixed';
      m.updatedAt = Date.now();
      state.fixedCount += 1;
    }
  }
  session.feedback = { ok: true, showExplain: false, message: `+${coins} 金币，连对 ${state.streak} 题！` };
  // 动画+音效在同一 handler 内同步触发，不等重渲染
  showCorrectOverlay();
  playSound('correct');
  playSound('coin');
  awardBadges();
  save(); render();
}

function nextQuestion() {
  if (session.idx + 1 < session.questions.length) {
    session.idx += 1;
    setupQuestion();
    render();
    return;
  }
  stopTimer();
  if (session.mode !== 'level') {
    toast('✅ 错题订正完成！');
    session = null;
    view = 'mistakes';
    render();
    return;
  }
  // 关卡结算
  const total = session.questions.length;
  const stars = session.firstRight >= total ? 3 : session.firstRight >= 4 ? 2 : 1;
  const prev = state.levels[session.level.id] || { stars: 0, plays: 0 };
  const firstClear = prev.stars === 0;
  let chest = 0;
  if (firstClear) { chest = 20; addCoins(chest); }
  state.levels[session.level.id] = { stars: Math.max(prev.stars, stars), plays: prev.plays + 1 };
  state.stars = Object.values(state.levels).reduce((s, l) => s + l.stars, 0);
  session.result = { stars, firstClear, chest };
  playSound('levelup');
  if (chest) playSound('coin');
  awardBadges();
  save();
  view = 'levelResult';
  render();
}

function viewLevelResult() {
  const r = session.result;
  return `${header()}
  <main class="page narrow">
    <section class="card result">
      <div class="result-bunny">${bunnySvg()}<span class="result-emoji">🎉</span></div>
      <h1>${py('通关啦！')}</h1>
      <div class="big-stars">${'⭐'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}</div>
      <p>一次答对 ${session.firstRight}/${session.questions.length} 题</p>
      <p>💰 本关获得 ${session.coinsEarned + r.chest} 金币${r.firstClear ? `（含首通宝箱 🎁 +${r.chest}）` : ''}</p>
      <div class="actions center">
        <button class="btn ghost" data-action="start-level" data-id="${session.level.id}">再玩一次</button>
        <button class="btn primary big" data-action="go" data-view="map">回地图 🧭</button>
      </div>
    </section>
  </main>`;
}

// ---------- 错题本 ----------
function viewMistakes() {
  const f = mistakeFilter;
  const list = state.mistakes.filter((m) =>
    (f.grade === 'all' || m.question.grade === Number(f.grade)) &&
    (f.status === 'all' || m.status === f.status) &&
    (f.type === 'all' || m.question.type === f.type));
  const groups = {};
  list.forEach((m) => { (groups[m.question.knowledge] ||= []).push(m); });
  const pending = state.mistakes.filter((m) => m.status === 'pending').length;
  const fixed = state.mistakes.filter((m) => m.status === 'fixed').length;
  return `${header()}
  <main class="page">
    <h1 class="page-title">📕 ${py('错题本')}</h1>
    <p class="sub">待订正 ${pending} 道 · 已订正 ${fixed} 道。重练答对就能订正，还能得金币。</p>
    <div class="filters">
      <select data-action-change="filter-grade">
        <option value="all" ${f.grade === 'all' ? 'selected' : ''}>全部年级</option>
        ${[1, 2, 3].map((g) => `<option value="${g}" ${String(f.grade) === String(g) ? 'selected' : ''}>${['', '一', '二', '三'][g]}年级</option>`).join('')}
      </select>
      <select data-action-change="filter-status">
        <option value="pending" ${f.status === 'pending' ? 'selected' : ''}>待订正</option>
        <option value="fixed" ${f.status === 'fixed' ? 'selected' : ''}>已订正</option>
        <option value="all" ${f.status === 'all' ? 'selected' : ''}>全部状态</option>
      </select>
      <select data-action-change="filter-type">
        <option value="all" ${f.type === 'all' ? 'selected' : ''}>全部题型</option>
        <option value="choice" ${f.type === 'choice' ? 'selected' : ''}>选择题</option>
        <option value="fill" ${f.type === 'fill' ? 'selected' : ''}>填空题</option>
        <option value="equation" ${f.type === 'equation' ? 'selected' : ''}>列算式</option>
      </select>
    </div>
    ${list.length === 0 ? `<section class="card empty"><span class="empty-bunny">${bunnySvg()}</span>${py('这里还没有错题，继续保持！')}</section>` :
      Object.entries(groups).map(([knowledge, items]) => `
        <section class="grade-block">
          <h2>${esc(knowledge)} <small>（${items.length}道）</small></h2>
          ${items.map((m) => `
            <article class="card mistake">
              <div class="q-meta">
                <span class="tag">${['', '一', '二', '三'][m.question.grade]}年级</span>
                <span class="tag ${m.status === 'fixed' ? 'green' : 'red'}">${m.status === 'fixed' ? '✅ 已订正' : '… 待订正'}</span>
                <span class="tag light">错了 ${m.count} 次</span>
                <span class="tag light">${new Date(m.updatedAt).toLocaleDateString()}</span>
              </div>
              <p class="mistake-stem">${py(m.question.stem)}</p>
              ${renderVisual(m.question.visual)}
              <p>你的答案：<strong class="wrong-text">${esc(m.userAnswer)}</strong>
                　正确答案：<strong class="right-text">${py(m.question.answerText)}</strong></p>
              <details><summary>看讲解</summary><p>${py(m.question.explanation)}</p></details>
              <div class="actions">
                <button class="btn ghost" data-action="retry-mistake" data-id="${m.id}">重练这道题</button>
                <button class="btn primary" data-action="similar-mistake" data-id="${m.id}">练同类题</button>
              </div>
            </article>`).join('')}
        </section>`).join('')}
  </main>`;
}

// ---------- 模拟试卷 ----------
function viewExamSetup() {
  const s = examSetup;
  return `${header()}
  <main class="page narrow">
    <h1 class="page-title">📝 ${py('模拟试卷')}</h1>
    <p class="sub">真题型仿真卷：按真卷七大题（口算、填符号、填空、选一选、按要求作答、看图列式、解决问题）组卷，100分，题目换数字换情境。</p>
    <p class="sub">按苏教版真实期末卷的结构组卷（真题型仿真，换数字换情境）：满分100分＋附加题10分。</p>
    <section class="card">
      <h3>选择年级</h3>
      <div class="choice-row">${[1, 2, 3].map((g) =>
        `<button class="pill ${s.grade === g ? 'on' : ''}" data-action="exam-grade" data-g="${g}">${['', '一', '二', '三'][g]}年级</button>`).join('')}
      </div>
      <h3>考试范围</h3>
      <div class="choice-row">
        <button class="pill ${s.scope === 'all' ? 'on' : ''}" data-action="exam-scope" data-id="all">全册综合</button>
        ${levelsOfGrade(s.grade).map((l) =>
          `<button class="pill ${s.scope === l.id ? 'on' : ''}" data-action="exam-scope" data-id="${l.id}">${esc(l.knowledge)}</button>`).join('')}
      </div>
      <h3>试卷类型</h3>
      <div class="choice-row">
        <button class="pill ${s.mode === 'quiz' ? 'on' : ''}" data-action="exam-mode" data-mode="quiz">小测 · 10题 · 10分钟</button>
        <button class="pill ${s.mode === 'formal' ? 'on' : ''}" data-action="exam-mode" data-mode="formal">正式卷 · 20题 · 25分钟</button>
      </div>
      <div class="actions center">
        <button class="btn primary big" data-action="start-exam">开始考试 🚀</button>
      </div>
      <p class="note">大题结构：${s.grade === 3
        ? '填空题20分、选择题13分、判断题10分、计算题23分、作图与观察10分、解答题24分'
        : '算一算16分、填一填24分、选一选15分、动手操作9分、看图列式12分、解决问题24分'}，另有附加题10分。</p>
    </section>
    ${state.exams.length ? `<section class="card"><h3>最近成绩</h3>
      ${state.exams.slice(0, 5).map((e) =>
        `<p>${esc(e.title)}：<strong>${e.score}分</strong>＋附加${e.bonusScore}分（${new Date(e.date).toLocaleDateString()}）</p>`).join('')}
    </section>` : ''}
  </main>`;
}

function startExam() {
  const exam = makeExam({ ...examSetup, rng: makeRng() });
  examSession = {
    exam, current: 0, answers: {}, marked: new Set(),
    timeLeft: exam.durationSec, startedAt: Date.now(), confirmSubmit: false,
  };
  view = 'examPlay';
  render();
  stopTimer();
  examSession.timer = setInterval(() => {
    if (view !== 'examPlay') return;
    examSession.timeLeft -= 1;
    const label = document.getElementById('exam-timer');
    if (label) label.textContent = `⏰ ${fmtTime(Math.max(0, examSession.timeLeft))}`;
    if (examSession.timeLeft <= 0) {
      toast('⏰ 考试时间到，自动交卷。');
      submitExam();
    }
  }, 1000);
}
const fmtTime = (s) => { const t = Math.max(0, Math.round(Number(s) || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

function examQuestions() {
  return [...examSession.exam.questions, examSession.exam.bonus];
}
function currentAnswer(q, idx) {
  if (!examSession.answers[idx]) {
    examSession.answers[idx] = q.type === 'choice'
      ? { selected: '' }
      : { values: slotTypesOf(q).map(() => ''), active: 0 };
  }
  return examSession.answers[idx];
}
function isAnswered(q, idx) {
  const a = examSession.answers[idx];
  if (!a) return false;
  return q.type === 'choice' ? !!a.selected : a.values.some((v) => v);
}

function viewExamPlay() {
  const qs = examQuestions();
  const idx = examSession.current;
  const q = qs[idx];
  const ans = currentAnswer(q, idx);
  // 题号按大题分组
  let nav = '';
  let lastSection = '';
  qs.forEach((qq, i) => {
    if (qq.section !== lastSection) {
      nav += `<div class="nav-section">${esc(qq.section)}</div>`;
      lastSection = qq.section;
    }
    nav += `<button class="nav-num ${i === idx ? 'current' : ''} ${isAnswered(qq, i) ? 'done' : ''} ${examSession.marked.has(i) ? 'marked' : ''}"
      data-action="exam-goto" data-idx="${i}">${i + 1}</button>`;
  });
  return `${header()}
  <main class="page exam-page">
    <div class="exam-head">
      <span class="exam-title">📝 ${esc(examSession.exam.title)}</span>
      <span class="chip-btn coins" title="金币">💰 ${state.coins}</span>
      <button class="chip-btn ${state.settings.pinyin ? 'on' : ''}" data-action="toggle-pinyin" title="拼音开关">拼</button>
      <span class="timer-label" id="exam-timer">⏰ ${fmtTime(Math.max(0, examSession.timeLeft))}</span>
      <span class="play-count">已答 ${qs.filter((qq, i) => isAnswered(qq, i)).length}/${qs.length}</span>
    </div>
    <div class="exam-layout">
      <aside class="card exam-nav">${nav}
        <p class="note">●已答 · 🚩标记回看</p>
      </aside>
      <div class="exam-main">
        <p class="exam-section-line">${esc(q.section)}（${q.score}分）· 第 ${idx + 1} 题</p>
        ${questionCard(q, { answer: answerArea(q, ans.values || [], ans.active || 0, ans.selected || '') })}
        <div class="actions">
          <button class="btn ghost" data-action="exam-prev" ${idx === 0 ? 'disabled' : ''}>← 上一题</button>
          <button class="btn ghost" data-action="exam-mark">${examSession.marked.has(idx) ? '取消标记' : '🚩 标记'}</button>
          ${idx + 1 < qs.length
            ? '<button class="btn primary" data-action="exam-next">下一题 →</button>'
            : '<button class="btn primary" data-action="exam-submit">交卷 ✓</button>'}
        </div>
        ${examSession.confirmSubmit ? `<div class="card confirm">
          <p>还有 ${qs.filter((qq, i) => !isAnswered(qq, i)).length} 题没答，确定交卷吗？</p>
          <div class="actions center">
            <button class="btn ghost" data-action="exam-cancel-submit">再检查一下</button>
            <button class="btn primary" data-action="exam-confirm-submit">确定交卷</button>
          </div></div>` : ''}
      </div>
    </div>
  </main>`;
}

function submitExam() {
  stopTimer();
  const { exam } = examSession;
  const qs = examQuestions();
  let score = 0; let bonusScore = 0; let correct = 0;
  const details = qs.map((q, i) => {
    const a = examSession.answers[i];
    const user = q.type === 'choice' ? (a?.selected || '') : (a?.values || []);
    const ok = validateAnswer(q, user).ok;
    recordMastery(q, ok);
    if (ok) {
      correct += 1;
      if (q.section === '附加题') bonusScore += q.score; else score += q.score;
    } else {
      addMistake(q, user);
    }
    return { q, user, ok };
  });
  score = Math.round(score * 10) / 10;
  const useSec = Math.round((Date.now() - examSession.startedAt) / 1000);
  const record = {
    id: exam.id, title: exam.title, grade: exam.grade, mode: exam.mode,
    score, bonusScore, correct, total: qs.length, useSec, date: Date.now(),
  };
  state.exams.unshift(record);
  const coins = Math.round(score / 10) + (bonusScore > 0 ? 5 : 0);
  addCoins(coins);
  examResult = { record, details, coins };
  examSession = null;
  playSound(score >= 60 ? 'levelup' : 'wrong');
  awardBadges();
  save();
  view = 'examResult';
  render();
}

function viewExamResult() {
  const { record, details, coins } = examResult;
  const sections = {};
  details.forEach((d) => {
    const s = sections[d.q.section] ||= { got: 0, full: 0 };
    s.full += d.q.score;
    if (d.ok) s.got += d.q.score;
  });
  const knowledge = {};
  details.forEach((d) => {
    const k = knowledge[d.q.knowledge] ||= { right: 0, total: 0 };
    k.total += 1;
    if (d.ok) k.right += 1;
  });
  return `${header()}
  <main class="page narrow">
    <section class="card result">
      ${record.score >= 60 ? `<div class="result-check" aria-hidden="true">
        <svg class="check-svg" viewBox="0 0 100 100" focusable="false">
          <path class="check-path" d="M28 53 L44 69 L74 34" fill="none" stroke="#fff"
            stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>` : ''}
      <div class="result-bunny">${bunnySvg()}<span class="result-emoji">${record.score >= 90 ? '🏆' : record.score >= 60 ? '🎉' : '💪'}</span></div>
      <h1>${esc(record.title)}成绩单</h1>
      <div class="score-big">${record.score}<small>分</small></div>
      <p>附加题 +${record.bonusScore} 分 · 答对 ${record.correct}/${record.total} 题 ·
         用时 ${fmtTime(record.useSec)} · 💰 +${coins} 金币</p>
      <p class="sub">错题已经自动放进错题本啦。</p>
    </section>
    <section class="card">
      <h3>各大题得分</h3>
      ${Object.entries(sections).map(([name, s]) => `
        <div class="bar-row"><span>${esc(name)}</span>
          <div class="bar"><div style="width:${s.full ? s.got / s.full * 100 : 0}%"></div></div>
          <strong>${Math.round(s.got * 10) / 10}/${s.full}</strong></div>`).join('')}
      <h3>知识点表现</h3>
      ${Object.entries(knowledge).map(([name, k]) => `
        <div class="bar-row"><span>${esc(name)}</span>
          <div class="bar"><div style="width:${k.right / k.total * 100}%"></div></div>
          <strong>${k.right}/${k.total}</strong></div>`).join('')}
    </section>
    <section class="card">
      <h3>逐题讲解</h3>
      ${details.map((d, i) => `
        <details class="review ${d.ok ? 'ok' : 'bad'}">
          <summary>${d.ok ? '✅' : '❌'} 第${i + 1}题（${esc(d.q.section)}）${py(d.q.stem)}</summary>
          ${renderVisual(d.q.visual)}
          <p>你的答案：<strong>${esc(userAnswerText(d.q, d.user))}</strong>　
             正确答案：<strong>${py(d.q.answerText)}</strong></p>
          <p>${py(d.q.explanation)}</p>
        </details>`).join('')}
    </section>
    <div class="actions center">
      <button class="btn ghost" data-action="go" data-view="mistakes">去错题本订正 📕</button>
      <button class="btn primary big" data-action="go" data-view="examSetup">再来一套 📝</button>
    </div>
  </main>`;
}

// ---------- 家长报告 ----------
function viewParent() {
  const mastery = Object.entries(state.mastery)
    .map(([name, m]) => ({ name, ...m, rate: m.total ? m.right / m.total : 0 }))
    .sort((a, b) => a.rate - b.rate);
  const pending = state.mistakes.filter((m) => m.status === 'pending');
  const byKnowledge = {};
  pending.forEach((m) => { byKnowledge[m.question.knowledge] = (byKnowledge[m.question.knowledge] || 0) + 1; });
  const exams = state.exams.slice(0, 10).reverse();
  const avg = state.exams.length
    ? Math.round(state.exams.reduce((s, e) => s + e.score, 0) / state.exams.length) : 0;
  return `${header()}
  <main class="page">
    <h1 class="page-title">👪 家长报告</h1>
    <section class="card">
      <h3>学习概览</h3>
      <div class="hero-stats">
        <span>★ ${titleOf(state.stars)}</span><span>⭐ ${state.stars} 星</span>
        <span>💰 ${state.coins} 金币</span><span>💎 ${state.diamonds || 0} 钻石</span><span>🔥 最高连对 ${state.bestStreak}</span>
        <span>📅 连续打卡 ${state.checkin.streak} 天</span>
        <span>📕 待订正错题 ${pending.length} 道</span>
        <span>📝 试卷 ${state.exams.length} 套 · 平均 ${avg} 分</span>
      </div>
    </section>
    <section class="card">
      <h3>💎 地图宝箱（钻石共 ${state.diamonds || 0} 颗）</h3>
      ${GRADES.map((g) => {
        const st = chestStatus(state, LEVELS, g.grade);
        return `<div class="bar-row"><span>${['', '一', '二', '三'][g.grade]}年级 · ${g.world}</span>
          <div class="bar"><div style="width:${st.total ? st.cleared / st.total * 100 : 0}%"></div></div>
          <strong>${st.opened ? `✅ 已打开 +💎${st.opened.diamonds}` : st.unlocked ? '🎁 可打开' : `🔒 还差${st.remaining}关`}</strong></div>`;
      }).join('')}
    </section>
    <section class="card">
      <h3>知识点掌握度（一次答对率，弱的在前面）</h3>
      ${mastery.length === 0 ? '<p class="sub">还没有答题记录，先去闯一关吧。</p>' :
        mastery.map((m) => `
          <div class="bar-row"><span>${esc(m.name)}</span>
            <div class="bar"><div style="width:${m.rate * 100}%" class="${m.rate < 0.6 ? 'weak' : ''}"></div></div>
            <strong>${Math.round(m.rate * 100)}%（${m.right}/${m.total}）</strong></div>`).join('')}
    </section>
    <section class="card">
      <h3>真题型掌握情况</h3>
      ${mastery.filter((m) => m.name.startsWith('真题型·')).length === 0
        ? '<p class="sub">还没有做过真题型仿真卷，先去模拟试卷做一套吧。</p>'
        : mastery.filter((m) => m.name.startsWith('真题型·')).map((m) => `
          <div class="bar-row"><span>${esc(m.name.replace('真题型·', ''))}</span>
            <div class="bar"><div style="width:${m.rate * 100}%" class="${m.rate < 0.6 ? 'weak' : ''}"></div></div>
            <strong>${Math.round(m.rate * 100)}%（${m.right}/${m.total}）</strong></div>`).join('')}
    </section>
    <section class="card">
      <h3>错题分布（待订正）</h3>
      ${pending.length === 0 ? '<p class="sub">没有待订正错题 🎉</p>' :
        Object.entries(byKnowledge).sort((a, b) => b[1] - a[1]).map(([name, n]) =>
          `<div class="bar-row"><span>${esc(name)}</span>
            <div class="bar"><div class="weak" style="width:${n / pending.length * 100}%"></div></div>
            <strong>${n}道</strong></div>`).join('')}
    </section>
    <section class="card">
      <h3>模拟试卷成绩趋势</h3>
      ${exams.length === 0 ? '<p class="sub">还没有试卷记录。</p>' : `
        <div class="trend">${exams.map((e) => `
          <div class="trend-col">
            <div class="trend-bar" style="height:${Math.max(6, e.score)}%" title="${esc(e.title)} ${e.score}分"></div>
            <small>${e.score}</small>
          </div>`).join('')}</div>
        ${state.exams.slice(0, 5).map((e) =>
          `<p>${new Date(e.date).toLocaleDateString()} ${esc(e.title)}：<strong>${e.score}分</strong>＋附加${e.bonusScore}，答对${e.correct}/${e.total}，用时${fmtTime(e.useSec)}</p>`).join('')}`}
    </section>
    <section class="card settings">
      <h3>设置</h3>
      <label><input type="checkbox" data-action-change="toggle-pinyin" ${state.settings.pinyin ? 'checked' : ''}> 拼音标注</label>
      <label><input type="checkbox" data-action-change="toggle-countdown" ${state.settings.countdown ? 'checked' : ''}> 答题倒计时</label>
      <label><input type="checkbox" data-action-change="toggle-sound" ${state.settings.sound !== false ? 'checked' : ''}> 音效</label>
      <button class="btn danger" data-action="reset-data">重置全部学习数据</button>
      <p class="note">模拟试卷为真题型仿真：结构与分值参考公开的苏教版期末达标检测卷与期末测评情境卷，
        题目换数字、换情境生成，不复制整卷原文。数据保存在本机浏览器。</p>
    </section>
  </main>`;
}

// ---------- 渲染与事件 ----------
function render() {
  const views = {
    home: viewHome, map: viewMap, play: viewPlay, levelResult: viewLevelResult,
    mistakes: viewMistakes, examSetup: viewExamSetup, examPlay: viewExamPlay,
    examResult: viewExamResult, parent: viewParent,
  };
  app.innerHTML = (views[view] || viewHome)() + `<footer class="app-version">KidGames ${APP_VERSION}</footer>`;
  window.scrollTo(0, 0);
}

// 当前答题上下文（闯关或试卷）
function answerContext() {
  if (view === 'play') return { q: session.questions[session.idx], holder: session };
  if (view === 'examPlay') {
    const q = examQuestions()[examSession.current];
    return { q, holder: currentAnswer(q, examSession.current) };
  }
  return null;
}

function pressKey(key) {
  const ctx = answerContext();
  if (!ctx) return;
  const { q, holder } = ctx;
  const types = slotTypesOf(q);
  const idx = Math.min(holder.active || 0, types.length - 1);
  if (key === '⌫') {
    if (holder.values[idx]) holder.values[idx] = holder.values[idx].slice(0, -1);
    else if (idx > 0) { holder.active = idx - 1; holder.values[idx - 1] = ''; }
    render();
    return;
  }
  if (types[idx] === 'symbol') {
    holder.values[idx] = key;
    if (idx + 1 < types.length) holder.active = idx + 1;
  } else {
    const cur = holder.values[idx] || '';
    if (key === '.' && (cur.includes('.') || cur === '')) return;
    const expectedLen = String(
      (q.parts || q.rows.flat()).filter((p) => p.slot)[idx].answer).length;
    holder.values[idx] = (cur + key).slice(0, Math.max(4, expectedLen));
    // 填满预期位数自动跳到下一框
    if (holder.values[idx].length >= expectedLen && idx + 1 < types.length) {
      holder.active = idx + 1;
    }
  }
  render();
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  ensureAudio(); // 首次手势解锁 AudioContext
  if (['key', 'choice', 'slot'].includes(action)) playSound('click');
  switch (action) {
    case 'go': stopTimer(); view = el.dataset.view; render(); break;
    case 'toggle-pinyin':
      state.settings.pinyin = !state.settings.pinyin; save(); render(); break;
    case 'toggle-countdown':
      state.settings.countdown = !state.settings.countdown; save();
      if (view === 'play' && state.settings.countdown) startTimer(); else stopTimer();
      render(); break;
    case 'toggle-sound':
      state.settings.sound = state.settings.sound === false ? true : false; save(); render();
      if (state.settings.sound) playSound('click');
      break;
    case 'start-level': startLevel(el.dataset.id); break;
    case 'open-chest': tryOpenChest(Number(el.dataset.grade)); break;
    case 'quit-play': stopTimer(); session = null; view = 'map'; render(); break;
    case 'choice': {
      if (view === 'play' && session.feedback) break;
      const ctx = answerContext();
      if (ctx) { ctx.holder.selected = el.dataset.value; render(); }
      break;
    }
    case 'slot': {
      if (view === 'play' && session.feedback) break;
      const ctx = answerContext();
      if (ctx) { ctx.holder.active = Number(el.dataset.idx); render(); }
      break;
    }
    case 'key': if (!(view === 'play' && session.feedback)) pressKey(el.dataset.key); break;
    case 'hint':
      session.hintUsed = true;
      session.showHint = !session.showHint;
      render();
      break;
    case 'submit-answer': submitAnswer(); break;
    case 'show-explain':
      if (session?.feedback) {
        session.feedback.showExplain = !session.feedback.showExplain;
        // 答错时看解析：本题金币按用过提示计，避免直接抄答案
        if (session.feedback.showExplain && !session.feedback.ok) session.explainUsed = true;
        render();
      }
      break;
    case 'retry-question':
      // 保留已填内容让孩子修改，判定结果清除，回到提交状态
      if (session) { session.feedback = null; session.showHint = false; render(); }
      break;
    case 'next-question': nextQuestion(); break;
    case 'retry-mistake':
    case 'similar-mistake': {
      const m = state.mistakes.find((x) => x.id === el.dataset.id);
      if (m) startRetry(m, action === 'similar-mistake');
      break;
    }
    case 'exam-grade':
      examSetup.grade = Number(el.dataset.g);
      examSetup.scope = 'all';
      render();
      break;
    case 'exam-scope': examSetup.scope = el.dataset.id; render(); break;
    case 'exam-mode': examSetup.mode = el.dataset.mode; render(); break;
    case 'start-exam': startExam(); break;
    case 'exam-goto': examSession.current = Number(el.dataset.idx); examSession.confirmSubmit = false; render(); break;
    case 'exam-prev': examSession.current = Math.max(0, examSession.current - 1); render(); break;
    case 'exam-next':
      examSession.current = Math.min(examQuestions().length - 1, examSession.current + 1);
      render();
      break;
    case 'exam-mark': {
      const i = examSession.current;
      examSession.marked.has(i) ? examSession.marked.delete(i) : examSession.marked.add(i);
      render();
      break;
    }
    case 'exam-submit': examSession.confirmSubmit = true; render(); break;
    case 'exam-cancel-submit': examSession.confirmSubmit = false; render(); break;
    case 'exam-confirm-submit': submitExam(); break;
    case 'reset-data':
      if (confirm('确定要清空全部学习数据吗？进度、金币、错题和成绩都会删除。')) {
        state = resetState();
        doCheckin(state);
        save();
        view = 'home';
        render();
        toast('数据已重置。');
      }
      break;
    default: break;
  }
});

document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-action-change]');
  if (!el) return;
  switch (el.dataset.actionChange) {
    case 'toggle-pinyin': state.settings.pinyin = el.checked; save(); render(); break;
    case 'toggle-countdown': state.settings.countdown = el.checked; save(); render(); break;
    case 'toggle-sound': state.settings.sound = el.checked; save(); render(); break;
    case 'filter-grade': mistakeFilter.grade = el.value; render(); break;
    case 'filter-status': mistakeFilter.status = el.value; render(); break;
    case 'filter-type': mistakeFilter.type = el.value; render(); break;
    default: break;
  }
});

// 启动：每日打卡 + 首次渲染 + 注册 Service Worker
if (doCheckin(state)) {
  addCoins(5);
  setTimeout(() => toast(`📅 打卡成功！连续 ${state.checkin.streak} 天，+5 金币`), 400);
}
awardBadges();
save();
render();

if ('serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // 新版 SW 接管后自动刷新拿新代码；10 秒内只刷一次防死循环，首次安装不刷新
    if (!hadController) return;
    const last = Number(sessionStorage.getItem('kidgames-sw-reloaded-at') || 0);
    if (Date.now() - last < 10000) return;
    sessionStorage.setItem('kidgames-sw-reloaded-at', String(Date.now()));
    window.location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => { /* 离线缓存可选 */ });
  });
}
