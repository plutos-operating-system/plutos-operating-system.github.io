// Plutos OS landing page. Everything runs in the browser; nothing is sent anywhere.
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- Mobile menu ---------- */
  const btn = $('#menu-btn');
  const nav = $('#nav');
  const setMenu = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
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
  if (/Macintosh|Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua)) select(document.getElementById('tab-mac'));

  /* ---------- Copy buttons ---------- */
  $$('.copy').forEach((b) => {
    b.addEventListener('click', async () => {
      const code = b.parentElement.querySelector('code').innerText;
      try { await navigator.clipboard.writeText(code); b.textContent = 'Copied'; } catch { b.textContent = 'Select and copy'; }
      setTimeout(() => { b.textContent = 'Copy'; }, 2000);
    });
  });

  /* ---------- The example: an app, and what the assistant reads ----------
     The lines follow core/pap-tree's outline: <change> [<key>] <role> "<name>" <states> = "<value>". */
  const demo = $('#demo');
  if (demo) {
    const f = { customer: $('#d-customer'), amount: $('#d-amount'), secret: $('#d-secret'), paid: $('#d-paid'), save: $('#d-save'), send: $('#d-send') };
    const names = { customer: 'Customer', amount: 'Amount', secret: 'Secret code', paid: 'Paid', save: 'Save', send: 'Send to Rosa' };
    const tree = $('#d-tree');
    const log = $('#d-log');
    const ok = $('#d-ok');
    const q = (v) => `"${v.replace(/["\\]/g, '\\$&')}"`;
    const line = (k, fresh) => {
      const el = f[k];
      if (k === 'paid') return `[paid] check box "Paid"${el.checked ? ' checked' : ''}`;
      if (k === 'save') return `[save] button "Save"${el.disabled ? ' disabled' : fresh ? ' enabled' : ''}`;
      if (k === 'send') return '[send] button "Send to Rosa"';
      if (k === 'secret') return '[secret] password field "Secret code"';
      return `[${k}] text field ${q(names[k])} = ${q(el.value)}`;
    };
    const rows = {};
    const top = document.createElement('li');
    top.textContent = '[#1] window "Invoice"';
    tree.append(top);
    Object.keys(f).forEach((k) => { rows[k] = document.createElement('li'); tree.append(rows[k]); });
    const draw = () => Object.keys(f).forEach((k) => { rows[k].textContent = line(k); });
    const add = (text, cls) => {
      $$('.quiet', log).forEach((n) => n.remove());
      const li = document.createElement('li');
      li.textContent = text;
      if (cls) li.className = cls;
      log.append(li);
      while (log.children.length > 4) log.firstChild.remove();
    };
    const changed = (...keys) => { draw(); keys.forEach((k) => add(`~ ${line(k, true)}`)); };
    const dirty = (k) => { const was = f.save.disabled; f.save.disabled = false; changed(...(was ? [k, 'save'] : [k])); };
    let wait = 0;
    ['customer', 'amount'].forEach((k) => f[k].addEventListener('input', () => {
      draw(); clearTimeout(wait); wait = setTimeout(() => dirty(k), 450);
    }));
    f.secret.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => add('What you typed there is never shown to the assistant. It only knows the field exists.', 'say'), 450); });
    f.paid.addEventListener('change', () => dirty('paid'));
    const save = () => { clearTimeout(wait); if (f.save.disabled) { add('Nothing to save: everything is saved already.', 'say'); return; } f.save.disabled = true; changed('save'); };
    const askSend = () => { ok.hidden = false; add('Sending is serious, so Plutos asks you first.', 'say'); $('#d-no').focus({ preventScroll: true }); };
    const answer = (yes) => { ok.hidden = true; add(yes ? 'You said yes, so it was sent. (Not really: this is an example.)' : 'You said not now. Nothing was sent.', 'say'); f.send.focus({ preventScroll: true }); };
    $('#demo-form').addEventListener('submit', (e) => { e.preventDefault(); save(); });
    f.send.addEventListener('click', askSend);
    $('#d-yes').addEventListener('click', () => answer(true));
    $('#d-no').addEventListener('click', () => answer(false));
    const light = (k, on) => { rows[k].classList.toggle('lit', on); $(`[data-k="${k}"]`, demo).classList.toggle('lit', on); };
    Object.keys(f).forEach((k) => {
      const el = $(`[data-k="${k}"]`, demo);
      [[el, 'mouseenter', true], [el, 'mouseleave', false], [el, 'focusin', true], [el, 'focusout', false], [rows[k], 'mouseenter', true], [rows[k], 'mouseleave', false]]
        .forEach(([n, ev, on]) => n.addEventListener(ev, () => light(k, on)));
    });
    $$('[data-ask]', demo).forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.ask;
      light(k, true); setTimeout(() => light(k, false), 900);
      if (k === 'send') askSend();
      else if (k === 'save') save();
      else if (f.paid.checked) add('It is already marked as paid.', 'say');
      else { f.paid.checked = true; dirty('paid'); }
    }));
    draw();
  }
})();
