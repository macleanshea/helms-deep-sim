// A button that opens a grouped list to choose from (the scenario picker in the top bar).
//
// The list comes from data the caller supplies, so a mode can list anything:
//
//   picker.setSections([{
//     title: 'Garrison issued',              // heading of the section
//     note: 'The garrison is placed. Command it.',  // one dim sentence under it
//     rows: [{
//       key: 'first-night',                  // what onChoose receives
//       name: 'First Night',
//       tags: [{ text: 'Build', kind: 'build' }, { text: 'Easy', kind: 'easy' }], // kind: easy | medium | hard | build (a color)
//       facts: '4,165 attackers · 3 waves',  // dim line under the name (optional)
//       right: 'Best 12,340 ★',              // right end of that line (optional)
//       done: false,                         // a check before the name (optional)
//     }],
//   }]);
//   picker.setCurrent('first-night');        // the button shows its name and tags

const $el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

export function createPicker(button, { onChoose, label = 'Scenario' } = {}) {
  let sections = [], current = null, active = -1, open = false, typed = '', typedAt = 0;
  const pop = $el('div', 'pk-pop panel');
  pop.hidden = true; pop.setAttribute('role', 'listbox'); pop.setAttribute('aria-label', label); pop.id = 'pickerList';
  document.body.append(pop);
  button.setAttribute('aria-haspopup', 'listbox'); button.setAttribute('aria-expanded', 'false'); button.setAttribute('aria-controls', pop.id);
  const nameEl = $el('span', 'pk-name'), tagsEl = $el('span', 'pk-tags'), chev = $el('span', 'pk-chev');
  chev.setAttribute('aria-hidden', 'true'); chev.innerHTML = '<svg viewBox="0 0 10 6" width="10" height="6"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  button.replaceChildren(nameEl, tagsEl, chev);

  const rowsAll = () => sections.flatMap((s) => s.rows);
  const nodes = () => [...pop.querySelectorAll('[role=option]')];
  const find = (key) => rowsAll().find((r) => r.key === key);

  const paintButton = () => {
    const r = find(current);
    nameEl.textContent = r ? r.name : '';
    tagsEl.textContent = r && r.tags && r.tags.length ? ' · ' + r.tags.map((t) => t.text).join(' · ') : '';
    button.title = '';
  };

  const build = () => {
    pop.replaceChildren();
    sections.forEach((s, si) => {
      const g = $el('div', 'pk-sec'); g.setAttribute('role', 'group');
      const h = $el('div', 'pk-head', s.title); h.id = `pk-h${si}`; g.setAttribute('aria-labelledby', h.id);
      g.append(h); if (s.note) g.append($el('div', 'pk-note', s.note));
      for (const r of s.rows) {
        const o = $el('div', 'pk-row'); o.setAttribute('role', 'option'); o.dataset.key = r.key; o.id = `pk-o-${r.key}`;
        o.setAttribute('aria-selected', String(r.key === current));
        const top = $el('div', 'pk-top');
        if (r.done) { const c = $el('span', 'pk-done', '✓'); c.setAttribute('aria-label', 'Done'); top.append(c); }
        top.append($el('span', 'pk-rname', r.name));
        const tg = $el('span', 'pk-rtags');
        for (const t of r.tags || []) tg.append($el('span', 'pk-tag ' + (t.kind || ''), t.text));
        top.append(tg); o.append(top);
        if (r.facts || r.right) { const f = $el('div', 'pk-facts'); f.append($el('span', null, r.facts || ''), $el('em', null, r.right || '')); o.append(f); }
        g.append(o);
      }
      pop.append(g);
    });
  };

  const place = () => {
    const r = button.getBoundingClientRect(), m = 8;
    pop.style.maxHeight = Math.max(160, innerHeight - r.bottom - 6 - m) + 'px';
    const w = Math.min(pop.offsetWidth, innerWidth - 2 * m);
    pop.style.left = Math.max(m, Math.min(innerWidth - w - m, r.left)) + 'px';
    pop.style.top = r.bottom + 6 + 'px';
  };

  const highlight = (i, scroll = true) => {
    const ns = nodes(); if (!ns.length) return;
    active = Math.max(0, Math.min(ns.length - 1, i));
    ns.forEach((n, k) => n.classList.toggle('active', k === active));
    button.setAttribute('aria-activedescendant', ns[active].id);
    if (scroll) ns[active].scrollIntoView({ block: 'nearest' });
  };

  const close = (refocus = false) => {
    if (!open) return;
    open = false; pop.hidden = true; button.setAttribute('aria-expanded', 'false'); button.removeAttribute('aria-activedescendant');
    document.removeEventListener('keydown', onKey, true); document.removeEventListener('pointerdown', onDown, true);
    removeEventListener('resize', place);
    if (refocus) button.focus(); else button.blur();
  };
  const choose = (key) => { close(); if (onChoose) onChoose(key); };

  const openList = () => {
    if (open || !rowsAll().length) return;
    open = true; build(); pop.hidden = false; button.setAttribute('aria-expanded', 'true');
    pop.scrollTop = 0; place();
    highlight(Math.max(0, rowsAll().findIndex((r) => r.key === current)), false);
    // (the heading of the first section stays in view when the current row is in it)
    const n = nodes()[active]; if (n) n.scrollIntoView({ block: 'nearest' });
    if (active === 0) pop.scrollTop = 0;
    document.addEventListener('keydown', onKey, true); document.addEventListener('pointerdown', onDown, true);
    addEventListener('resize', place);
  };

  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const n = nodes().length, k = e.key;
    let used = true;
    if (k === 'ArrowDown') highlight(active + 1);
    else if (k === 'ArrowUp') highlight(active - 1);
    else if (k === 'Home') highlight(0);
    else if (k === 'End') highlight(n - 1);
    else if (k === 'Enter' || k === ' ') { const nd = nodes()[active]; if (nd) choose(nd.dataset.key); else close(true); }
    else if (k === 'Escape') close(true);
    else if (k === 'Tab') { close(); return; }
    else if (k.length === 1 && /\S/.test(k)) {
      // typing a letter jumps to the next row starting with it; letters typed quickly in a row narrow it down
      const now = e.timeStamp, ch = k.toLowerCase();
      typed = now - typedAt < 700 ? typed + ch : ch; typedAt = now;
      const names = rowsAll().map((r) => r.name.toLowerCase()), same = typed.length > 1 && typed.split('').every((c) => c === typed[0]);
      let i = -1;
      if (typed.length > 1 && !same) i = names.findIndex((nm) => nm.startsWith(typed));
      if (i < 0) { const c0 = same ? typed[0] : ch; for (let d = 1; d <= names.length; d++) { const j = (active + d) % names.length; if (names[j].startsWith(c0)) { i = j; break; } } }
      if (i >= 0) highlight(i);
    } else used = false;
    if (used) { e.preventDefault(); e.stopPropagation(); }
  }
  function onDown(e) {
    if (pop.contains(e.target) || button.contains(e.target)) return;
    close();
  }

  button.addEventListener('click', () => { if (open) close(true); else openList(); });
  button.addEventListener('keydown', (e) => {
    if (open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openList(); }
  });
  pop.addEventListener('mousedown', (e) => e.preventDefault()); // (focus stays on the button)
  pop.addEventListener('mousemove', (e) => { const o = e.target.closest('[role=option]'); if (o) { const i = nodes().indexOf(o); if (i !== active) highlight(i, false); } });
  pop.addEventListener('click', (e) => { const o = e.target.closest('[role=option]'); if (o) choose(o.dataset.key); });

  return {
    setSections(s) { sections = s; paintButton(); if (open) { build(); place(); highlight(active, false); } },
    setCurrent(key) { current = key; paintButton(); },
    close: () => close(),
    get isOpen() { return open; },
  };
}
