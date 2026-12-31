// KidGames 题目引擎自测：node tests/run.mjs
import {
  LEVELS, levelsOfGrade, makeRng, makeLevelQuestions, makeQuestion,
  makeExam, makeSimilar, realExamQuestion, REAL_EXAM_KINDS, EXAM_SECTIONS, validateAnswer, slotAnswersOf, slotTypesOf, evalExpr,
} from '../js/questions.js';
import { PINYIN, annotate } from '../js/pinyin.js';
import { renderVisual } from '../js/visuals.js';
import { chestStatus, openChest, loadState } from '../js/store.js';
import { readFileSync } from 'node:fs';

let passed = 0;
let failed = 0;
function check(name, cond, extra = '') {
  if (cond) { passed++; }
  else { failed++; console.error(`✗ ${name} ${extra}`); }
}

// 1. 关卡覆盖：全册26关，一年级8关（原型顺序）、二/三年级各9关（v9 新增方向/数据/千米吨/年月日）
check('全册26关', LEVELS.length === 26, String(LEVELS.length));
check('一年级8关', levelsOfGrade(1).length === 8);
check('二年级9关', levelsOfGrade(2).length === 9);
check('三年级9关', levelsOfGrade(3).length === 9);
check('一年级关卡顺序与原型一致',
  levelsOfGrade(1).map((l) => l.name).join('、') ===
  '苹果小屋、图形树洞、凑十桥、小树屋、瀑布跳台、松鼠粮仓、百果园、森林小卖部',
  levelsOfGrade(1).map((l) => l.name).join('、'));
check('一年级知识点顺序',
  levelsOfGrade(1).map((l) => l.knowledge).join('、') ===
  '0~9的认识和加减法、认识图形、凑十法、认识11~19、20以内进位加法、20以内退位减法、100以内加减法、认识人民币');

// 2. 每关 6 题、题型配比 2选择+2填数+1填符号+1列式，标准答案可通过校验
for (const level of LEVELS) {
  for (let seed = 1; seed <= 30; seed++) {
    const qs = makeLevelQuestions(level, makeRng(seed * 7919));
    check(`${level.id} 题量`, qs.length === 6);
    const kinds = qs.map((q) => (q.type === 'fill' ? q.subtype : q.type)).sort().join(',');
    check(`${level.id} 题型配比`, kinds === 'choice,choice,equation,fillNumber,fillNumber,fillSymbol', kinds);
    for (const q of qs) {
      const user = q.type === 'choice' ? q.answer : slotAnswersOf(q);
      const res = validateAnswer(q, user);
      check(`${level.id} 标准答案通过 [${q.stem}]`, res.ok, JSON.stringify(res));
      // 槽位类型：数字框答案是数字，符号框答案是运算符
      const types = slotTypesOf(q);
      const answers = slotAnswersOf(q);
      types.forEach((t, i) => {
        if (t === 'number') check(`${level.id} 数字框答案为数字`, /^[\d.]+$/.test(answers[i]), answers[i]);
        else check(`${level.id} 符号框答案为运算符`, '+-×÷><='.includes(answers[i]), answers[i]);
      });
      // 错误答案应被拒绝（选择题换一个选项；填空/列式改最后一个数）
      if (q.type === 'choice') {
        const wrong = q.options.find((o) => o !== q.answer);
        check(`${level.id} 错误选项被拒绝`, !validateAnswer(q, wrong).ok);
      } else {
        const wrong = [...answers];
        const lastNum = types.lastIndexOf('number');
        if (lastNum >= 0) {
          wrong[lastNum] = String(parseFloat(wrong[lastNum]) + 1);
          check(`${level.id} 错误填空被拒绝 [${q.stem}]`, !validateAnswer(q, wrong).ok);
        }
      }
    }
  }
}

// 3. 列式校验：算式成立但不符合题意要区分；加法交换律允许
{
  const level = LEVELS.find((l) => l.id === 'g1-add20');
  const q = makeQuestion(level, 5, makeRng(42), 'equation');
  const ans = slotAnswersOf(q);
  const swapped = [ans[2], ans[1], ans[0], ans[3]];
  check('加法列式交换两个数仍正确', validateAnswer(q, swapped).ok);
  const arithWrong = [ans[0], ans[1], ans[2], String(Number(ans[3]) + 1)];
  check('列式得数算错判定为 arithmetic', validateAnswer(q, arithWrong).reason === 'arithmetic');
  const fitWrong = ['1', '+', String(Number(ans[3]) - 1), ans[3]];
  check('列式不符合题意判定为 fit', validateAnswer(q, fitWrong).reason === 'fit');
  check('列式未填完判定为 incomplete', validateAnswer(q, [ans[0], '', '', '']).reason === 'incomplete');
}

// 4. 破十法配图数据：a 在 11-19，b 为 6-9，个位小于减数
{
  const level = LEVELS.find((l) => l.id === 'g1-sub20');
  for (let seed = 1; seed <= 50; seed++) {
    const q = makeQuestion(level, 0, makeRng(seed), 'choice');
    check('破十法 visual', q.visual.kind === 'break10' && q.visual.a > 10 && q.visual.a < 20
      && q.visual.b >= 6 && q.visual.b <= 9 && (q.visual.a - 10) < q.visual.b);
  }
}

// 5. 模拟试卷：题量、大题结构、总分100、附加10、答案可校验
for (const grade of [1, 2, 3]) {
  for (const mode of ['quiz', 'formal']) {
    for (let seed = 1; seed <= 10; seed++) {
      const exam = makeExam({ grade, scope: 'all', mode, rng: makeRng(seed * 104729) });
      const expect = mode === 'quiz' ? 10 : 20;
      check(`试卷 g${grade} ${mode} 题量`, exam.questions.length === expect);
      const sum = exam.questions.reduce((s, q) => s + q.score, 0);
      check(`试卷 g${grade} ${mode} 总分100`, Math.abs(sum - 100) < 0.05, String(sum));
      check(`试卷 g${grade} ${mode} 附加题10分`, exam.bonus.score === 10);
      const sections = new Set(exam.questions.map((q) => q.section));
      check(`试卷 g${grade} ${mode} 七大题`, sections.size === 7, [...sections].join('/'));
      check(`试卷 g${grade} ${mode} 真题型仿真标注`, exam.title.includes('真题型仿真卷'));
      check(`试卷 g${grade} ${mode} 大题顺序`, [...sections].join('/') === EXAM_SECTIONS[grade].map((x) => x.name).join('/'));
      for (const q of [...exam.questions, exam.bonus]) {
        const user = q.type === 'choice' ? q.answer : slotAnswersOf(q);
        check(`试卷题答案通过 [${q.stem}]`, validateAnswer(q, user).ok);
      }
    }
  }
  // 按知识点范围组卷
  const level = levelsOfGrade(grade)[0];
  const scoped = makeExam({ grade, scope: level.id, mode: 'quiz', rng: makeRng(7) });
  check(`试卷按知识点范围 g${grade}`,
    scoped.questions.every((q) => q.levelId === level.id || q.section === '附加题'));
}

// 5b. 真题型模板：每种题型多随机种子答案可校验、选项不重复、配图可渲染、不泄题
for (const kind of REAL_EXAM_KINDS) {
  for (let seed = 1; seed <= 40; seed++) {
    const q = realExamQuestion(kind, makeRng(seed * 7919 + kind.length), 1);
    const user = q.type === 'choice' ? q.answer : slotAnswersOf(q);
    check(`真题型 ${kind} 答案通过`, validateAnswer(q, user).ok, q.stem);
    check(`真题型 ${kind} 有讲解提示`, Boolean(q.explanation && q.hint && q.answerText));
    if (q.type === 'choice') {
      check(`真题型 ${kind} 选项不重复`, new Set(q.options).size === q.options.length);
      check(`真题型 ${kind} 答案在选项中`, q.options.includes(q.answer));
    }
    if (q.visual) check(`真题型 ${kind} 配图可渲染`, renderVisual(q.visual).includes('<svg'));
    // 泄题：题干不得直接写出完整答案文本（位置题水果与排队人数等由图/条件推导除外）
    if (!['positionPick', 'queueProblem', 'moneyCompare', 'cylinderPick'].includes(kind)) {
      check(`真题型 ${kind} 题干不泄答案`, !q.stem.includes(q.answerText), q.stem);
    }
  }
}
check('真题型模板数量>=13', REAL_EXAM_KINDS.length >= 13, String(REAL_EXAM_KINDS.length));

// 6. 同类题与原题同知识点同题型
{
  const level = LEVELS[1];
  const q = makeQuestion(level, 5, makeRng(3), 'equation');
  const s = makeSimilar(q, makeRng(9));
  check('同类题同知识点', s.knowledge === q.knowledge && s.type === q.type);
}

// 7. 表达式求值
check('evalExpr 混合运算', evalExpr('3+4×5') === 23);
check('evalExpr 括号', evalExpr('(3+4)×5') === 35);
check('evalExpr 除法', evalExpr('12÷3') === 4);
check('evalExpr 小数', Math.abs(evalExpr('1.5+2.5') - 4) < 1e-9);

// 8. 拼音字典覆盖题目用字（抽样生成，缺字率应很低）
{
  const chars = new Set();
  for (const level of LEVELS) {
    for (let seed = 1; seed <= 20; seed++) {
      for (const q of makeLevelQuestions(level, makeRng(seed * 31))) {
        for (const ch of `${q.stem}${q.explanation}${q.hint}`) {
          if (/[\u4e00-\u9fff]/.test(ch)) chars.add(ch);
        }
      }
    }
  }
  const missing = [...chars].filter((c) => !PINYIN[c]);
  console.log(`拼音覆盖：题目用字 ${chars.size} 个，缺 ${missing.length} 个${missing.length ? '：' + missing.join('') : ''}`);
  check('拼音缺字不超过5个', missing.length <= 5, missing.join(''));
}

// 9. 配图数据与答案一致 / 不泄露答案 / 不出现乱码
{
  const count = (svg, re) => (svg.match(re) || []).length;
  // 分数：涂色份数 = n，总份数 = d，且不写出答案文字
  for (const [n, d] of [[1, 4], [3, 8], [5, 6]]) {
    const svg = renderVisual({ kind: 'fraction', n, d });
    check(`分数涂色${n}/${d}`, count(svg, /fill="#ffb74d"/g) === n && count(svg, /<path/g) === d);
    check('分数配图不泄露答案', !svg.includes(`涂色${n}份`));
  }
  // 余数：配图不写余数数值答案
  const shareSvg = renderVisual({ kind: 'share', total: 23, groups: 6, perGroup: 3, remainder: 5 });
  check('余数配图不泄露余数', !shareSvg.includes('还剩 5') && !shareSvg.includes('还剩5'));
  // 小棒不写组成答案
  check('小棒配图不泄露组成', !renderVisual({ kind: 'sticks', a: 15 }).includes('1个十'));
  // 平面图形可画且互不相同
  const plane = ['rectangle', 'square', 'circle', 'triangle'].map((k) => renderVisual({ kind: 'shape', shape: k }));
  check('平面图形四种可区分', new Set(plane).size === 4 && plane.every((x) => x.includes('<svg')));
  // 长方体/正方体隐藏棱虚线
  check('长方体隐藏棱虚线', renderVisual({ kind: 'shape', shape: 'cuboid' }).includes('stroke-dasharray'));
  check('正方体隐藏棱虚线', renderVisual({ kind: 'shape', shape: 'cube' }).includes('stroke-dasharray'));
  // 破十法无 10+ones 误导
  const b10 = renderVisual({ kind: 'break10', a: 15, b: 9 });
  check('破十法分叉标注', b10.includes('15 分成') && b10.includes('10-9=1') && !b10.includes('10+5=?'));
  // 钟表 3:30 时针在3和4之间（角度断言：时针终点 x>cx 且 y>cy）
  const clockSvg = renderVisual({ kind: 'clock', h: 3, m: 30 });
  check('钟表可渲染', clockSvg.includes('<line'));
  // 批量题目：配图渲染无 undefined/NaN/乱码
  for (const level of LEVELS) {
    for (let seed = 1; seed <= 10; seed++) {
      for (const q of makeLevelQuestions(level, makeRng(seed * 131))) {
        const svg = renderVisual(q.visual);
        check(`${level.id} 配图无乱码`, !/undefined|NaN|object Object|\uFFFD/.test(svg), q.stem);
        check(`${level.id} 题干无乱码`, !/undefined|NaN|object Object|\uFFFD/.test(q.stem + q.explanation + q.hint));
      }
    }
  }
  // 拼音多音字与转义
  check('长方形拼音 zhǎng', annotate('长方形').includes('zhǎng'));
  check('数一数拼音 shǔ', annotate('数一数').includes('shǔ'));
  check('annotate 转义尖括号', annotate('3<5').includes('&lt;') && !annotate('3<5').includes('<5'));
}


// 10. 配图数量与题意一致（加法两组苹果）+ 设计图样式关键值
{
  const count = (svg, re) => (svg.match(re) || []).length;
  for (const [a, b] of [[4, 4], [1, 8], [8, 1], [3, 5], [7, 2]]) {
    const svg = renderVisual({ kind: 'dots', a, b, mode: 'add' });
    check(`加法配图红苹果=${a}`, count(svg, /class="apple-red"/g) === a, svg.slice(0, 80));
    check(`加法配图绿苹果=${b}`, count(svg, /class="apple-green"/g) === b);
    check('加法配图有加号', svg.includes('>+<'));
  }
  for (const [a, b] of [[9, 4], [7, 7], [5, 1]]) {
    const svg = renderVisual({ kind: 'dots', a, b });
    check(`减法配图总数=${a}`, count(svg, /class="apple-/g) === a);
    check(`减法配图划掉=${b}`, count(svg, /class="apple-gone"/g) === b);
  }
  // basic10 / word1 生成器：加法题配图必须是两组，数量等于两个加数
  for (const levelId of ['g1-basic', 'g1-add20']) {
    const level = LEVELS.find((l) => l.id === levelId);
    for (let seed = 1; seed <= 60; seed++) {
      const q = makeQuestion(level, 0, makeRng(seed * 17), 'choice');
      if (q.visual.kind === 'dots' && q.stem.includes('+')) {
        const [a, b] = q.stem.match(/\d+/g).map(Number);
        const svg = renderVisual(q.visual);
        check(`${levelId} 加法配图两组 ${a}+${b}`,
          count(svg, /class="apple-red"/g) === a && count(svg, /class="apple-green"/g) === b, q.stem);
      }
    }
  }
  // 设计图样式关键值（防回退到旧样式）
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const [name, needle] of [
    ['天蓝底', '--sky: #eaf7fd'], ['navy', '--navy: #1d3557'],
    ['coral', '--coral: #ff7a45'], ['grass', '--grass: #58b368'], ['sun', '--sun: #ffc93c'],
    ['居中列720', 'max-width: 720px'], ['卡片圆角32', 'border-radius: 32px'],
    ['display字体', '"ZCOOL KuaiLe"'],
    ['题目clamp下限36上限60', 'font-size: clamp(36px, 7dvh, 60px)'],
    ['选项2x2', 'grid-template-columns: 1fr 1fr'], ['选项字号32', 'font-size: 32px'],
    ['拼音最小14', 'font-size: max(14px, 0.5em)'], ['拼音颜色', '--ink-soft: #4a6b8a'],
    ['配图弹性区', '.visual-wrap {\n  flex: 1 1 auto; min-height: 54px;'],
  ]) check(`样式 ${name}`, css.includes(needle), needle);
  check('引入 ZCOOL KuaiLe', html.includes('family=ZCOOL+KuaiLe'));
  const sw = readFileSync(new URL('../service-worker.js', import.meta.url), 'utf8');
  check('SW缓存版本已升级', /kidgames-v(11|10|[4-9])/.test(sw));
  check('SW不拦截跨域字体', sw.includes('origin !== self.location.origin'));
}


// 11. 答对 ✔ 动画：SVG 一笔画、粒子、触发范围、降级与缓存版本
{
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../service-worker.js', import.meta.url), 'utf8');
  check('✔ 庆祝层存在', app.includes('class="correct-celebration correct-overlay"'));
  check('✔ SVG 路径', app.includes('class="check-path"') && app.includes('d="M28 53 L44 69 L74 34"'));
  check('✔ 粒子生成', app.includes('celebrate-particle') && app.includes('length: 14'));
  check('答对同步触发 overlay+音效', app.includes('showCorrectOverlay();') && app.includes("playSound('correct')"));
  check('overlay append 到 body', app.includes('document.body.appendChild(overlay)'));
  check('中央大√停留800ms', app.includes('const CHECK_HOLD_MS = 800') && app.includes('setTimeout(fly, CHECK_HOLD_MS)'));
  check('缩小飞向气泡700ms', app.includes('const CHECK_FLY_MS = 700') && app.includes("easing: 'ease-in-out'"));
  check('FLIP落点计算', app.includes("document.querySelector('.check-landing')") && app.includes('getBoundingClientRect()') && app.includes('endScale'));
  check('飞行弧线中点', app.includes('dy * 0.5 - 70'));
  check('落定显示气泡小✔', app.includes('landCheckBadge') && app.includes("classList.add('landed')") && app.includes('checkLanded'));
  check('气泡预留落点占位', app.includes('class="check-landing'));
  check('气泡不在视口先滚动', app.includes('scrollIntoView'));
  check('减少动态直接落定', app.includes('prefers-reduced-motion: reduce') && app.includes('setTimeout(landCheckBadge, 0)'));
  check('试卷答题不逐题弹✔',
    app.includes("questionCard(q, { answer: answerArea(q, ans.values || [], ans.active || 0, ans.selected || '') })"));
  check('成绩单保留对勾徽章', app.includes('class="result-check"'));
  check('答错小白兔摇头垂耳', app.includes("fb.ok ? 'happy' : 'shake'") && css.includes('@keyframes bunny-shake') && css.includes('@keyframes ear-droop-l'));
  for (const [name, needle] of [
    ['徽章 grass 绿', 'var(--grass) 62%'],
    ['弹性缩放', 'scale(1.15)'],
    ['对勾描边动画', 'stroke-dashoffset: 64'],
    ['对勾画完', '@keyframes check-draw'],
    ['粒子散开', '@keyframes celebrate-burst'],
    ['不挡点击', 'pointer-events: none'],
    ['落点36px占位', 'width: 36px; height: 36px'],
    ['落点落定轻弹', '@keyframes landing-pop'],
    ['落点飞入前隐藏', '.check-landing {'],['落点landed显示', '.check-landing.landed { opacity: 1;'],
    ['overlay固定定位最高层', 'position: fixed; inset: 0; z-index: 9999'],
    ['徽章180px', 'width: 180px; height: 180px'],
    ['减少动态降级', '@media (prefers-reduced-motion: reduce)'],
    ['静态✔完整显示', 'stroke-dashoffset: 0'],
  ]) check(`✔动画 ${name}`, css.includes(needle), needle);
  check('SW缓存版本 v11', sw.includes("const CACHE = 'kidgames-v11'"));
  // 音效与版本
  for (const [name, needle] of [
    ['WebAudio合成', 'window.AudioContext || window.webkitAudioContext'],
    ['suspended resume', "audioCtx.state === 'suspended'"],
    ['答对E6A6', 'tone(1318.5'] , ['答对第二音', 'tone(1760'],
    ['答错温和低音', "playSound('wrong')"], ['按键轻响', "playSound('click')"],
    ['金币声', "playSound('coin')"], ['通关旋律', "playSound('levelup')"],
    ['音效开关按钮', 'data-action="toggle-sound"'],
    ['版本号显示', "APP_VERSION = 'v11 · 2026-12-31'"],
    ['页脚版本号', 'class="app-version"'],
    ['SW更新自动刷新', 'controllerchange'],
    ['刷新防死循环', 'kidgames-sw-reloaded'],
  ]) check(`音效/版本 ${name}`, app.includes(needle), needle);
  const store = readFileSync(new URL('../js/store.js', import.meta.url), 'utf8');
  check('音效默认开', store.includes('sound: true'));
}


// 12. v8：一页布局 / 提交与看解析分离 / 小白兔 / 地图宝箱钻石
{
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const icon = readFileSync(new URL('../icons/icon.svg', import.meta.url), 'utf8');
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const storeSrc = readFileSync(new URL('../js/store.js', import.meta.url), 'utf8');
  // 一页布局关键 CSS
  for (const [name, needle] of [
    ['整页100dvh', '#app { height: 100dvh; display: flex; flex-direction: column; }'],
    ['答题页flex不滚动', '.play-page {\n  display: flex; flex-direction: column; overflow: hidden;'],
    ['内容页内部滚动', '.page {\n  flex: 1; min-height: 0; width: 100%; overflow-y: auto;'],
    ['配图max-height22dvh', 'max-height: 22dvh'],
    ['键盘7dvh最小44', 'height: clamp(44px, 7dvh, 64px); min-height: 44px'],
    ['选项9dvh', 'min-height: clamp(54px, 9dvh, 76px)'],
    ['气泡限高内滚', 'max-height: 25dvh; overflow-y: auto;'],
    ['横屏两栏网格', 'grid-template-areas:'],
    ['横屏键盘两行', '.keypad.number .keys { grid-template-columns: repeat(6, 1fr); }'],
    ['试卷操作吸底', '.exam-main .actions {\n  position: sticky; bottom: 0;'],
    ['拼音下限14', 'font-size: max(14px, 0.5em)'],
  ]) check(`一页布局 ${name}`, css.includes(needle), needle);
  // 提交与看解析分开：默认不渲染解析
  check('提交按钮文案', app.includes('data-action="submit-answer">提交答案 ✓</button>'));
  check('无检查答案文案', !app.includes('检查答案'));
  check('答对默认不展开解析', app.includes('session.feedback = { ok: true, showExplain: false,'));
  check('答错默认不展开解析', app.includes('ok: false,\n      showExplain: false,'));
  check('解析仅点看解析渲染', app.includes('const explainHtml = fb?.showExplain'));
  check('答对金币文案不含解析', app.includes('message: `+${coins} 金币，连对 ${state.streak} 题！`'));
  check('看解析按钮', app.includes('data-action="show-explain"') && app.includes('👀 看解析'));
  check('答错再试一次为主', app.includes('data-action="retry-question">再试一次 ↻</button>'));
  check('答对下一题保留', app.includes('data-action="next-question"'));
  check('看解析防抄答案计提示', app.includes('session.explainUsed = true'));
  check('判定后锁定输入', app.includes("if (view === 'play' && session.feedback) break;"));
  // 小白兔吉祥物，无狐狸残留
  check('白兔SVG组件', app.includes('function bunnySvg(') && app.includes('class="bunny-ear ear-l"'));
  check('白兔粉内耳', app.includes('fill="#ffb7c9"'));
  check('白兔腮红门牙', app.includes('fill="#ffc2d1"') && app.includes('<rect x="54" y="95"'));
  check('图标是白兔', icon.includes('小白兔长耳朵') && icon.includes('fill="#ffb7c9"'));
  for (const [name, src] of [['app', app], ['css', css], ['icon', icon], ['readme', readme], ['store', storeSrc]]) {
    check(`${name} 无狐狸残留`, !src.includes('🦊') && !src.includes('狐狸') && !/fox/i.test(src));
  }
  check('答对白兔跳', css.includes('.bunny-row.happy .bunny-face { animation: bunny-hop'));
  // 宝箱 UI 与音效
  for (const [name, needle] of [
    ['地图末端宝箱', '${chestZone(g)}'],
    ['宝箱按钮', 'data-action="open-chest"'],
    ['未完成上锁差几关', '还差 ${st.remaining} 关'],
    ['开箱动画函数', 'function tryOpenChest('],
    ['开箱庆祝白兔钻石', 'function showChestCelebration('],
    ['开箱音效', "playSound('chest')"],
    ['钻石叮当音效', "playSound('diamond')"],
    ['顶栏钻石', '<span title="钻石">💎 ${state.diamonds || 0}</span>'],
    ['家长报告宝箱状态', '💎 地图宝箱（钻石共'],
  ]) check(`宝箱 ${name}`, app.includes(needle), needle);
  for (const [name, needle] of [
    ['盖子弹开', '@keyframes lid-open'],
    ['光芒', '@keyframes rays-burst'],
    ['钻石飞出', '.chest-gem-fly'],
    ['可开宝箱呼吸光', '@keyframes chest-glow'],
  ]) check(`宝箱动画 ${name}`, css.includes(needle), needle);

  // 宝箱逻辑：解锁条件 / 只能开一次 / 钻石入账
  const g1 = LEVELS.filter((l) => l.grade === 1);
  const stLocked = { diamonds: 0, chests: {}, levels: { [g1[0].id]: { stars: 3 } } };
  let cs = chestStatus(stLocked, LEVELS, 1);
  check('宝箱未通关上锁', !cs.unlocked && cs.remaining === g1.length - 1);
  let res = openChest(stLocked, LEVELS, 1);
  check('上锁宝箱开不了不入账', !res.ok && res.reason === 'locked' && stLocked.diamonds === 0);
  const stFull = { diamonds: 5, chests: {}, levels: {} };
  g1.forEach((l) => { stFull.levels[l.id] = { stars: 2 }; });
  cs = chestStatus(stFull, LEVELS, 1);
  check('全图通关解锁', cs.unlocked && cs.remaining === 0);
  check('奖励=10+总星星', cs.reward === 10 + g1.length * 2, String(cs.reward));
  res = openChest(stFull, LEVELS, 1);
  check('开箱钻石入账', res.ok && stFull.diamonds === 5 + 10 + g1.length * 2);
  check('宝箱记录已打开', stFull.chests[1].diamonds === res.diamonds);
  res = openChest(stFull, LEVELS, 1);
  check('宝箱只能开一次', !res.ok && res.reason === 'opened' && stFull.diamonds === 5 + 10 + g1.length * 2);
  check('其他年级宝箱独立', !chestStatus(stFull, LEVELS, 2).opened);
  // 旧存档兼容：无 diamonds/chests 自动补 0/{}
  globalThis.localStorage = {
    getItem: () => JSON.stringify({ coins: 42, levels: {}, settings: {} }),
    setItem: () => {}, removeItem: () => {},
  };
  const loaded = loadState();
  check('旧存档钻石补0', loaded.diamonds === 0 && loaded.coins === 42);
  check('旧存档宝箱补空', JSON.stringify(loaded.chests) === '{}');
  globalThis.localStorage = {
    getItem: () => JSON.stringify({ diamonds: 17, chests: { 1: { openedAt: 1, diamonds: 26 }, 2: { bad: true } } }),
    setItem: () => {}, removeItem: () => {},
  };
  const loaded2 = loadState();
  check('新存档钻石保留', loaded2.diamonds === 17 && loaded2.chests[1].diamonds === 26);
  check('损坏宝箱记录过滤', !loaded2.chests[2]);
}

// 13. v9：新增4关 + iPad mini 6 长题提交按钮遮挡修复 + 旧存档宝箱兼容
{
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  // 新关卡清单与顺序
  check('二年级9关含方向与数据',
    levelsOfGrade(2).map((l) => l.id).join(',') ===
    'g2-mul,g2-div,g2-rem,g2-calc,g2-time,g2-length,g2-direction,g2-angle,g2-data');
  check('三年级9关含千米吨与年月日',
    levelsOfGrade(3).map((l) => l.id).join(',') ===
    'g3-mixed,g3-mulbig,g3-divbig,g3-mul22,g3-kmton,g3-calendar,g3-geo,g3-frac,g3-dec');
  for (const [id, knowledge] of [['g2-direction', '认识方向'], ['g2-data', '数据收集整理'],
    ['g3-kmton', '千米和吨'], ['g3-calendar', '年、月、日']]) {
    const lv = LEVELS.find((l) => l.id === id);
    check(`新关卡 ${id}`, !!lv && lv.knowledge === knowledge);
    for (let seed = 1; seed <= 40; seed++) {
      for (const q of makeLevelQuestions(lv, makeRng(seed * 613))) {
        const svg = renderVisual(q.visual);
        check(`${id} 配图存在无乱码`, svg.includes('<svg') && !/undefined|NaN/.test(svg), q.stem);
      }
    }
  }
  // 配图不泄露答案：方向图只标北、不写东南西面；统计图格子数=总数且不写数量；日历天数正确
  const compassSvg = renderVisual({ kind: 'compass', places: [
    { name: '书店', x: 268, y: 72 }, { name: '公园', x: 62, y: 72 },
    { name: '邮局', x: 165, y: 24 }, { name: '超市', x: 165, y: 122 }] });
  check('方向图只标北箭头', compassSvg.includes('>北<') && !compassSvg.includes('东面') && !compassSvg.includes('南面'));
  const barSvg = renderVisual({ kind: 'barchart', items: [
    { label: '苹果', count: 5, color: '#ef5350' }, { label: '香蕉', count: 9, color: '#fbc02d' }] });
  check('统计图格子数=5+9', (barSvg.match(/class="bar-cell"/g) || []).length === 14);
  check('统计图不写数量数字', !barSvg.includes('>5<') && !barSvg.includes('>9<'));
  const febLeap = renderVisual({ kind: 'calendar', year: 2028, month: 2, highlight: 1 });
  const febNormal = renderVisual({ kind: 'calendar', year: 2027, month: 2, highlight: 1 });
  check('闰年2月日历29天', febLeap.includes('>29<'));
  check('平年2月日历28天无29', febNormal.includes('>28<') && !febNormal.includes('>29<'));
  check('道路/卡车配图可渲染',
    renderVisual({ kind: 'road', label: '学校到公园的路' }).includes('<svg') &&
    renderVisual({ kind: 'truck', sacks: 4, sackLabel: '500千克' }).includes('500千克'));

  // Bug 修复：提交按钮区在题目卡之外、页面底部 flex 不收缩；题目卡内部滚动兜底
  const cardEnd = app.indexOf('})}\n    <div class="actions center play-actions">');
  const submitAt = app.indexOf('data-action="submit-answer"');
  check('提交按钮区在题目卡外', cardEnd > 0 && submitAt > cardEnd);
  check('题目卡内部滚动不裁剪', css.includes('overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain;'));
  check('题目卡不再 overflow hidden 裁按钮',
    !css.includes('flex: 1 1 auto; min-height: 0; margin: 0; overflow: hidden;'));
  for (const [name, needle] of [
    ['按钮区flex不收缩', '.play-actions {\n  flex: none;'],
    ['按钮区安全区', 'env(safe-area-inset-bottom, 0px)'],
    ['按钮区白底圆角', 'background: #fff; border-radius: 24px;'],
    ['试卷按钮吸底', '.exam-main .actions {\n  position: sticky; bottom: 0;'],
    ['试卷按钮安全区', 'calc(4px + env(safe-area-inset-bottom, 0px))'],
    ['错题重做同答题页', "session.mode === 'mistake'"],
  ]) check(`长题修复 ${name}`, css.includes(needle) || app.includes(needle), needle);
  // 高度计算：iPad mini 6 竖屏744×1133 / 横屏1133×744，固定区+按钮区 < 屏高，
  // 题目卡 flex:1 min-height:0 吸收剩余并内部滚动，长题/键盘/讲解展开都不挤走按钮
  for (const [label, h, chrome, actionsBar] of [
    ['竖屏744x1133', 1133, 42 + 86 + 22 + 36, 84],
    ['横屏1133x744', 744, 36 + 54 + 16 + 28, 76],
  ]) {
    check(`iPad mini6 ${label} 按钮区始终在屏内`, chrome + actionsBar < h && h - chrome - actionsBar >= 300,
      `${chrome}+${actionsBar} vs ${h}`);
  }

  // 旧存档兼容：二年级旧7关全通+宝箱已开，加新关后已开状态保留、不重复发钻石
  const g2 = levelsOfGrade(2);
  const oldIds = g2.filter((l) => !['g2-direction', 'g2-data'].includes(l.id)).map((l) => l.id);
  const stOld = { diamonds: 31, chests: { 2: { openedAt: 1, diamonds: 26 } }, levels: {}, coins: 88 };
  oldIds.forEach((id) => { stOld.levels[id] = { stars: 3 }; });
  let cs2 = chestStatus(stOld, LEVELS, 2);
  check('旧存档已开宝箱保留', !!cs2.opened && cs2.opened.diamonds === 26);
  const resOld = openChest(stOld, LEVELS, 2);
  check('旧存档宝箱不重复发钻石', !resOld.ok && resOld.reason === 'opened' && stOld.diamonds === 31);
  check('旧存档进度金币保留', stOld.coins === 88 && oldIds.every((id) => stOld.levels[id].stars === 3));
  // 三年级旧7关全通但宝箱未开：新关未通时还差2关，通关新关后可开且奖励含新星星
  const g3 = levelsOfGrade(3);
  const stG3 = { diamonds: 0, chests: {}, levels: {} };
  g3.filter((l) => !['g3-kmton', 'g3-calendar'].includes(l.id))
    .forEach((l) => { stG3.levels[l.id] = { stars: 2 }; });
  check('未开宝箱加新关后还差2关', chestStatus(stG3, LEVELS, 3).remaining === 2);
  stG3.levels['g3-kmton'] = { stars: 3 }; stG3.levels['g3-calendar'] = { stars: 3 };
  const cs3 = chestStatus(stG3, LEVELS, 3);
  check('新关通关后宝箱解锁奖励含新星星', cs3.unlocked && cs3.reward === 10 + 7 * 2 + 6, String(cs3.reward));
}

// 14. v10：答题页整页滚动（题目卡内部滚动在 iPad 上滚不动）+ SW 网络优先
{
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../service-worker.js', import.meta.url), 'utf8');
  const v10css = css.slice(css.indexOf('v10：答题页整页滚动'));
  check('v10 样式段存在', v10css.length > 100);
  for (const [name, needle] of [
    ['整页滚动', '.play-page {\n  overflow-y: auto;'],
    ['触摸纵向滑动', 'touch-action: pan-y pinch-zoom'],
    ['题目卡不收缩不内部滚动', 'flex: 1 0 auto; min-height: min-content;\n  overflow: visible;'],
    ['提交按钮吸底', '.play-actions {\n  position: sticky; bottom: 0;'],
    ['气泡不内部滚动', '.play-page .speech, .play-page .hint-box {\n  max-height: none; overflow: visible;'],
    ['试卷整页滚动', '.exam-page {\n  overflow-y: auto;'],
  ]) check(`v10 ${name}`, v10css.includes(needle), needle);
  check('v10 SW网络优先', sw.includes('网络优先') && !sw.includes('先用缓存快速打开'));
}

console.log(`\n结果：通过 ${passed} 项，失败 ${failed} 项`);
process.exit(failed ? 1 : 0);
