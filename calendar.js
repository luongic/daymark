(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const {t} = DayMarkText;
  const days = byId('days');
  const clear = byId('clear');
  const storageError = byId('storage');
  const readError = byId('read-error');
  const shareMessage = byId('share-message');
  const template = byId('date-button');
  const picker = byId('picker');
  const hex = byId('hex');
  const colors = byId('colors');
  const palette = byId('palette');
  const notes = byId('notes');
  const thread = byId('thread');
  const message = byId('message');
  const send = byId('send');
  const key = 'dau-ngay:calendar:v2';
  const previousKey = 'dau-ngay:marks:v1';
  const backupPrefix = 'dau-ngay:backup:';
  const draftsKey = 'dau-ngay:drafts:v1';
  const pad = n => String(n).padStart(2, '0');
  const idFor = d => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
  const startOf = d => new Date(d.getFullYear(), d.getMonth(), 1);
  const lastDay = d => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const isSameMonth = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
  const defaults = [{id:'blue', color:'#3079eb', label:'Xanh dương'}];
  const previousColors = {red:'#ed5159', green:'#19a771'};
  const colorNames = new Map([
    ['#ed5159','Đỏ'], ['#19a771','Xanh lá'], ['#8956e8','Tím'], ['#ea5dad','Hồng'],
    ['#ff8534','Cam'], ['#f4bc10','Vàng'], ['#0eb8c7','Xanh ngọc'], ['#29384d','Xám đậm']
  ]);
  const suggestions = [...colorNames.keys()];
  const isHex = s => /^#[\da-f]{6}$/i.test(s);
  const uid = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  const findTag = id => state.tags.find(tag => tag.id === id);
  const baseTag = id => defaults.find(tag => tag.id === id);
  // Built-in names are stored in Vietnamese and translated for display.
  const colorName = color => t(colorNames.get(color.toLowerCase()) || color.toUpperCase());
  const tagName = tag => tag.label === defaults[0].label ? t(tag.label) : tag.label || colorName(tag.color);
  const tagsFor = date => (state.marks[date] || []).map(findTag).filter(Boolean);
  const notesFor = date => state.notes[date] || [];
  let today = new Date();
  let current = startOf(today);
  let tabDay = today.getDate();
  let unreadable = null;
  let viewing = false; // True while state holds someone else's shared calendar.
  let state = readState();
  let undo = null;
  let undoTimer;
  let midnight;
  let editedTag = null;
  let noteAnchor;
  let noteDay;
  let editingId = null;
  // Unsent text, keyed by date for a new note or by note id for an edit.
  const drafts = readDrafts();

  function readState() {
    const data = {paletteVersion:3, tags:defaults.map(tag => ({...tag})), marks:{}, notes:{}, active:'blue'};
    let raw;
    unreadable = null;
    readError.hidden = true;
    try {
      raw = localStorage.getItem(key);
    } catch {
      storageError.hidden = false;
      return data;
    }
    try {
      if (raw === null) {
        // Existing dates retain their old blue mark. Leave the v1 copy untouched.
        const legacy = JSON.parse(localStorage.getItem(previousKey) || '[]');
        if (Array.isArray(legacy)) {
          for (const date of legacy) {
            if (/^\d{4}-\d\d-\d\d$/.test(date)) data.marks[date] = ['blue'];
          }
        }
        return data;
      }
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new TypeError('Unexpected calendar data');
      if (Array.isArray(saved.tags)) {
        const seen = new Set();
        for (const tag of saved.tags) {
          if (!tag || !isHex(tag.color) || typeof tag.id !== 'string' || seen.has(tag.id)) continue;
          seen.add(tag.id);
          const item = {id:tag.id, color:tag.color, label:String(tag.label || '')};
          const index = data.tags.findIndex(t => t.id === tag.id);
          if (index === -1) data.tags.push(item);
          else data.tags[index] = item;
        }
      }
      const ids = new Set(data.tags.map(t => t.id));
      if (ids.has(saved.active)) data.active = saved.active;
      for (const [date, list] of Object.entries(saved.marks || {})) {
        if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Array.isArray(list)) continue;
        const valid = [...new Set(list.filter(id => ids.has(id)))];
        if (valid.length) data.marks[date] = valid;
      }
      // Retire only the two unused, untouched presets from the old palette.
      if (!saved.paletteVersion) {
        const used = new Set(Object.values(data.marks).flat());
        data.tags = data.tags.filter(tag =>
          !Object.hasOwn(previousColors, tag.id) || used.has(tag.id) ||
          tag.color !== previousColors[tag.id] || tag.label !== colorNames.get(tag.color)
        );
        if (!data.tags.some(tag => tag.id === data.active)) data.active = 'blue';
      }
      for (const [date, list] of Object.entries(saved.notes || {})) {
        if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Array.isArray(list)) continue;
        data.notes[date] = list.filter(n => n && typeof n.text === 'string' && typeof n.id === 'string');
      }
    } catch {
      unreadable = raw;
      readError.hidden = false;
    }
    return data;
  }

  function writeState() {
    if (viewing) return false;
    try {
      // Copy unreadable data aside first. If that fails, the original stays put.
      if (unreadable !== null) {
        localStorage.setItem(backupPrefix + Date.now(), unreadable);
        unreadable = null;
      }
      localStorage.setItem(key, JSON.stringify(state));
      storageError.hidden = true;
    } catch {
      storageError.hidden = false;
    }
    byId('chat-error').hidden = storageError.hidden;
    return storageError.hidden;
  }

  function readDrafts() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(draftsKey) || '[]');
      return new Map(saved.filter(([id, text]) => typeof id === 'string' && typeof text === 'string'));
    } catch {
      return new Map();
    }
  }

  function writeDrafts() {
    try {
      sessionStorage.setItem(draftsKey, JSON.stringify([...drafts]));
    } catch {
      // Drafts still work until the page is reloaded.
    }
  }

  function el(type, className, text) {
    const node = document.createElement(type);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function icon(id) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(ns,'use');
    use.setAttribute('href', '#' + id);
    svg.append(use);
    return svg;
  }

  function iconButton(id, label, action, cls = '') {
    const button = el('button', 'icon-button ' + cls);
    button.type = 'button';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.append(icon(id));
    button.addEventListener('click', action);
    return button;
  }

  function lightness(color) {
    const [r,g,b] = color.slice(1).match(/../g).map(n => parseInt(n,16));
    return r*.299 + g*.587 + b*.114;
  }
  function contrast(color) {
    return lightness(color) > 151 ? '#1e304b' : 'white';
  }

  function swatch(color, check = false) {
    const node = el('i', 'swatch');
    node.style.setProperty('--color', color);
    node.style.color = contrast(color);
    if (check) node.append(icon('check'));
    return node;
  }

  // Shown in screenshots only, where the palette is left out.
  function renderLegend() {
    const used = new Set(Array.from(days.querySelectorAll('.marked'), day => state.marks[day.dataset.id]).flat());
    const tags = state.tags.filter(tag => used.has(tag.id));
    byId('legend').replaceChildren(...(tags.length < 2 ? [] : tags).map(tag => {
      const item = el('span');
      item.append(swatch(tag.color), el('span', '', tagName(tag)));
      return item;
    }));
  }

  function renderFooter() {
    renderLegend();
    const count = days.querySelectorAll('.marked').length;
    byId('count').textContent = t('{n} ngày', {n:count});
    clear.disabled = !count && !undo;
    clear.classList.toggle('undo', !!undo);
    byId('action').textContent = t(undo ? 'Hoàn tác' : 'Xóa dấu');
    clear.title = t(undo ? 'Khôi phục các dấu vừa xóa' : 'Xóa mọi dấu trong tháng, giữ lại ghi chú');
    clear.setAttribute('aria-label', clear.title);
  }

  function forgetUndo() {
    clearTimeout(undoTimer);
    undo = null;
  }

  function markButton(button, animate = false) {
    const date = button.dataset.id;
    const tags = tagsFor(date);
    const messages = notesFor(date);
    const labels = tags.map(tagName);
    const active = tags.some(t => t.id === state.active);
    if (viewing) button.removeAttribute('aria-pressed');
    else button.setAttribute('aria-pressed', String(active));
    button.classList.toggle('marked', tags.length > 0);
    button.classList.toggle('ink', animate && tags.length === 1);
    button.classList.toggle('has-notes', !!messages.length);
    button.classList.toggle('multi', tags.length > 1);
    button.classList.toggle('pale', tags.some(t => lightness(t.color) > 204));
    const color = tags[0]?.color || '';
    button.style.setProperty('--pen', color);
    button.style.setProperty('--hover', findTag(state.active).color);
    if (tags.length) {
      const step = 100 / tags.length;
      const segments = tags.map((t,i) => t.color+' '+i*step+'% '+(i+1)*step+'%').join(',');
      const light = tags.reduce((sum, t) => sum + lightness(t.color), 0) / tags.length;
      button.style.setProperty('--strokes', 'conic-gradient(' + segments + ')');
      button.style.setProperty('--bands', 'linear-gradient(90deg,' + segments + ')');
      button.style.setProperty('--on', light > 151 ? '#1e304b' : 'white');
    } else for (const name of ['--strokes', '--bands', '--on']) button.style.removeProperty(name);
    const description = [button.dataset.label, button.dataset.lunar, labels.join(', '), messages.length ? t('{n} ghi chú', {n:messages.length}) : ''].filter(Boolean);
    button.setAttribute('aria-label', description.join(' · '));
    button.title = [button.dataset.lunar?.replace(/^./, first => first.toUpperCase()), labels.join(' · '), ...messages.map(n => n.text)].filter(Boolean).join('\n');
  }

  // Out-of-flow callouts are measured against the existing date grid.
  const layer = el('div', 'floating-notes');
  const noteViewKey = 'dau-ngay:note-view:v1';
  const noteViews = ['full', 'line', 'label', 'icon'];
  const noteViewDialog = byId('note-view');
  const noteViewButtons = [...document.querySelectorAll('#note-view-list button')];
  const phone = matchMedia('(max-width:650px), (pointer:coarse) and (max-height:500px)');
  let chosenView = null;
  try {
    chosenView = localStorage.getItem(noteViewKey);
  } catch {
    // The default view is used.
  }
  let entries = [];
  // Bubbles cover too many days on a phone, so notes start as icons there. In a
  // shared calendar they start as labels, so the reader sees that notes exist.
  function noteView() {
    if (noteViews.includes(chosenView)) return chosenView;
    if (!phone.matches) return 'full';
    return viewing ? 'label' : 'icon';
  }
  function syncNoteView() {
    const view = noteView();
    byId('note-tip').hidden = viewing || entries.length > 0;
    byId('open-note-view').hidden = !entries.length;
    layer.hidden = view === 'icon';
    layer.dataset.view = days.dataset.view = view;
    for (const button of noteViewButtons) button.setAttribute('aria-pressed', String(button.value === view));
    placeBubbles();
  }
  byId('open-note-view').addEventListener('click', () => noteViewDialog.showModal());
  for (const button of noteViewButtons) button.addEventListener('click', () => {
    chosenView = button.value;
    try {
      localStorage.setItem(noteViewKey, chosenView);
    } catch {
      // The choice still applies until the page is reloaded.
    }
    syncNoteView();
    noteViewDialog.close();
  });
  phone.addEventListener('change', syncNoteView);

  function overlap(a, b, margin = 0) {
    const dx = Math.min(a.x+a.w, b.x+b.w+margin) - Math.max(a.x, b.x-margin);
    const dy = Math.min(a.y+a.h, b.y+b.h+margin) - Math.max(a.y, b.y-margin);
    return Math.max(0,dx)*Math.max(0,dy);
  }

  function placeBubbles() {
    const view = noteView();
    if (!entries.length || view === 'icon') return;
    if (view === 'label') {
      // A label stays inside its own cell, so it never covers another day.
      for (const {day,bubble} of entries) {
        delete bubble.dataset.side;
        bubble.style.width = day.offsetWidth - 2 + 'px';
        bubble.style.left = day.offsetLeft + 1 + 'px';
        bubble.style.top = day.offsetTop + day.offsetHeight - bubble.offsetHeight + 'px';
      }
      return;
    }
    for (const {bubble} of entries) bubble.style.width = '';
    const width = days.clientWidth;
    const height = days.clientHeight;
    const safeX = Math.min(12, Math.max(0,(window.innerWidth-width)/2-10));
    const limits = {x:-safeX, y:1, w:width+2*safeX, h:height-2};
    const targets = Array.from(days.querySelectorAll('.day'), day => ({
      day, x:day.offsetLeft+day.offsetWidth/2, y:day.offsetTop+day.offsetHeight/2,
      radius: Math.min(28, day.offsetHeight*.39, day.offsetWidth*.41)
    }));
    const occupied = [];
    for (const {day,bubble} of entries) {
      const {x,y,radius} = targets.find(target => target.day === day);
      const w = bubble.offsetWidth, h = bubble.offsetHeight;
      const gapX = radius*.9 + 2, gapY = radius*.76 + 2;
      // Prefer a diagonal tail beside the circle. Flip at the edges or
      // when another note would obscure it. No grid track is resized.
      const candidates = [
        {x:x+gapX, y:y-gapY-h, side:'ne'},
        {x:x-gapX-w, y:y-gapY-h, side:'nw'},
        {x:x+gapX, y:y+gapY, side:'se'},
        {x:x-gapX-w, y:y+gapY, side:'sw'}
      ].filter(b => b.x >= limits.x && b.x+w <= limits.x+limits.w);
      const mid = Math.max(limits.x, Math.min(width + safeX - w,x-w/2));
      candidates.push({x:mid,y:y-radius-9-h,side:'n'}, {x:mid,y:y+radius+9,side:'s'});
      let best;
      for (const [rank,pos] of candidates.entries()) {
        const rect = {...pos,w,h};
        const overflow = Math.max(0,w*h - overlap(rect,limits));
        let score = overflow*50 + rank*45;
        for (const other of occupied) score += overlap(rect, other, 5)*20;
        for (const target of targets) {
          if (target.day === day) continue;
          const size = target.day.classList.contains('marked') ? target.radius : 11;
          const patch = {x:target.x-size,y:target.y-size,w:2*size,h:2*size};
          score += overlap(rect,patch) * (notesFor(target.day.dataset.id).length ? 4 : .25);
        }
        if (!best || score < best.score) best = {...rect,score};
      }
      best.y = Math.max(limits.y,Math.min(best.y,height-h-1));
      occupied.push(best);
      bubble.dataset.side = best.side;
      bubble.style.left = Math.round(best.x) + 'px';
      bubble.style.top = Math.round(best.y) + 'px';
      bubble.style.setProperty('--pointer', Math.max(14,Math.min(w-14,x-best.x)) + 'px');
    }
  }
  const observedBubbles = new ResizeObserver(() => {
    placeBubbles();
    if (notes.open) positionNotes();
  });
  observedBubbles.observe(days);

  function drawBubbles() {
    for (const {bubble} of entries) observedBubbles.unobserve(bubble);
    entries = [];
    const frag = document.createDocumentFragment();
    for (const day of days.querySelectorAll('.day')) {
      const list = notesFor(day.dataset.id);
      if (!list.length) continue;
      const bubble = el('button','speech');
      bubble.type = 'button';
      bubble.setAttribute('aria-haspopup','dialog');
      bubble.setAttribute('aria-label', t('Ghi chú') + ' ' + day.dataset.label + ' — ' + list.map(n=>n.text).join(' · '));
      const tag = tagsFor(day.dataset.id)[0];
      bubble.style.setProperty('--accent',tag?.color || '#3079eb');
      const body = el('span','speech-body');
      for (const note of list) body.append(el('span','speech-text',note.text));
      if (list.length > 1) body.append(el('span','speech-more','+' + (list.length - 1)));
      bubble.title = list.map(n => n.text).join('\n');
      bubble.append(body, icon('speech-tail'));
      bubble.addEventListener('click', () => openNotes(day));
      bubble.addEventListener('contextmenu', event => {
        event.preventDefault();
        openNotes(day);
      });
      frag.append(bubble);
      entries.push({day,bubble});
      observedBubbles.observe(bubble);
    }
    layer.replaceChildren(frag);
    syncNoteView();
  }

  function refreshDays() {
    for (const button of days.querySelectorAll('.day')) markButton(button);
    drawBubbles();
    renderFooter();
  }

  function toggleMark(button, tagId) {
    shareMessage.textContent = '';
    forgetUndo();
    const date = button.dataset.id;
    const ids = new Set(state.marks[date]);
    if (ids.has(tagId)) ids.delete(tagId);
    else ids.add(tagId);
    if (ids.size) state.marks[date] = [...ids];
    else delete state.marks[date];
    markButton(button, ids.has(tagId));
    if (notesFor(date).length) drawBubbles();
    writeState();
    renderFooter();
  }
  // Lunar dates: a small number under every day, or only where a lunar month starts.
  const lunarKey = 'dau-ngay:lunar:v1';
  const lunarButtons = [...document.querySelectorAll('#lunar button')];
  let lunarMode = 'off';
  try {
    const saved = localStorage.getItem(lunarKey);
    // "1" was stored when the only choice was on or off.
    if (saved === '1') lunarMode = 'all';
    else if (lunarButtons.some(button => button.value === saved)) lunarMode = saved;
  } catch {
    // Lunar dates stay off.
  }
  function syncLunar() {
    days.dataset.lunar = lunarMode;
    for (const button of lunarButtons) button.setAttribute('aria-pressed', String(button.value === lunarMode));
  }
  for (const button of lunarButtons) button.addEventListener('click', () => {
    lunarMode = button.value;
    try {
      localStorage.setItem(lunarKey, lunarMode);
    } catch {
      // The choice still applies until the page is reloaded.
    }
    syncLunar();
    drawMonth();
  });
  function addLunar(cell, date) {
    const lunar = lunarMode !== 'off' && DayMarkLunar.convert(date, DayMarkText.language === 'ko' ? 9 : 7);
    if (!lunar) return '';
    const description = DayMarkText.lunarDate(lunar);
    if (lunarMode === 'first' && lunar.day !== 1) return description;
    // The month is shown where it is needed: at the start of a lunar or solar month.
    const withMonth = lunar.day === 1 || date.getDate() === 1;
    const text = el('span', 'lunar-day', withMonth ? DayMarkText.lunarShort(lunar) : String(lunar.day));
    text.setAttribute('aria-hidden', 'true');
    text.classList.toggle('special', lunar.day === 1 || lunar.day === 15);
    cell.classList.add('has-lunar');
    cell.append(text);
    return description;
  }
  syncLunar();

  // The week starts on Monday (1) until the user chooses Sunday (0).
  const weekKey = 'dau-ngay:week-start:v1';
  const weekButtons = [...document.querySelectorAll('#week-start button')];
  let weekStart = 1;
  try {
    if (localStorage.getItem(weekKey) === '0') weekStart = 0;
  } catch {
    // Monday is used.
  }
  const columnOf = date => (date.getDay() - weekStart + 7) % 7;
  function syncWeekStart() {
    for (const button of weekButtons) button.setAttribute('aria-pressed', String(Number(button.value) === weekStart));
  }
  for (const button of weekButtons) button.addEventListener('click', () => {
    weekStart = Number(button.value);
    try {
      localStorage.setItem(weekKey, button.value);
    } catch {
      // The choice still applies until the page is reloaded.
    }
    syncWeekStart();
    drawWeek();
    drawMonth();
  });
  syncWeekStart();

  function longAndShort([long, short]) {
    return long === short ? [long] : [el('span', 'full', long), el('span', 'brief', short)];
  }
  function drawWeek() {
    document.querySelector('.week').replaceChildren(...Array.from({length:7}, (_, i) => {
      const index = (weekStart + i) % 7;
      const cell = el('span', index ? '' : 'sunday');
      cell.append(...longAndShort(DayMarkText.weekday(index)));
      return cell;
    }));
  }

  function drawMonth() {
    const year = current.getFullYear();
    const month = current.getMonth();
    const offset = columnOf(current);
    const count = lastDay(current);
    const cells = Math.max(35, Math.ceil((offset + count) / 7) * 7);
    const monthLabel = byId('month');
    const yearLabel = byId('year');
    monthLabel.replaceChildren(...longAndShort(DayMarkText.month(current)));
    yearLabel.textContent = year;
    // Korean dates start with the year.
    if (DayMarkText.language === 'ko') {
      yearLabel.append('년');
      byId('heading').replaceChildren(yearLabel, ' ', monthLabel);
    } else byId('heading').replaceChildren(monthLabel, ' ', yearLabel);
    byId('heading').setAttribute('aria-label', DayMarkText.monthYear(current));
    byId('previous').disabled = year === 1000 && month === 0;
    byId('next').disabled = year === 9999 && month === 11;
    days.classList.toggle('six', cells === 42);
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < cells; i++) {
      const n = i - offset + 1;
      const date = new Date(year, month, n);
      if (n <= 0 || n > count) {
        const neighbor = document.createElement('span');
        neighbor.className = 'spill';
        neighbor.setAttribute('aria-hidden','true');
        neighbor.append(el('span', 'digit', date.getDate()));
        addLunar(neighbor, date);
        fragment.append(neighbor);
        continue;
      }
      const button = template.content.firstElementChild.cloneNode(true);
      button.dataset.id = idFor(date);
      button.dataset.n = String(n);
      button.classList.toggle('sunday', date.getDay() === 0);
      button.querySelector('.digit').textContent = n;
      button.style.setProperty('--turn', ((n * 13 + month * 7) % 25 - 12) + 'deg');
      button.dataset.label = DayMarkText.fullDate(date);
      const lunar = addLunar(button, date);
      if (lunar) button.dataset.lunar = lunar;
      if (!viewing) button.setAttribute('aria-keyshortcuts','Shift+F10');
      if (button.dataset.id === idFor(today)) button.setAttribute('aria-current', 'date');
      if (n === tabDay) button.tabIndex = 0;
      markButton(button);
      fragment.append(button);
    }
    days.replaceChildren(fragment,layer);
    drawBubbles();
    renderFooter();
  }

  function show(date, focusDate = false) {
    if (date.getFullYear() < 1000 || date.getFullYear() > 9999) return;
    current = startOf(date);
    tabDay = date.getDate();
    drawMonth();
    if (focusDate) days.querySelector('.day[tabindex="0"]').focus();
  }

  function changeMonth(amount, fromKeyboard = false) {
    const target = new Date(current.getFullYear(), current.getMonth() + amount, 1);
    if (fromKeyboard) target.setDate(Math.min(tabDay, lastDay(target)));
    else if (isSameMonth(target, today)) target.setDate(today.getDate());
    show(target, fromKeyboard);
  }

  function setTabDay(button) {
    if (button.tabIndex === 0) return;
    days.querySelector('[tabindex="0"]').tabIndex = -1;
    button.tabIndex = 0;
    tabDay = Number(button.dataset.n);
  }

  days.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const button = event.target.closest('.day');
    if (!button) return;
    if ((event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu') {
      event.preventDefault();
      openNotes(button);
      return;
    }
    const date = new Date(current.getFullYear(), current.getMonth(), Number(button.dataset.n));
    const col = columnOf(date);
    const offsets = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7, Home:-col, End:6-col};
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault();
      changeMonth(event.key === 'PageUp' ? -1 : 1, true);
    } else if (Object.hasOwn(offsets, event.key)) {
      event.preventDefault();
      date.setDate(date.getDate() + offsets[event.key]);
      if (!isSameMonth(date, current)) return show(date, true);
      const next = days.querySelector('[data-n="' + date.getDate() + '"]');
      setTabDay(next);
      next.focus();
    }
  });

  byId('previous').addEventListener('click', () => changeMonth(-1));
  byId('next').addEventListener('click', () => changeMonth(1));
  byId('today').addEventListener('click', () => {
    today = new Date();
    show(today);
    const cell = days.querySelector('[aria-current] .digit');
    if (cell && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cell.animate([{transform:'scale(1)'},{transform:'scale(1.24)'},{transform:'scale(1)'}], {duration:420});
    }
  });

  function refreshToday() {
    const now = new Date();
    if (idFor(today) !== idFor(now)) {
      today = now;
      days.querySelector('[aria-current]')?.removeAttribute('aria-current');
      days.querySelector('[data-id="' + idFor(today) + '"]')?.setAttribute('aria-current', 'date');
    }
    clearTimeout(midnight);
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    midnight = setTimeout(refreshToday, tomorrow - now + 100);
  }

  clear.addEventListener('click', () => {
    if (undo) {
      const {month, marks} = undo;
      Object.assign(state.marks, marks);
      forgetUndo();
      if (!isSameMonth(month, current)) {
        writeState();
        show(month);
        return;
      }
    } else {
      undo = {month:current, marks:{}};
      for (const button of days.querySelectorAll('.marked')) {
        const date = button.dataset.id;
        undo.marks[date] = state.marks[date];
        delete state.marks[date];
      }
      undoTimer = setTimeout(() => {
        forgetUndo();
        renderFooter();
      }, 7000);
    }
    writeState();
    refreshDays();
  });

  // Each colored label has its own identity, even if two labels share a color.
  function renderPalette(reveal = false) {
    const frag = document.createDocumentFragment();
    const toolbar = palette.parentElement;
    if (viewing) {
      // A plain legend: nothing here can be selected or edited.
      const used = new Set(Object.values(state.marks).flat());
      const legend = state.tags.filter(tag => used.has(tag.id));
      toolbar.classList.remove('solo', 'compact-palette');
      toolbar.hidden = !legend.length;
      palette.hidden = false;
      palette.replaceChildren(...legend.map(tag => {
        const label = el('span', 'chat-tag');
        label.append(swatch(tag.color), document.createTextNode(tagName(tag)));
        return label;
      }));
      document.querySelector('header').after(toolbar);
      return;
    }
    toolbar.hidden = false;
    const solo = state.tags.length === 1;
    toolbar.classList.toggle('compact-palette', state.tags.length < 3);
    toolbar.classList.toggle('solo', solo);
    palette.hidden = solo;
    if (solo) {
      palette.replaceChildren();
      document.querySelector('.controls').before(toolbar);
      if (reveal) byId('add-color').focus({preventScroll:true});
      return;
    }
    if (toolbar.closest('header')) document.querySelector('header').after(toolbar);
    for (const tag of state.tags) {
      const active = tag.id === state.active;
      const item = el('div', 'tag' + (active ? ' active' : ''));
      item.style.setProperty('--color', tag.color);
      item.classList.toggle('pale', lightness(tag.color) > 204);
      const button = el('button', 'choose');
      button.type = 'button';
      button.setAttribute('aria-pressed', String(active));
      button.title = tagName(tag) + (active ? ' · ' + t('Bấm để sửa nhãn') : '');
      button.append(swatch(tag.color, active), el('span', 'tag-name', tagName(tag)));
      button.addEventListener('click', () => {
        if (active) {
          editColor(tag);
          return;
        }
        state.active = tag.id;
        writeState();
        renderPalette(true);
        refreshDays();
      });
      item.append(button);
      frag.append(item);
    }
    palette.replaceChildren(frag);
    const currentTag = palette.querySelector('.active');
    if (reveal) currentTag.querySelector('.choose').focus({preventScroll:true});
    const top = currentTag.offsetTop;
    if (top < palette.scrollTop) palette.scrollTop = top;
    else if (top + currentTag.offsetHeight > palette.scrollTop + palette.clientHeight) {
      palette.scrollTop = top + currentTag.offsetHeight - palette.clientHeight;
    }
  }

  function setColor(value, syncHex = true) {
    if (!isHex(value)) return;
    picker.value = value.toLowerCase();
    if (syncHex) hex.value = value.toUpperCase();
    byId('preview-color').style.setProperty('--color', value);
    picker.parentElement.style.color = contrast(value);
    picker.parentElement.style.background = value;
    for (const button of byId('suggestions').children) {
      button.setAttribute('aria-pressed', String(button.dataset.hex === picker.value));
    }
  }

  const shownLabel = tag => tag?.label ? tagName(tag) : '';
  function editColor(tag = null) {
    editedTag = tag?.id || null;
    const builtIn = baseTag(editedTag);
    byId('color-title').textContent = t(tag ? 'Chỉnh sửa nhãn' : 'Thêm màu');
    byId('save-color').textContent = t(tag ? 'Lưu' : 'Thêm màu');
    byId('delete-color').hidden = !tag || !!builtIn;
    byId('choose-color').hidden = !!builtIn;
    hex.disabled = !!builtIn;
    const name = byId('tag-name');
    name.value = shownLabel(tag);
    name.placeholder = t(builtIn ? builtIn.label : 'Ví dụ: Sinh nhật, lịch họp…');
    const firstFree = suggestions.find(c => !state.tags.some(t => t.color === c));
    setColor(tag?.color || firstFree || suggestions[0]);
    colors.showModal();
    name.focus();
    name.select();
  }

  for (const color of suggestions) {
    const button = el('button');
    button.type = 'button';
    button.dataset.hex = color;
    button.append(swatch(color, true));
    button.addEventListener('click', () => setColor(color));
    byId('suggestions').append(button);
  }
  function nameSuggestions() {
    for (const button of byId('suggestions').children) {
      const name = colorName(button.dataset.hex);
      button.title = name + ' · ' + button.dataset.hex.toUpperCase();
      button.setAttribute('aria-label', name);
    }
  }
  nameSuggestions();
  picker.addEventListener('input', () => setColor(picker.value));
  hex.addEventListener('input', () => setColor('#' + hex.value.replace(/^#/, ''), false));
  byId('add-color').addEventListener('click', () => editColor());
  byId('color-form').addEventListener('submit', event => {
    event.preventDefault();
    const id = editedTag || uid();
    const label = byId('tag-name').value.trim() || baseTag(id)?.label || '';
    if (!editedTag) {
      state.tags.push({id, label, color:picker.value});
    } else {
      const tag = findTag(id);
      if (!tag) return colors.close();
      // An unchanged built-in name keeps following the language.
      if (label !== shownLabel(tag)) tag.label = label;
      if (!baseTag(id)) tag.color = picker.value;
    }
    state.active = id;
    writeState();
    colors.close();
    renderPalette(true);
    refreshDays();
  });
  function confirmRemove(title, details, action) {
    const dialog = byId('confirm');
    byId('confirm-title').textContent = title;
    byId('details').textContent = details;
    byId('remove').onclick = () => {
      dialog.close();
      action();
    };
    dialog.showModal();
  }
  byId('delete-color').addEventListener('click', () => {
    const id = editedTag;
    const tag = findTag(id);
    if (!tag || baseTag(id)) return;
    const count = Object.values(state.marks).filter(list => list.includes(id)).length;
    confirmRemove(t('Xóa màu này?'), t(count
      ? 'Nhãn “{name}” sẽ bị gỡ khỏi {n} ngày. Các màu khác và ghi chú vẫn được giữ.'
      : 'Nhãn “{name}” sẽ bị xóa khỏi bảng màu.', {name:tagName(tag), n:count}), () => {
      forgetUndo();
      state.tags = state.tags.filter(t => t.id !== id);
      if (state.active === id) state.active = 'blue';
      for (const [date, list] of Object.entries(state.marks)) {
        state.marks[date] = list.filter(i => i !== id);
        if (!state.marks[date].length) delete state.marks[date];
      }
      writeState();
      colors.close();
      renderPalette(true);
      refreshDays();
    });
  });

  // A right click (or touch and hold) opens a separate thread for the date.
  let hold;
  let preventTap = null;
  function cancelHold() {
    if (hold) clearTimeout(hold.timer);
    hold = null;
  }
  days.addEventListener('pointerdown', event => {
    cancelHold();
    const button = event.target.closest('.day');
    preventTap = null;
    if (!button || event.pointerType === 'mouse' || !event.isPrimary || event.button !== 0) return;
    hold = {x:event.clientX, y:event.clientY, timer:setTimeout(() => {
      preventTap = button;
      openNotes(button);
      cancelHold();
    }, 510)};
  });
  days.addEventListener('pointermove', event => {
    if (hold && Math.hypot(hold.x-event.clientX,hold.y-event.clientY)>10) cancelHold();
  });
  for (const type of ['pointerup','pointercancel','pointerleave']) days.addEventListener(type, cancelHold);
  days.addEventListener('contextmenu', event => {
    const button = event.target.closest('.day');
    if (!button) return;
    event.preventDefault();
    cancelHold();
    preventTap = button;
    openNotes(button);
  });
  days.addEventListener('click', event => {
    const button = event.target.closest('.day');
    if (!button || notes.open || (preventTap === button && event.detail)) return;
    setTabDay(button);
    if (viewing) return openNotes(button);
    if (event.target.closest('.note-flag') || event.ctrlKey) return openNotes(button);
    toggleMark(button, state.active);
  });

  const clock = time => time.toLocaleTimeString(DayMarkText.locale, {hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function positionNotes() {
    if (!notes.open || !noteAnchor) return;
    const viewport = window.visualViewport;
    const w = viewport?.width || window.innerWidth;
    const h = viewport?.height || window.innerHeight;
    const ox = viewport?.offsetLeft || 0;
    const oy = viewport?.offsetTop || 0;
    const box = noteAnchor.getBoundingClientRect();
    const x = box.left + box.width/2;
    const y = box.top + box.height/2;
    notes.style.setProperty('--height', h + 'px');
    notes.style.setProperty('--width', w + 'px');
    const width = notes.offsetWidth;
    const height = notes.offsetHeight;
    let left = ox+(w-width)/2;
    let top = oy+(h-height)/2;
    let place = '';
    const gap = Math.min(box.width/2, 32) + 13;
    if (w >= 650 && (x+gap+width < ox+w-12 || x-gap-width > ox+12)) {
      place = (x < ox+w/2) ? 'right' : 'left';
      left = place === 'right' ? x+gap : x-gap-width;
      top = Math.max(oy+14, Math.min(y-height/2, oy+h-height-14));
      notes.style.setProperty('--tail', Math.max(26,Math.min(height-26,y-top))+'px');
    } else if (y+gap+height < oy+h-10 || y-gap-height > oy+10) {
      place = y+gap+height < oy+h-10 ? 'below' : 'above';
      top = place === 'below' ? y+gap : y-gap-height;
      left = Math.max(ox+10, Math.min(x-width/2,ox+w-width-10));
      notes.style.setProperty('--tail', Math.max(24,Math.min(width-24,x-left))+'px');
    } else if (w < 650) {
      top = oy+h-height-10;
    }
    notes.dataset.place = place;
    notes.style.left = Math.round(left) + 'px';
    notes.style.top = Math.round(top) + 'px';
  }
  window.addEventListener('resize', positionNotes);
  window.visualViewport?.addEventListener('resize', positionNotes);
  window.visualViewport?.addEventListener('scroll', positionNotes);
  new ResizeObserver(positionNotes).observe(notes);

  function resizeComposer() {
    message.style.height = 'auto';
    message.style.height = message.scrollHeight + 'px';
    send.disabled = !message.value.trim();
    const original = editingId ? notesFor(noteDay).find(n => n.id === editingId)?.text : '';
    if (message.value === original) drafts.delete(editingId || noteDay);
    else drafts.set(editingId || noteDay, message.value);
    writeDrafts();
  }

  // Another tab removed the note being edited: keep its text as a new note.
  function moveEditToNewDraft() {
    const text = drafts.get(editingId);
    drafts.delete(editingId);
    if (text?.trim()) drafts.set(noteDay, [drafts.get(noteDay), text].filter(Boolean).join('\n'));
    writeDrafts();
  }

  function startEditing(note) {
    editingId = note?.id || null;
    byId('editing').hidden = !note;
    message.value = drafts.get(editingId || noteDay) ?? note?.text ?? '';
    send.setAttribute('aria-label', t(note ? 'Lưu ghi chú' : 'Gửi ghi chú'));
    send.title = t(note ? 'Lưu ghi chú' : 'Gửi ghi chú');
    send.replaceChildren(icon(note ? 'check' : 'plane'));
    resizeComposer();
    message.focus({preventScroll:true});
    message.setSelectionRange(message.value.length, message.value.length);
  }
  byId('stop-edit').addEventListener('click', () => {
    drafts.delete(editingId);
    startEditing(null);
  });
  message.addEventListener('input', resizeComposer);
  message.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && !matchMedia('(pointer:coarse)').matches) {
      event.preventDefault();
      if (!send.disabled) byId('compose').requestSubmit();
    }
  });

  function renderThread(toBottom = false) {
    const tags = tagsFor(noteDay).filter(tag => state.tags.length > 1 || tag.label !== defaults[0].label);
    const row = byId('day-tags');
    row.hidden = tags.length === 0;
    row.replaceChildren();
    for (const tag of tags) {
      const label = el('span','chat-tag');
      label.append(swatch(tag.color), document.createTextNode(tagName(tag)));
      row.append(label);
    }
    const list = notesFor(noteDay);
    const frag = document.createDocumentFragment();
    if (!list.length) {
      const blank = el('div', 'blank');
      blank.append(icon('bubble'), el('p', '', t('Chưa có ghi chú')));
      frag.append(blank);
    }
    list.forEach((note,index) => {
      const line = el('article', 'line');
      const card = el('div', 'chat-text');
      card.append(el('p', '', note.text));
      const time = new Date(note.at);
      const stamp = isNaN(time) ? '' : clock(time);
      const meta = el('div', 'meta');
      const text = el('span', '', (note.updated ? t('Đã sửa') + ' · ' : '') + stamp);
      text.title = time.toLocaleString(DayMarkText.locale);
      meta.append(text,
        iconButton('pencil',t('Sửa ghi chú {n}', {n:index+1}), () => {
          const currentNote = notesFor(noteDay).find(n => n.id === note.id);
          if (currentNote) startEditing(currentNote);
        }),
        iconButton('bin',t('Xóa ghi chú {n}', {n:index+1}), () => {
          confirmRemove(t('Xóa ghi chú?'), note.text, () => {
            state.notes[noteDay] = notesFor(noteDay).filter(n => n.id !== note.id);
            if (state.notes[noteDay].length === 0) delete state.notes[noteDay];
            drafts.delete(note.id);
            writeDrafts();
            if (editingId === note.id) startEditing(null);
            writeState();
            markButton(noteAnchor);
            drawBubbles();
            renderThread();
          });
        }, 'remove')
      );
      line.append(card);
      if (!viewing) line.append(meta);
      frag.append(line);
    });
    thread.replaceChildren(frag);
    if (toBottom) thread.scrollTop = thread.scrollHeight;
  }

  function openNotes(button) {
    if (notes.open || (viewing && !notesFor(button.dataset.id).length)) return;
    noteAnchor = button;
    setTabDay(button);
    noteDay = button.dataset.id;
    byId('which-day').textContent = button.dataset.label.replace(', ngày ', ', ');
    byId('chat-error').hidden = storageError.hidden;
    byId('compose').hidden = viewing;
    byId('editing').hidden = true;
    notes.showModal();
    if (!viewing) startEditing(notesFor(noteDay).find(n => drafts.has(n.id)));
    renderThread(true);
    positionNotes();
  }
  notes.addEventListener('close', () => {
    noteAnchor?.focus({preventScroll:true});
    noteAnchor = null;
    if (editingId && !notesFor(noteDay).some(n => n.id === editingId)) moveEditToNewDraft();
    editingId = null;
  });
  byId('compose').addEventListener('submit', event => {
    event.preventDefault();
    const text = message.value.trim();
    if (!text) return;
    const wasEditing = !!editingId;
    if (wasEditing) {
      const old = notesFor(noteDay).find(n => n.id === editingId);
      if (old) {
        old.text = text;
        old.updated = true;
        drafts.delete(editingId);
      } else moveEditToNewDraft();
    } else {
      (state.notes[noteDay] ??= []).push({id:uid(), text, at:Date.now()});
      drafts.delete(noteDay);
    }
    writeState();
    markButton(noteAnchor);
    drawBubbles();
    startEditing(null);
    renderThread(!wasEditing);
  });

  // Sharing: a snapshot travels inside the link, so no server is involved.
  const sharing = byId('sharing');
  const shareLink = byId('share-link');
  const shareCopy = byId('share-copy');
  const shareSend = byId('share-send');
  const longLink = 2000;
  let shareRun = 0;
  let copiedTimer;

  function snapshot(wholeCalendar, withNotes) {
    const month = idFor(current).slice(0, 7);
    const inScope = ([date, list]) => list.length && (wholeCalendar || date.startsWith(month));
    const marks = Object.fromEntries(Object.entries(state.marks).filter(inScope));
    const messages = Object.entries(state.notes).filter(inScope);
    const used = new Set(Object.values(marks).flat());
    return {
      month, marks,
      tags: state.tags.filter(tag => used.has(tag.id)),
      notes: withNotes ? Object.fromEntries(messages.map(([date, list]) => [date, list.map(n => n.text)])) : {},
      noteCount: messages.reduce((sum, [, list]) => sum + list.length, 0)
    };
  }

  async function updateShareLink() {
    const run = ++shareRun;
    const withNotes = byId('share-notes');
    const data = snapshot(!byId('scope-month').checked, withNotes.checked);
    withNotes.disabled = !data.noteCount;
    byId('share-notes-label').textContent = t('Kèm ghi chú ({n})', {n:data.noteCount});
    const empty = !Object.keys(data.marks).length && !Object.keys(data.notes).length;
    clearTimeout(copiedTimer);
    shareCopy.textContent = t('Sao chép link');
    shareCopy.disabled = shareSend.disabled = true;
    shareLink.value = '';
    if (empty) {
      byId('share-hint').textContent = t('Chưa có ngày nào được đánh dấu trong phần này.');
      return;
    }
    const hash = await DayMarkShare.encode(data);
    if (run !== shareRun) return;
    shareLink.value = location.href.split(/[?#]/)[0] + hash;
    shareCopy.disabled = shareSend.disabled = false;
    const local = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    byId('share-hint').textContent = local
      ? t('Bạn đang chạy DayMark trên máy này nên người khác không mở được link. Hãy tạo link từ trang DayMark trên web.')
      : shareLink.value.length > longLink
        ? t('Link khá dài ({n} ký tự), một số ứng dụng có thể cắt mất. Hãy thử bỏ ghi chú hoặc chỉ chia sẻ một tháng.', {n:shareLink.value.length})
        : '';
  }

  byId('share').addEventListener('click', () => {
    byId('scope-month').checked = true;
    byId('share-notes').checked = true;
    byId('scope-month-label').textContent = DayMarkText.monthYear(current);
    shareSend.hidden = !navigator.share;
    updateShareLink();
    sharing.showModal();
  });
  byId('share-options').addEventListener('change', updateShareLink);
  shareLink.addEventListener('focus', () => shareLink.select());
  shareCopy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareLink.value);
      shareCopy.textContent = t('Đã sao chép');
      clearTimeout(copiedTimer);
      copiedTimer = setTimeout(() => { shareCopy.textContent = t('Sao chép link'); }, 2500);
    } catch {
      shareLink.focus();
      shareLink.select();
      byId('share-hint').textContent = t('Trình duyệt chặn sao chép tự động. Link đã được chọn sẵn, hãy sao chép thủ công.');
    }
  });
  shareSend.addEventListener('click', () => {
    // Closing the system share sheet rejects the promise; there is nothing to fix.
    navigator.share({title:t('Lịch DayMark'), url:shareLink.value}).catch(() => {});
  });

  function describeMode() {
    document.title = viewing ? t('Lịch được chia sẻ') + ' · DayMark' : 'DayMark';
    byId('guide').textContent = t(viewing
      ? 'Lịch chỉ xem. Dùng phím mũi tên để di chuyển, phím cách để đọc ghi chú của ngày.'
      : 'Chọn màu, sau đó chọn ngày để thêm hoặc bỏ nhãn. Dùng phím mũi tên để di chuyển, phím cách để thêm hoặc bỏ nhãn, Shift và F10 để ghi chú. Bấm vào bong bóng để xem và sửa ghi chú.');
  }
  function setViewing(value, month) {
    viewing = value;
    document.body.classList.toggle('viewing', viewing);
    byId('shared-banner').hidden = !viewing;
    describeMode();
    for (const id of ['add-color', 'share', 'clear']) byId(id).hidden = viewing;
    renderPalette();
    show(month);
  }

  const dropShareHash = () => history.replaceState(null, '', location.pathname + location.search);
  const sharedMonth = () => isSameMonth(current, today) ? today : current;

  function leaveShared(month = today) {
    dropShareHash();
    viewing = false;
    state = readState();
    setViewing(false, month);
  }

  async function openShared() {
    const hash = location.hash;
    if (!hash.startsWith(DayMarkShare.prefix)) {
      if (viewing) leaveShared();
      return;
    }
    let data = null;
    try {
      data = await DayMarkShare.decode(hash);
    } catch {
      // Reported below.
    }
    if (location.hash !== hash) return;
    if (!data) {
      if (viewing) leaveShared();
      else dropShareHash();
      shareMessage.textContent = t('Không mở được link chia sẻ. Link có thể bị cắt mất một phần, hãy nhờ người gửi chia sẻ lại.');
      return;
    }
    // The draft of an open edit is already saved; keep it tied to its own note.
    editingId = null;
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    forgetUndo();
    shareMessage.textContent = '';
    const tags = data.tags.length ? data.tags : defaults.map(tag => ({...tag}));
    const texts = Object.entries(data.notes).map(([date, list]) => [date, list.map(text => ({id:uid(), text}))]);
    state = {tags, marks:data.marks, notes:Object.fromEntries(texts), active:tags[0].id};
    const [year, month] = data.month.split('-').map(Number);
    current = new Date(year, month - 1, 1);
    setViewing(true, sharedMonth());
  }

  byId('shared-leave').addEventListener('click', () => leaveShared());
  byId('shared-add').addEventListener('click', () => {
    const incoming = state;
    viewing = false;
    state = readState();
    const changed = new Set();
    const ownIds = new Map();
    for (const [date, ids] of Object.entries(incoming.marks)) {
      const own = new Set(state.marks[date]);
      const before = own.size;
      for (const id of ids) {
        if (!ownIds.has(id)) {
          const tag = incoming.tags.find(t => t.id === id);
          let match = state.tags.find(t => t.color.toLowerCase() === tag.color.toLowerCase() && tagName(t) === tagName(tag));
          if (!match) state.tags.push(match = {...tag, id:uid()});
          ownIds.set(id, match.id);
        }
        own.add(ownIds.get(id));
      }
      if (own.size > before) changed.add(date);
      state.marks[date] = [...own];
    }
    for (const [date, list] of Object.entries(incoming.notes)) {
      for (const {text} of list) {
        if (notesFor(date).some(n => n.text === text)) continue;
        (state.notes[date] ??= []).push({id:uid(), text, at:Date.now()});
        changed.add(date);
      }
    }
    const saved = !changed.size || writeState();
    dropShareHash();
    setViewing(false, sharedMonth());
    shareMessage.textContent = !saved ? '' : changed.size
      ? t('Đã thêm {n} ngày vào lịch của bạn.', {n:changed.size})
      : t('Lịch của bạn đã có sẵn các ngày này.');
  });
  window.addEventListener('hashchange', openShared);

  for (const dialog of document.querySelectorAll('dialog')) {
    for (const button of dialog.querySelectorAll('.dismiss')) {
      button.addEventListener('click', () => dialog.close());
    }
    dialog.addEventListener('pointerdown', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) {
        event.preventDefault();
        dialog.close();
      }
    });
  }
  window.addEventListener('storage', event => {
    if (viewing || (event.key !== key && event.key !== null)) return;
    forgetUndo();
    state = readState();
    renderPalette();
    refreshDays();
    if (notes.open) renderThread();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshToday();
  });
  DayMarkText.onChange(() => {
    shareMessage.textContent = '';
    describeMode();
    nameSuggestions();
    renderPalette();
    drawWeek();
    drawMonth();
  });
  renderPalette();
  drawWeek();
  drawMonth();
  refreshToday();
  openShared();
})();
