// KidGames 题目引擎自测：node tests/run.mjs
import {
  LEVELS, levelsOfGrade, makeRng, makeLevelQuestions, makeQuestion,
  makeExam, makeSimilar, validateAnswer, slotAnswersOf, slotTypesOf, evalExpr,
} from '../js/questions.js';
import { PINYIN } from '../js/pinyin.js';

let passed = 0;
let failed = 0;
function check(name, cond, extra = '') {
  if (cond) { passed++; }
  else { failed++; console.error(`✗ ${name} ${extra}`); }
}

// 1. 关卡覆盖：全册22关，一年级8关（原型顺序）、二/三年级各7关
check('全册22关', LEVELS.length === 22, String(LEVELS.length));
check('一年级8关', levelsOfGrade(1).length === 8);
check('二年级7关', levelsOfGrade(2).length === 7);
check('三年级7关', levelsOfGrade(3).length === 7);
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
      check(`试卷 g${grade} ${mode} 大题数`, sections.size === 6, [...sections].join('/'));
      if (grade === 3) check('三年级含判断题', sections.has('判断题'));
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

console.log(`\n结果：通过 ${passed} 项，失败 ${failed} 项`);
process.exit(failed ? 1 : 0);
