// Plutos website. Everything runs in the browser; nothing is sent anywhere.
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- Links to the old one-page site still find their place ---------- */
  const moved = {
    pap: 'how.html', demo: 'how.html#demo', rules: 'how.html#rules', targets: 'how.html#targets', build: 'build.html',
    roadmap: 'roadmap.html', download: 'install.html', agent: 'roadmap.html', office: '#desktop',
  };
  const follow = () => {
    const to = $('.hero') && moved[location.hash.slice(1)];
    if (to) location.replace(to);
  };
  follow();
  addEventListener('hashchange', follow);

  /* ---------- One request, with a yes, a no and a way back ---------- */
  $$('[data-try]').forEach((box) => box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    $$('[data-step]', box).forEach((s) => { s.hidden = s.dataset.step !== b.dataset.go; });
    $(`[data-step="${b.dataset.go}"] .big`, box).focus({ preventScroll: true });
  }));

  /* ---------- Copy buttons ---------- */
  $$('.copy').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('code', b.parentElement).textContent); b.textContent = 'Copied'; } catch { b.textContent = 'Select and copy'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 2000);
  }));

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
      else if (f.paid.checked) add('It’s already marked as paid.', 'say');
      else { f.paid.checked = true; dirty('paid'); }
    }));
    draw();
  }
})();
