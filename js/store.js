// 本地数据持久化（localStorage）：进度、金币、徽章、错题、试卷成绩。
const KEY = 'kidgames-v1';

export const BADGES = [
  { id: 'first-clear', name: '初次通关', icon: '🌟', desc: '第一次通关任意关卡' },
  { id: 'streak-5', name: '连对小达人', icon: '🔥', desc: '连续答对5题' },
  { id: 'streak-10', name: '连对小明星', icon: '💫', desc: '连续答对10题' },
  { id: 'coins-100', name: '金币收藏家', icon: '💰', desc: '累计获得100金币' },
  { id: 'coins-500', name: '金币小富翁', icon: '💰', desc: '累计获得500金币' },
  { id: 'stars-10', name: '星星收集者', icon: '⭐', desc: '累计获得10颗星' },
  { id: 'stars-30', name: '星星大王', icon: '👑', desc: '累计获得30颗星' },
  { id: 'grade1-clear', name: '数字森林探险家', icon: '🌲', desc: '通关一年级全部关卡' },
  { id: 'grade2-clear', name: '小镇集市小能手', icon: '🏠', desc: '通关二年级全部关卡' },
  { id: 'grade3-clear', name: '星球探险家', icon: '🚀', desc: '通关三年级全部关卡' },
  { id: 'fix-1', name: '订正小能手', icon: '✎', desc: '在错题本订正1道错题' },
  { id: 'fix-10', name: '错题克星', icon: '🏅', desc: '在错题本订正10道错题' },
  { id: 'exam-1', name: '考试初体验', icon: '📝', desc: '完成第一套模拟试卷' },
  { id: 'exam-90', name: '考试小明星', icon: '🏆', desc: '模拟试卷得分90分以上' },
  { id: 'checkin-3', name: '坚持打卡', icon: '📅', desc: '连续打卡3天' },
  { id: 'checkin-7', name: '一周全勤', icon: '🏅', desc: '连续打卡7天' },
];

const defaultState = () => ({
  coins: 0,
  totalCoinsEarned: 0,
  stars: 0,
  streak: 0,
  bestStreak: 0,
  levels: {},          // levelId -> { stars, plays }
  badges: [],          // badge id 数组
  checkin: { last: '', streak: 0 },
  mistakes: [],        // { id, question, userAnswer, status, count, createdAt, updatedAt }
  exams: [],           // { id, title, grade, mode, score, bonusScore, total, correct, useSec, date }
  mastery: {},         // knowledge -> { right, total }
  fixedCount: 0,
  settings: { pinyin: true, countdown: true, sound: true },
});

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const state = { ...base, ...parsed };
    for (const k of ['coins', 'totalCoinsEarned', 'stars', 'streak', 'bestStreak', 'fixedCount']) {
      state[k] = num(state[k]);
    }
    state.levels = parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {};
    state.mastery = parsed.mastery && typeof parsed.mastery === 'object' ? parsed.mastery : {};
    state.badges = Array.isArray(parsed.badges) ? parsed.badges : [];
    state.mistakes = Array.isArray(parsed.mistakes)
      ? parsed.mistakes.filter((m) => m && m.question && m.question.stem) : [];
    state.exams = Array.isArray(parsed.exams)
      ? parsed.exams.filter((e) => e && Number.isFinite(Number(e.score))) : [];
    state.checkin = { ...base.checkin, ...(parsed.checkin || {}) };
    state.checkin.streak = num(state.checkin.streak);
    state.settings = { ...base.settings, ...(parsed.settings || {}) };
    return state;
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 存储满时静默 */ }
}

export function resetState() {
  localStorage.removeItem(KEY);
  return defaultState();
}

// 每日打卡：返回是否新打卡
export function doCheckin(state) {
  const today = new Date();
  const key = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  if (state.checkin.last === key) return false;
  const yesterday = new Date(today.getTime() - 86400000);
  const yKey = `${yesterday.getFullYear()}-${yesterday.getMonth() + 1}-${yesterday.getDate()}`;
  state.checkin.streak = state.checkin.last === yKey ? state.checkin.streak + 1 : 1;
  state.checkin.last = key;
  return true;
}

// 检查并解锁徽章，返回新解锁的徽章数组
export function checkBadges(state, levels) {
  const has = (id) => state.badges.includes(id);
  const cleared = (g) => levels.filter((l) => l.grade === g)
    .every((l) => (state.levels[l.id]?.stars || 0) > 0);
  const cond = {
    'first-clear': Object.values(state.levels).some((l) => l.stars > 0),
    'streak-5': state.bestStreak >= 5,
    'streak-10': state.bestStreak >= 10,
    'coins-100': state.totalCoinsEarned >= 100,
    'coins-500': state.totalCoinsEarned >= 500,
    'stars-10': state.stars >= 10,
    'stars-30': state.stars >= 30,
    'grade1-clear': cleared(1),
    'grade2-clear': cleared(2),
    'grade3-clear': cleared(3),
    'fix-1': state.fixedCount >= 1,
    'fix-10': state.fixedCount >= 10,
    'exam-1': state.exams.length >= 1,
    'exam-90': state.exams.some((e) => e.score >= 90),
    'checkin-3': state.checkin.streak >= 3,
    'checkin-7': state.checkin.streak >= 7,
  };
  const fresh = [];
  for (const b of BADGES) {
    if (!has(b.id) && cond[b.id]) {
      state.badges.push(b.id);
      fresh.push(b);
    }
  }
  return fresh;
}

export function titleOf(stars) {
  if (stars >= 45) return '数学小博士';
  if (stars >= 30) return '算术小明星';
  if (stars >= 18) return '计算小能手';
  if (stars >= 9) return '数字小探险家';
  if (stars >= 3) return '数学小萌新';
  return '刚出发的小狐狸';
}
