(() => {
  const THEME_KEY = 'study-theme-v1';
  const STATE_KEY = 'study-state-v1';
  const ORDER = ['light', 'sepia', 'dark'];
  const LABELS = { light: '主题：宣纸', sepia: '主题：护眼', dark: '主题：深色' };
  const root = document.documentElement;

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  const getStore = (k) => {
    try { return localStorage.getItem(k); } catch (_) { return null; }
  };
  const setStore = (k, v) => {
    try { localStorage.setItem(k, v); } catch (_) {}
  };

  const getTheme = () => {
    const t = root.dataset.theme || getStore(THEME_KEY);
    if (t === 'light' || t === 'sepia' || t === 'dark') return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };

  const btn = document.getElementById('home-theme-btn');
  const renderThemeBtn = () => {
    if (!btn) return;
    btn.textContent = LABELS[getTheme()] || '切换主题';
  };

  if (btn) {
    renderThemeBtn();
    btn.addEventListener('click', () => {
      const cur = getTheme();
      const next = ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length];
      root.dataset.theme = next;
      setStore(THEME_KEY, next);
      renderThemeBtn();
    });
  }

  let state = { done: {}, starred: {}, last: {}, notes: {} };
  try {
    const raw = getStore(STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state.done = parsed.done || {};
        state.starred = parsed.starred || {};
        state.last = parsed.last || {};
        state.notes = parsed.notes || {};
      }
    }
    if (!state.last.physics) {
      const oldPhys = getStore('physics-last');
      if (oldPhys && /^[a-zA-Z0-9._-]+\.html$/.test(oldPhys)) {
        state.last.physics = { file: oldPhys, title: oldPhys.replace('.html', '') };
      }
    }
    if (!state.last.probability) {
      const oldProb = getStore('probability-last-chapter-v1');
      if (/^[1-8]$/.test(oldProb || '')) {
        state.last.probability = { file: `chapter${oldProb}.html`, title: `第 ${oldProb} 章` };
      }
    }
  } catch (_) {}

  const doneKeys = Object.keys(state.done);
  const physDone = doneKeys.filter((k) => /^phys:\d+\.\d+\.html$/.test(k)).length;
  const physExDone = doneKeys.filter((k) => /^phys:ex:\d+:exercise-\d+$/.test(k)).length;
  const probDone = doneKeys.filter((k) => /^prob:chapter[1-8]\.html$/.test(k)).length;
  const probExDone = doneKeys.filter((k) => /^prob:ex:\d+:exercise-\d+$/.test(k)).length;
  const coaDone = doneKeys.filter((k) => /^coa:chapter(?:[1-9]|10)\.html$/.test(k)).length;
  const coaExDone = doneKeys.filter((k) => /^coa:ex:\d+:exercise-\d+$/.test(k)).length;
  const dsaDone = doneKeys.filter((k) => /^dsa:chapter[1-9]\.html$/.test(k)).length;
  const dsaExDone = doneKeys.filter((k) => /^dsa:ex:\d+:exercise-\d+$/.test(k)).length;
  const dmDone = doneKeys.filter((k) => /^dm:chapter[1-8]\.html$/.test(k)).length;
  const dmExDone = doneKeys.filter((k) => /^dm:ex:\d+:exercise-\d+$/.test(k)).length;
  const pyDone = doneKeys.filter((k) => /^py:chapter(?:[1-9]|10)\.html$/.test(k)).length;
  const pyExDone = doneKeys.filter((k) => /^py:ex:\d+:exercise-\d+$/.test(k)).length;

  const renderCardMeta = (el, doneCount, total, unit, exDone, exTotal, lastInfo, basePath) => {
    if (!el) return;
    const parts = [];
    if (doneCount > 0 || exDone > 0) {
      parts.push(`讲义 ${doneCount}/${total} ${unit} · 习题 ${exDone}/${exTotal} 题`);
    }
    if (lastInfo && lastInfo.file) {
      parts.push(`上次：${lastInfo.title || lastInfo.file}`);
    }
    if (!parts.length) return;
    el.hidden = false;
    el.textContent = '';
    const text = document.createElement('span');
    text.textContent = parts.join(' | ');
    el.append(text);
    if (lastInfo && lastInfo.file) {
      const quick = document.createElement('a');
      quick.className = 'course-resume';
      quick.href = basePath + lastInfo.file;
      quick.textContent = '直达上次 →';
      el.append(quick);
    }
  };

  renderCardMeta(
    document.querySelector('[data-course-meta="physics"]'),
    physDone, 74, '节', physExDone, 239,
    state.last.physics, '/university-physics-study/'
  );
  renderCardMeta(
    document.querySelector('[data-course-meta="probability"]'),
    probDone, 8, '章', probExDone, 133,
    state.last.probability, '/university-physics-study/probability/'
  );
  renderCardMeta(
    document.querySelector('[data-course-meta="coa"]'),
    coaDone, 10, '章', coaExDone, 48,
    state.last.coa, '/university-physics-study/coa/'
  );
  renderCardMeta(
    document.querySelector('[data-course-meta="dsa"]'),
    dsaDone, 9, '章', dsaExDone, 77,
    state.last.dsa, '/university-physics-study/dsa/'
  );
  renderCardMeta(
    document.querySelector('[data-course-meta="dm"]'),
    dmDone, 8, '章', dmExDone, 56,
    state.last.dm, '/university-physics-study/dm/'
  );
  renderCardMeta(
    document.querySelector('[data-course-meta="python"]'),
    pyDone, 10, '章', pyExDone, 71,
    state.last.python, '/university-physics-study/python/'
  );

  const starCount = Object.keys(state.starred || {}).length;
  const noteCount = Object.values(state.notes || {}).filter((n) => n && n.text && n.text.trim()).length;
  const hint = document.getElementById('home-starred-hint');
  if (hint && (starCount > 0 || noteCount > 0)) {
    hint.hidden = false;
    const chunks = [];
    if (starCount > 0) chunks.push(`${starCount} 条标星待复习`);
    if (noteCount > 0) chunks.push(`${noteCount} 条学习与错题笔记`);
    hint.textContent = `当前共有 ${chunks.join('、')}，可在对应课程首页顶部展开查看。`;
  }
})();
