(() => {
  'use strict';

  const cases = window.PAGER_CASES;
  const $ = (selector) => document.querySelector(selector);
  const playView = $('#play-view');
  const dispatchView = $('#dispatch-view');
  if (!Array.isArray(cases) || !cases.length || !playView || !dispatchView) return;

  const limit = 3;
  const prefix = 'pager-0213.v1.';
  const memory = new Map();
  const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const number = (incident) => String(cases.indexOf(incident) + 1).padStart(3, '0');
  const code = (incident) => `INC–${number(incident)}`;
  const byId = (id) => cases.find((incident) => incident.id === id);
  const hasDiagnosis = (incident, id) => incident.diagnoses.some((option) => option.id === id);
  const valueAt = (selector, value) => {
    const node = $(selector);
    if (node) node.textContent = value;
  };

  function read(storageName, key) {
    try {
      return JSON.parse(window[storageName].getItem(prefix + key));
    } catch {
      return null;
    }
  }

  function write(storageName, key, value) {
    try {
      window[storageName].setItem(prefix + key, JSON.stringify(value));
    } catch {
      // The active tab still works when browser storage is unavailable.
    }
  }

  function readProgress(incident) {
    if (memory.has(incident.id)) return memory.get(incident.id);
    const saved = read('localStorage', incident.id) || {};
    const ids = new Set(incident.clues.map((clue) => clue.id));
    const opened = Array.isArray(saved.opened)
      ? [...new Set(saved.opened)].filter((id) => ids.has(id)).slice(0, limit) : [];
    const choice = hasDiagnosis(incident, saved.choice) ? saved.choice : null;
    let phase = ['investigate', 'diagnose', 'result'].includes(saved.phase) ? saved.phase : null;
    if (phase === 'result' && !choice) phase = 'diagnose';
    const progress = {
      phase, opened, choice,
      selected: opened.includes(saved.selected) ? saved.selected : opened[opened.length - 1],
    };
    memory.set(incident.id, progress);
    return progress;
  }

  const lastView = read('sessionStorage', 'view') || {};
  const sharedId = new URL(window.location.href).searchParams.get('case');
  let current = byId(sharedId) || byId(lastView.id) || cases[0];
  let progress = readProgress(current);

  function save() {
    write('localStorage', current.id, progress);
  }

  function setView(screen) {
    document.body.dataset.screen = screen;
    dispatchView.hidden = screen !== 'dispatch';
    playView.hidden = screen !== 'play';
    write('sessionStorage', 'view', { id: current.id, screen });
  }

  function dispatch(focus = false) {
    setView('dispatch');
    valueAt('#case-title', current.title);
    valueAt('#case-brief', current.brief);
    valueAt('#case-service', current.service);
    valueAt('#case-label', current.bonus ? 'BONUS CASE' : 'CASE');
    valueAt('#case-number', number(current));
    valueAt('#case-total', String(cases.length).padStart(3, '0'));
    valueAt('#ack-label', progress.phase === 'result' ? 'Read debrief' : progress.phase ? 'Resume investigation' : 'Acknowledge page');
    valueAt('#header-status', progress.phase === 'result' ? 'Incident closed' : progress.phase ? 'Investigating' : 'On call');
    if (focus) $('[data-action="acknowledge"]')?.focus();
  }

  const iconPaths = {
    trace: '<path d="M3 12h4l2-7 4 14 2-7h6"/>',
    release: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
    log: '<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l4 2"/>',
    database: '<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v12c0 4 15 4 15 0v-12M4.5 12c0 4 15 4 15 0"/>',
    meter: '<path d="M3 18h18M5 15V9m5 6V4m5 11v-6m5 6V6"/>',
    check: '<path d="m5 12 4 4 10-10"/>',
    radio: '<circle cx="12" cy="10" r="2"/><path d="M7 5a7 7 0 0 0 0 10m10-10a7 7 0 0 1 0 10m-5-2v7m-4 0h8"/>',
  };
  const icon = (name) => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name]}</svg>`;
  function clueIcon(clue) {
    const name = `${clue.kind} ${clue.title}`.toLowerCase();
    if (/database|pool|sql/.test(name)) return 'database';
    if (/deploy|release|rollout/.test(name)) return 'release';
    if (/trace|latency/.test(name)) return 'trace';
    if (/metric|chart|traffic/.test(name)) return 'meter';
    if (/event|schedule|time/.test(name)) return 'clock';
    return 'log';
  }

  function playHeader(title, text) {
    return `<header class="play-header"><p class="eyebrow">${code(current)} <span aria-hidden="true">/</span> ${escape(current.service)}</p>
      <h1 id="play-title" tabindex="-1">${escape(title)}</h1><p>${escape(text)}</p></header>`;
  }

  function clueCard(clue) {
    const opened = progress.opened.includes(clue.id);
    const selected = progress.selected === clue.id;
    const locked = !opened && progress.opened.length >= limit;
    const state = opened ? 'Opened' : locked ? 'Locked' : 'Inspect';
    return `<li><button type="button" data-action="inspect" data-id="${escape(clue.id)}" class="clue-card${opened ? ' is-open' : ''}${selected ? ' is-selected' : ''}" aria-controls="evidence-panel" ${selected ? 'aria-current="true"' : ''} ${locked ? 'disabled' : ''}>
      <span class="clue-icon">${icon(clueIcon(clue))}</span><span class="clue-copy"><strong>${escape(clue.title)}</strong><small>${escape(clue.summary)}</small></span><span class="clue-state">${state}</span></button></li>`;
  }

  function evidence() {
    const clue = current.clues.find((item) => item.id === progress.selected);
    if (!clue) return `<div class="evidence-empty"><span class="clue-icon">${icon('radio')}</span><h2>Awaiting evidence</h2><p>Inspect a source to see what happened. Each new source uses one of your three clues.</p></div>`;
    return `<div class="panel-heading"><p class="eyebrow">${escape(clue.kind)}</p><h2 id="evidence-title" tabindex="-1">${escape(clue.title)}</h2></div>
      <ul class="evidence-log">${clue.entries.map((entry) => `<li><code>${escape(entry)}</code></li>`).join('')}</ul>
      <details class="clue-hint">
        <summary><span class="hint-closed">Show hint</span><span class="hint-open">Hide hint</span></summary>
        <p>${escape(clue.finding)}</p>
      </details>`;
  }

  function investigation() {
    return `${playHeader(current.title, current.alert)}
      <div class="play-grid"><section class="clue-panel" aria-labelledby="sources-title">
      <div class="panel-heading"><h2 id="sources-title">Evidence sources</h2><span class="clue-count">${progress.opened.length} / ${limit} opened</span></div>
      <ul class="clue-list">${current.clues.map(clueCard).join('')}</ul></section>
      <section class="evidence-panel" id="evidence-panel" aria-label="Evidence details">${evidence()}</section></div>
      <div class="play-actions"><button type="button" class="button-primary" data-action="diagnose">Make a diagnosis</button>
      <span class="action-hint">${progress.opened.length === limit ? 'All three clues used. You can reread any opened source.' : 'You can make the call as soon as you’re ready.'}</span></div>`;
  }

  function diagnosis() {
    return `${playHeader('Make the call', current.title)}
      <form class="diagnosis-panel" id="diagnosis-form"><fieldset><legend>What caused the incident?</legend>
      <div class="diagnosis-options">${current.diagnoses.map((option, index) => `<label class="diagnosis-option"><input type="radio" required name="cause" value="${escape(option.id)}" ${option.id === progress.choice ? 'checked' : ''}>
      <span class="option-letter" aria-hidden="true">${String.fromCharCode(65 + index)}</span><span>${escape(option.label)}</span></label>`).join('')}</div></fieldset>
      <div class="play-actions"><button type="submit" class="button-primary" ${progress.choice ? '' : 'disabled'}>Submit diagnosis</button>
      <button type="button" class="button-secondary" data-action="investigate">Back to evidence</button></div></form>`;
  }

  function result() {
    const correct = progress.choice === current.answer;
    const label = (id) => current.diagnoses.find((option) => option.id === id).label;
    return `${playHeader(correct ? 'You called it.' : 'The incident debrief', current.title)}
      <div class="play-grid result-grid"><section class="result-panel" aria-labelledby="result-title">
      <p class="result-status ${correct ? 'is-correct' : 'is-missed'}">${correct ? 'Correct diagnosis' : 'Missed diagnosis'} <span aria-hidden="true">·</span> ${progress.opened.length}/${limit} clues</p>
      <h2 id="result-title">${escape(label(current.answer))}</h2>${correct ? '' : `<p class="your-call"><strong>Your call</strong> ${escape(label(progress.choice))}</p>`}
      <p>${escape(current.explanation)}</p></section>
      <section class="timeline-panel" aria-labelledby="timeline-title"><div class="panel-heading"><h2 id="timeline-title">Incident timeline</h2></div>
      <ol class="timeline">${current.timeline.map((event) => `<li class="timeline-item"><time>${escape(event.time)}</time><span>${escape(event.text)}</span></li>`).join('')}</ol></section></div>
      <div class="play-actions"><button type="button" class="button-primary" data-action="share">Copy result</button>
      <button type="button" class="button-secondary" data-action="archive">Choose a case</button>
      <button type="button" class="button-secondary" data-action="replay">Replay case</button></div>
      <p id="share-status" class="share-status" role="status"></p><div id="manual-copy"></div>`;
  }

  function play(focusId) {
    setView('play');
    valueAt('#header-status', progress.phase === 'result' ? 'Incident closed' : 'Investigating');
    playView.innerHTML = progress.phase === 'result' ? result() : progress.phase === 'diagnose' ? diagnosis() : investigation();
    if (focusId) document.getElementById(focusId)?.focus();
  }

  function startPhase(phase, target = 'play-title') {
    progress.phase = phase;
    save();
    play(target);
  }

  function populateArchive(dialog) {
    let list = dialog.querySelector('#archive-list, .archive-list');
    if (!list) {
      list = document.createElement('div');
      dialog.append(list);
    }
    list.classList.add('archive-list');
    list.innerHTML = cases.map((incident) => {
      const status = readProgress(incident).phase;
      const statusLabel = status === 'result' ? 'Closed' : status ? 'In progress' : 'Unopened';
      return `<button type="button" class="archive-case" data-action="choose-case" data-id="${escape(incident.id)}">
        <span class="archive-case-id">${code(incident)}</span><span class="archive-case-copy"><strong>${escape(incident.title)}</strong><small>${incident.bonus ? 'Bonus case · ' : ''}${escape(incident.service)}</small></span><span class="archive-status">${statusLabel}</span></button>`;
    }).join('');
  }

  function chooseCase(id) {
    const selected = byId(id);
    if (!selected) return;
    $('#archive-dialog').close();
    current = selected;
    progress = readProgress(current);
    const url = new URL(window.location.href);
    url.searchParams.set('case', current.id);
    try { window.history.replaceState(null, '', url); } catch { /* Local file previews can restrict history. */ }
    dispatch(true);
  }

  async function share() {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('case', current.id);
    const verdict = progress.choice === current.answer ? 'Solved' : 'Missed';
    const count = progress.opened.length;
    const link = /^https?:$/.test(url.protocol) ? `\n${url.href}` : '';
    const text = `Pager at 2:13 AM · ${code(current)}\n${verdict} with ${count}/${limit} clues opened. Can you make the call?${link}`;
    const status = $('#share-status');
    const holder = $('#manual-copy');
    holder.replaceChildren();
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Result copied.';
      return;
    } catch { /* Use a selectable field when browser clipboard access is unavailable. */ }
    const field = document.createElement('textarea');
    field.className = 'share-text';
    field.setAttribute('aria-label', 'Result to copy');
    field.readOnly = true;
    field.rows = 3;
    field.value = text;
    holder.append(field);
    field.focus();
    field.select();
    try {
      if (document.execCommand('copy')) {
        holder.replaceChildren();
        status.textContent = 'Result copied.';
        $('[data-action="share"]')?.focus();
        return;
      }
    } catch { /* Manual copy remains available. */ }
    status.textContent = 'Select and copy your result below.';
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    switch (button.dataset.action) {
      case 'acknowledge': startPhase(progress.phase || 'investigate'); break;
      case 'dispatch': dispatch(true); break;
      case 'archive': {
        const dialog = $('#archive-dialog');
        populateArchive(dialog);
        dialog.showModal();
        break;
      }
      case 'how': $('#how-dialog').showModal(); break;
      case 'close': button.closest('dialog')?.close(); break;
      case 'choose-case': chooseCase(button.dataset.id); break;
      case 'inspect': {
        if (progress.phase !== 'investigate') break;
        const id = button.dataset.id;
        if (!current.clues.some((clue) => clue.id === id)) break;
        if (!progress.opened.includes(id)) {
          if (progress.opened.length >= limit) break;
          progress.opened.push(id);
        }
        progress.selected = id;
        startPhase('investigate', 'evidence-title');
        break;
      }
      case 'diagnose': startPhase('diagnose'); break;
      case 'investigate': startPhase('investigate'); break;
      case 'replay': {
        progress = { phase: 'investigate', opened: [], selected: null, choice: null };
        memory.set(current.id, progress);
        startPhase('investigate');
        break;
      }
      case 'share': void share(); break;
    }
  });

  document.addEventListener('change', (event) => {
    const radio = event.target;
    if (!radio.matches('#diagnosis-form input[name="cause"]') || !hasDiagnosis(current, radio.value)) return;
    progress.choice = radio.value;
    save();
    $('#diagnosis-form button[type="submit"]').disabled = false;
  });

  document.addEventListener('submit', (event) => {
    if (event.target.id !== 'diagnosis-form') return;
    event.preventDefault();
    const choice = new FormData(event.target).get('cause');
    if (!hasDiagnosis(current, choice)) return;
    progress.choice = choice;
    startPhase('result');
  });

  document.addEventListener('click', (event) => {
    if (event.target.tagName !== 'DIALOG') return;
    const dialog = event.target;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });

  if (lastView.screen === 'play' && lastView.id === current.id && progress.phase) play();
  else dispatch();
})();
