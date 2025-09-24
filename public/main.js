const PROBLEMS = Array.isArray(window.PROBLEMS) ? window.PROBLEMS : [];

const $ = (id) => document.getElementById(id);
const els = {
  code: $('code'),
  input: $('input'),
  timeout: $('timeout'),
  run: $('run'),
  submit: $('submit'),
  result: $('result'),
  content: $('problem-content'),
  difficulty: $('problem-difficulty'),
  problemId: $('problem-id'),
  title: $('problem-title'),
  time: $('problem-time'),
  memory: $('problem-memory'),
  list: $('problem-list'),
  openDrawer: $('open-problems'),
  closeDrawer: $('close-drawer'),
  drawer: $('problem-drawer'),
  backdrop: $('drawer-backdrop'),
};

const state = {
  current: null,
  tests: [],
  code: new Map(),
  input: new Map(),
  busy: false,
};

const DIFFICULTY_LABELS = {
  easy: 'Хялбар',
  medium: 'Дундаж',
  hard: 'Хэцүү',
};

function escapeHtml(str = '') {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderSection(section) {
  const wrap = (title, body) => `
    <section class="problem-section">
      <h2>${escapeHtml(title)}</h2>
      ${body}
    </section>
  `;

  if (section.type === 'text') {
    return wrap(section.title, `<p>${escapeHtml(section.body)}</p>`);
  }

  if (section.type === 'sample') {
    return wrap(
      section.title,
      `
        <div>
          <p><strong>Оролт</strong></p>
          <pre>${escapeHtml(section.sample.input)}</pre>
          <p><strong>Гаралт</strong></p>
          <pre>${escapeHtml(section.sample.output)}</pre>
        </div>
      `,
    );
  }

  if (section.type === 'list') {
    const items = section.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
    return wrap(section.title, `<ul>${items}</ul>`);
  }

  return '';
}

function renderProblem(problem) {
  const label = DIFFICULTY_LABELS[problem.difficulty] ?? 'Тодорхойгүй';
  els.difficulty.textContent = label;
  els.difficulty.className = `difficulty ${problem.difficulty}`;
  els.problemId.textContent = problem.id;
  els.title.textContent = problem.title;
  els.time.textContent = `Ажлын хугацаа: ${problem.timeLimit}`;
  els.memory.textContent = `Санах ой: ${problem.memoryLimit}`;
  els.content.innerHTML = problem.sections.map(renderSection).join('');

  state.current = problem;
  state.tests = problem.tests ?? [];

  els.code.value = state.code.get(problem.id) ?? problem.template;
  els.input.value = state.input.has(problem.id)
    ? state.input.get(problem.id)
    : state.tests[0]?.input ?? '';

  els.result.textContent = '';
  markActiveProblem(problem.id);
}

function markActiveProblem(problemId) {
  els.list.querySelectorAll('.problem-item').forEach((item) => {
    item.classList.toggle('active', item.dataset.problemId === problemId);
  });
}

function buildProblemList() {
  els.list.innerHTML = '';
  PROBLEMS.forEach((problem) => {
    const li = document.createElement('li');
    li.className = 'problem-item';
    li.dataset.problemId = problem.id;
    li.innerHTML = `
      <div class="problem-item-title">${escapeHtml(problem.title)}</div>
      <div class="problem-item-meta">${DIFFICULTY_LABELS[problem.difficulty] ?? ''} · ${escapeHtml(problem.id)}</div>
    `;
    li.addEventListener('click', () => {
      saveWorkingState();
      renderProblem(problem);
      closeDrawer();
    });
    els.list.appendChild(li);
  });
  if (state.current) markActiveProblem(state.current.id);
}

function saveWorkingState() {
  if (!state.current) return;
  state.code.set(state.current.id, els.code.value);
  state.input.set(state.current.id, els.input.value);
}

function sanitizeTimeout() {
  let value = Number(els.timeout.value);
  if (!Number.isFinite(value) || value <= 0) value = 2000;
  value = Math.min(Math.max(value, 1), 20000);
  els.timeout.value = value;
  return value;
}

function setBusy(value) {
  state.busy = value;
  els.run.disabled = value;
  els.submit.disabled = value;
}

function formatCompileError(data) {
  const out = data.compile?.output || data.error || 'Тодорхойгүй алдаа';
  const code = data.compile?.code ?? 'N/A';
  return `Компиляцын алдаа (код ${code})\n\n${out}`;
}

function describeRun(run) {
  return [
    `Гарах код: ${run.code}`,
    `Хугацаа: ${run.timeMs} мс`,
    '',
    '--- Стандарт гаралт ---',
    run.stdout || '(хоосон)',
    '',
    '--- Стандарт алдаа ---',
    run.stderr || '(хоосон)',
  ].join('\n');
}

async function callRunner(input, timeoutMs) {
  const resp = await fetch('/api/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: els.code.value, input, timeoutMs }),
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return resp.json();
}

async function runCustom() {
  if (!state.current) return;
  els.result.textContent = 'Ажиллаж байна...';
  setBusy(true);

  try {
    const data = await callRunner(els.input.value, sanitizeTimeout());
    if (!data.ok) {
      els.result.textContent = formatCompileError(data);
      return;
    }
    els.result.textContent = describeRun(data.run);
  } catch (err) {
    els.result.textContent = 'Хүсэлт амжилтгүй: ' + err;
  } finally {
    setBusy(false);
  }
}

function summarizeTests(results) {
  if (!results.length) return 'Тест ажилласангүй.';
  const passed = results.filter((item) => item.pass).length;
  const lines = [
    `${state.current.title}`,
    `Амжилттай тест: ${passed}/${results.length}`,
    '',
  ];

  results.forEach((item) => {
    lines.push(
      `Тест ${item.index} - ${item.test.name}: ${item.pass ? 'АМЖИЛТТАЙ' : 'БҮТЭЛГҮЙ'}`,
      `Оролт: ${item.test.input}`,
      `Хүлээгдэж буй: ${item.expected || '(хоосон)'}`,
      `Бодит: ${item.actual || '(хоосон)'}`,
      `Гарах код: ${item.run.code}, Цаг: ${item.run.timeMs} мс`,
      `stderr: ${(item.run.stderr || '').trim() || '(хоосон)'}`,
      '',
    );
  });

  return lines.join('\n').trimEnd();
}

async function runTests() {
  if (!state.current) return;
  if (!state.tests.length) {
    els.result.textContent = 'Энэ бодлогод тест алга.';
    return;
  }

  els.result.textContent = 'Тестүүдийг ажиллуулж байна...';
  setBusy(true);
  const timeoutMs = sanitizeTimeout();
  const results = [];

  try {
    for (let index = 0; index < state.tests.length; index += 1) {
      const test = state.tests[index];
      const data = await callRunner(test.input, timeoutMs);
      if (!data.ok) {
        els.result.textContent = formatCompileError(data);
        return;
      }

      const actual = (data.run.stdout || '').trim();
      const expected = (test.expected || '').trim();
      const pass = actual === expected;

      results.push({ index: index + 1, test, pass, run: data.run, actual, expected });
      if (!pass) break;
    }

    els.result.textContent = summarizeTests(results);
  } catch (err) {
    els.result.textContent = 'Хүсэлт амжилтгүй: ' + err;
  } finally {
    setBusy(false);
  }
}

function openDrawer() {
  buildProblemList();
  els.backdrop.classList.remove('hidden');
  void els.backdrop.offsetWidth;
  els.backdrop.classList.add('active');

  els.drawer.classList.remove('hidden');
  void els.drawer.offsetWidth;
  els.drawer.classList.add('open');
  els.drawer.setAttribute('aria-hidden', 'false');
}

function closeDrawer() {
  els.backdrop.classList.remove('active');
  els.drawer.classList.remove('open');
  els.drawer.setAttribute('aria-hidden', 'true');
  setTimeout(() => {
    els.backdrop.classList.add('hidden');
    els.drawer.classList.add('hidden');
  }, 200);
}

els.openDrawer.addEventListener('click', openDrawer);
els.closeDrawer.addEventListener('click', closeDrawer);
els.backdrop.addEventListener('click', closeDrawer);
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeDrawer();
});

els.run.addEventListener('click', runCustom);
els.submit.addEventListener('click', runTests);
els.code.addEventListener('input', () => {
  if (state.current) state.code.set(state.current.id, els.code.value);
});
els.input.addEventListener('input', () => {
  if (state.current) state.input.set(state.current.id, els.input.value);
});

buildProblemList();
if (PROBLEMS.length) {
  renderProblem(PROBLEMS[0]);
} else {
  els.content.innerHTML = '<p>Бодлогын жагсаалт олдсонгүй.</p>';
}
