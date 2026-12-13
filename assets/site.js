// Plutos OS landing page. Everything runs in the browser; nothing is sent anywhere.
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Home mock-up ---------- */
  const names = ['Claude', 'Gemini', 'Grok', 'ChatGPT'];
  const chip = $('#assistant-chip');
  const picks = $$('[data-assistant]');
  const setAssistant = (name) => {
    chip.textContent = `Your assistant: ${name}`;
    picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.assistant === name)));
  };
  picks.forEach((b) => b.addEventListener('click', () => setAssistant(b.dataset.assistant)));
  chip.addEventListener('click', () => {
    const cur = names.findIndex((n) => chip.textContent.endsWith(n));
    setAssistant(names[(cur + 1) % names.length]);
  });
  if (reduce) $$('.moon.orbit').forEach((m) => m.classList.remove('orbit'));

  const review = $('#review');
  const q = $('#review-q');
  const btns = $('#review-btns');
  const state = $('#tidy-state');
  const dot = $('#tidy-dot');
  const badge = $('.badge', review);
  const ASK = '<b>Delete 14 old installers from Downloads?</b>';
  const finish = (text, rail, ok) => {
    q.innerHTML = `<b>${text}</b>`;
    btns.innerHTML = '<button type="button" class="pill" data-answer="reset">Ask me again</button>';
    badge.textContent = ok ? 'Done' : 'Skipped';
    state.textContent = rail;
    dot.className = 'dot' + (ok ? ' done' : '');
  };
  review.addEventListener('click', (e) => {
    const b = e.target.closest('[data-answer]');
    if (!b) return;
    const a = b.dataset.answer;
    if (a === 'yes') finish('Deleted 14 old installers from Downloads.', 'Done', true);
    else if (a === 'no') finish('Okay, nothing was deleted.', 'Waiting for you', false);
    else if (a === 'list') q.innerHTML = `${ASK}<br><span class="muted">Zoom-installer.dmg, python-3.12.pkg and 12 more. Documents and photos are not touched.</span>`;
    else if (a === 'reset') {
      q.innerHTML = ASK;
      btns.innerHTML = '<button type="button" class="pill fill" data-answer="yes">Delete them</button><button type="button" class="pill" data-answer="list">See the list</button><button type="button" class="pill" data-answer="no">Not now</button>';
      badge.textContent = 'Needs your OK';
      state.textContent = 'Needs your OK';
      dot.className = 'dot warn';
    }
  });

  /* ---------- Install tabs ---------- */
  const tabs = $$('[role="tab"][aria-controls]');
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (move) { e.preventDefault(); select(tabs[(i + move + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });
  // Open the tab that matches the visitor's computer.
  const ua = navigator.userAgent;
  const guess = /Macintosh|Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua) ? 'tab-mac' : /Windows/.test(ua) ? 'tab-windows' : null;
  if (guess) select(document.getElementById(guess));
  $$('[data-install]').forEach((a) => {
    a.addEventListener('click', () => select(document.getElementById(a.dataset.install)));
  });

  /* ---------- Copy buttons ---------- */
  $$('.copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.parentElement.querySelector('code').innerText;
      try { await navigator.clipboard.writeText(code); btn.textContent = 'Copied'; } catch { btn.textContent = 'Select and copy'; }
      setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
    });
  });
})();
