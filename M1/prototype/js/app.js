/*
 * FixMyRoom prototype - starts the app, renders the screens and turns
 * clicks and form submits into calls to the domain logic.
 */
window.FMR = window.FMR || {};

(function (F) {
  'use strict';

  const V = F.views;
  const L = F.logic;
  const t = (key, params) => F.t(key, params);
  const $ = (id) => document.getElementById(id);
  const SCHEMA = 1;

  /* ---------- UI state (not saved) ---------- */

  function resetUi(user) {
    const keepOutboxFilter = F.ui ? F.ui.outboxMine : false;
    F.ui = {
      tab: V.tabsFor(user)[0],
      detailId: null,
      route: null,
      draft: V.defaultDraft(user),
      flash: null,
      lastSubmitted: null,
      outboxMine: keepOutboxFilter,
      triageFilter: 'open',
      reportFilters: V.defaultReportFilters(),
      newMailsAfter: Infinity,
    };
  }

  function render() {
    const user = F.currentUser();
    document.documentElement.lang = F.state.lang;
    $('topbar').innerHTML = V.topbar(user);
    $('nav').innerHTML = V.nav(user);
    $('main').innerHTML = V.main(user);
    $('outbox').innerHTML = V.outbox(user);
    const req = F.ui.detailId ? F.find.request(F.ui.detailId) : null;
    $('modal').innerHTML = req ? V.detail(user, req) : '';
    document.body.classList.toggle('modal-open', Boolean(req));
  }

  function save() {
    F.store.save();
  }

  /*
   * Runs one user action: the domain call, one simulated minute, the
   * housekeeping rules (escalation, auto-close, retention), then a re-render.
   */
  function act(fn, successText) {
    F.ui.flash = null;
    const mailsBefore = F.state.mailSeq;
    try {
      const result = fn();
      L.afterAction();
      const message = typeof successText === 'function' ? successText(result) : successText;
      if (message) F.ui.flash = typeof message === 'string' ? { kind: 'ok', text: message } : message;
      F.ui.newMailsAfter = F.state.mailSeq > mailsBefore ? mailsBefore : Infinity;
    } catch (error) {
      if (!(error instanceof F.RuleError)) console.error(error);
      F.ui.flash = { kind: 'error', text: error.message };
    }
    save();
    render();
  }

  function rerender() {
    save();
    render();
  }

  /* ---------- CSV export (R14, R15) ---------- */

  function downloadCsv(filename, rows) {
    const cell = (value) => {
      const text = String(value === null || value === undefined ? '' : value);
      return /[",;\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const csv = rows.map((row) => row.map(cell).join(',')).join('\r\n');
    const blob = new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function exportR14() {
    const f = F.ui.reportFilters.r14;
    const result = L.handlingReport({ ...V.periodBounds(f), building: f.building, urgency: f.urgency });
    downloadCsv(`fixmyroom-handling-time-${f.from}-to-${f.to}.csv`, [
      ['FixMyRoom', t('r14.title')],
      [t('field.from'), f.from],
      [t('field.to'), f.to],
      [t('field.building'), f.building === 'all' ? t('common.all') : `Haus ${f.building}`],
      [t('field.urgency'), f.urgency === 'all' ? t('common.all') : F.urgencyLabel(f.urgency)],
      [],
      [t('r14.metric'), t('r14.value')],
      ...V.r14Figures(result),
    ]);
  }

  function exportR15() {
    const f = F.ui.reportFilters.r15;
    const result = L.volumeReport(V.periodBounds(f));
    const totals = result.rows.reduce(
      (acc, r) => [acc[0] + r.new, acc[1] + r.closed, acc[2] + r.open],
      [0, 0, 0],
    );
    downloadCsv(`fixmyroom-volume-backlog-${f.from}-to-${f.to}.csv`, [
      ['FixMyRoom', t('r15.title')],
      [t('field.from'), f.from],
      [t('field.to'), f.to],
      [],
      [t('field.building'), t('r15.category'), t('r15.new'), t('r15.closed'), t('r15.open')],
      ...result.rows.map((r) => [`Haus ${r.building}`, F.catLabel(r.cat), r.new, r.closed, r.open]),
      [t('r15.total'), '', ...totals],
      [],
      [t('r15.oldest')],
      [t('field.id'), t('field.type'), t('field.location'), t('field.status'), t('r15.days')],
      ...result.oldest.map(({ req, days }) => [
        req.id, F.typeLabel(req.typeId), F.locLabel(req.location), F.statusLabel(req.status), days,
      ]),
    ]);
  }

  /* ---------- click actions ---------- */

  const clicks = {
    tab(el) {
      F.ui.tab = el.dataset.tab;
      F.ui.flash = null;
      render();
    },
    lang(el) {
      F.ui.flash = null;
      L.setLanguage(el.dataset.lang);
      rerender();
    },
    advance(el) {
      F.ui.flash = null;
      const mailsBefore = F.state.mailSeq;
      L.advance(Number(el.dataset.ms));
      F.ui.newMailsAfter = F.state.mailSeq > mailsBefore ? mailsBefore : Infinity;
      rerender();
    },
    reset() {
      if (!window.confirm(t('top.resetConfirm'))) return;
      F.store.clear();
      F.state = F.seedState();
      resetUi(F.currentUser());
      rerender();
    },
    toggleOffline() {
      const user = F.currentUser();
      act(
        () => L.setOffline(user, !L.isOffline(user)),
        (result) => {
          if (!result) return null;
          const lines = [t('work.synced', { n: result.synced })];
          result.conflicts.forEach((c) => {
            const by = c.by ? F.displayName(F.find.user(c.by) || F.find.contractor(c.by)) : '—';
            lines.push(t('work.conflict', { id: c.reqId, name: by, status: F.statusLabel(c.status) }));
          });
          return { kind: result.conflicts.length ? 'warn' : 'ok', text: lines.join(' ') };
        },
      );
    },
    logout() {
      L.logout(F.currentUser());
      rerender();
    },
    join(el) {
      const user = F.currentUser();
      act(() => L.joinRequest(user, el.dataset.id), (req) => t('new.joined', { id: req.id, count: req.affected.length }));
    },
    newAnother() {
      F.ui.lastSubmitted = null;
      F.ui.draft = V.defaultDraft(F.currentUser());
      render();
    },
    confirmVisit(el) {
      act(() => L.confirmVisit(F.currentUser(), el.dataset.id));
    },
    residentConfirm(el) {
      act(() => L.residentConfirm(F.currentUser(), el.dataset.id));
    },
    openDetail(el) {
      F.ui.detailId = el.dataset.id;
      F.ui.flash = null;
      render();
    },
    closeDetail() {
      F.ui.detailId = null;
      F.ui.flash = null;
      render();
    },
    triageFilter(el) {
      F.ui.triageFilter = el.dataset.filter;
      render();
    },
    confirmUrgency(el) {
      act(() => L.confirmUrgency(F.currentUser(), el.dataset.id));
    },
    recordEntry(el) {
      act(() => L.recordEntry(F.currentUser(), el.dataset.id));
    },
    openLink(el) {
      F.ui.route = { name: el.dataset.type === 'activate' ? 'activate' : 'contractor', token: el.dataset.token };
      F.ui.detailId = null;
      F.ui.flash = null;
      render();
      window.scrollTo(0, 0);
    },
    closeRoute() {
      F.ui.route = null;
      F.ui.flash = null;
      render();
    },
    contractorAccept(el) {
      act(() => L.contractorAccept(el.dataset.token));
    },
    contractorComplete(el) {
      act(() => L.contractorComplete(el.dataset.token));
    },
    outboxMine(el) {
      F.ui.outboxMine = el.checked;
      render();
    },
    exportR14,
    exportR15,
  };

  /* ---------- form submits ---------- */

  const forms = {
    login(data) {
      act(() => {
        const user = L.login(data.get('email'), data.get('password'));
        resetUi(user);
      });
    },
    activate(data, form) {
      act(() => {
        const user = L.activate(form.dataset.token, data.get('password'));
        F.state.currentUserId = user.id;
        F.state.lang = user.lang;
        resetUi(user);
      }, () => t('activate.done'));
    },
    submitRequest() {
      const user = F.currentUser();
      act(() => {
        const req = L.submitRequest(user, F.ui.draft);
        F.ui.lastSubmitted = req.id;
        F.ui.draft = V.defaultDraft(user);
      });
    },
    reopen(data, form) {
      act(() => L.residentReopen(F.currentUser(), form.dataset.id, data.get('comment')));
    },
    quickStatus(data, form, submitter) {
      const status = submitter ? submitter.value : null;
      act(
        () => L.updateStatus(F.currentUser(), form.dataset.id, status, data.get('note')),
        (outcome) => (outcome === 'queued' ? `${form.dataset.id}: ${t('work.pending')}` : null),
      );
    },
    onCall(data) {
      const id = data.get('caretaker');
      act(() => L.setOnCall(F.currentUser(), id), () => t('triage.onCallSaved', { name: F.find.user(id).name }));
    },
    changeUrgency(data, form) {
      act(() => L.changeUrgency(F.currentUser(), form.dataset.id, data.get('urgency'), data.get('reason')));
    },
    assign(data, form) {
      const [kind, id] = String(data.get('assignee')).split(':');
      act(() => L.assign(F.currentUser(), form.dataset.id, { kind, id }));
    },
    schedule(data, form) {
      const start = new Date(data.get('start')).getTime();
      const end = new Date(data.get('end')).getTime();
      act(() => L.scheduleVisit(F.currentUser(), form.dataset.id, start, end));
    },
    emergencyEntry(data, form) {
      act(() => L.emergencyEntry(F.currentUser(), form.dataset.id, data.get('contactFailed') === 'on'));
    },
    createResident(data) {
      const end = data.get('tenancyEnd');
      act(
        () => L.createResident(F.currentUser(), {
          name: data.get('name'),
          email: data.get('email'),
          room: data.get('room'),
          lang: data.get('lang'),
          tenancyEnd: end ? new Date(`${end}T23:59`).getTime() : null,
        }),
        (user) => t('accounts.created', { email: user.email }),
      );
    },
    r14(data) {
      F.ui.reportFilters.r14 = {
        from: data.get('from'),
        to: data.get('to'),
        building: data.get('building'),
        urgency: data.get('urgency'),
      };
      render();
    },
    r15(data) {
      F.ui.reportFilters.r15 = { from: data.get('from'), to: data.get('to') };
      render();
    },
  };

  /* ---------- draft inputs on the new-request form ---------- */

  const RERENDER_FIELDS = ['locKind', 'building', 'area', 'typeId'];

  function onDraftInput(el) {
    const key = el.dataset.draft;
    F.ui.draft[key] = el.value;
    if (key === 'description') {
      const counter = $('desc-count');
      if (counter) {
        counter.textContent = t('new.chars', { n: el.value.length, max: F.RULES.maxDescription });
      }
      return;
    }
    if (RERENDER_FIELDS.includes(key)) render();
  }

  function onFiles(el) {
    const names = Array.from(el.files || []).map((f) => f.name);
    F.ui.flash = null;
    if (names.length > F.RULES.maxPhotos) {
      F.ui.flash = { kind: 'error', text: t('new.tooManyPhotos', { max: F.RULES.maxPhotos }) };
      F.ui.draft.photos = [];
    } else {
      F.ui.draft.photos = names;
    }
    render();
  }

  function switchUser(id) {
    F.state.currentUserId = id;
    const user = F.currentUser();
    F.state.lang = user.lang; // R04: each person sees their own language
    resetUi(user);
    rerender();
  }

  /* ---------- event binding ---------- */

  function bind() {
    document.addEventListener('click', (ev) => {
      const el = ev.target.closest('[data-action]');
      if (!el) return;
      const handler = clicks[el.dataset.action];
      if (!handler) return;
      if (el.tagName !== 'INPUT') ev.preventDefault();
      handler(el, ev);
    });

    document.addEventListener('submit', (ev) => {
      const form = ev.target.closest('form[data-form]');
      if (!form) return;
      ev.preventDefault();
      const handler = forms[form.dataset.form];
      if (handler) handler(new FormData(form), form, ev.submitter);
    });

    document.addEventListener('change', (ev) => {
      const el = ev.target;
      if (el.dataset.change === 'switchUser') switchUser(el.value);
      else if (el.dataset.files) onFiles(el);
      else if (el.dataset.draft && el.dataset.draft !== 'description') onDraftInput(el);
    });

    document.addEventListener('input', (ev) => {
      const el = ev.target;
      if (el.dataset.draft === 'description') onDraftInput(el);
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && F.ui.detailId) clicks.closeDetail();
    });
  }

  /* ---------- start ---------- */

  function boot() {
    const saved = F.store.load();
    F.state = saved && saved.schema === SCHEMA ? saved : F.seedState();
    L.housekeeping();
    resetUi(F.currentUser());
    save();
    render();
    bind();
  }

  document.addEventListener('DOMContentLoaded', boot);
})(window.FMR);
