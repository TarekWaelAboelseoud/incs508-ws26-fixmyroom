/*
 * FixMyRoom prototype - screens. Every screen carries badges with the
 * prototype element (PT01-PT15) and requirement (R01-R15) it demonstrates
 * (SRS Appendix B.2).
 */
window.FMR = window.FMR || {};

(function (F) {
  'use strict';

  const { HOUR, DAY } = F.TIME;
  const R = F.RULES;
  const t = (key, params) => F.t(key, params);
  const S = () => F.state;
  const V = {};
  F.views = V;

  /* ---------- small helpers ---------- */

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const h = (value) => String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, (c) => ESCAPES[c]);
  V.h = h;

  const badge = (...pairs) =>
    pairs
      .map(([pt, req]) => `<span class="badge" title="${h(t('common.demonstrates'))}">${pt} · ${req}</span>`)
      .join('');

  const statusPill = (s) => `<span class="pill st-${s}">${h(F.statusLabel(s))}</span>`;
  const urgencyPill = (u) => `<span class="pill ur-${u}">${h(F.urgencyLabel(u))}</span>`;

  const pad = (n) => String(n).padStart(2, '0');
  V.toDateInput = (ts) => {
    const d = new Date(ts);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  V.toDateTimeInput = (ts) => `${V.toDateInput(ts)}T${pad(new Date(ts).getHours())}:${pad(new Date(ts).getMinutes())}`;

  const card = (title, badges, body, extraClass = '') => `
    <section class="card ${extraClass}">
      <header class="card-h"><h2>${h(title)}</h2><div class="badges">${badges}</div></header>
      ${body}
    </section>`;

  // messages show inside the detail window while it is open, otherwise on the page
  const flash = (inModal = false) => {
    const f = F.ui.flash;
    if (!f || Boolean(F.ui.detailId) !== inModal) return '';
    return `<div class="flash ${f.kind}" role="status">${h(f.text)}</div>`;
  };

  const isStaff = (person) => person && ['caretaker', 'head', 'office', 'ops'].includes(person.role);

  // resident names stay private: only the person, or roles allowed by BR-06, see them
  function personName(viewer, req, id) {
    if (!id) return '';
    const contractor = F.find.contractor(id);
    if (contractor) return contractor.name;
    const person = F.find.user(id);
    if (!person) return '';
    if (isStaff(person)) return person.name;
    if (viewer && viewer.id === id) return F.displayName(person);
    if (viewer && F.can.seeContact(viewer, req)) return F.displayName(person);
    return t('field.resident');
  }

  const assigneeName = (req) =>
    req.assignee ? F.displayName(F.find.person(req.assignee)) : t('detail.notAssigned');

  const visitWindow = (visit) => `${F.fmtDate(visit.start)} – ${F.fmtDate(visit.end)}`;

  function historyText(viewer, req, e) {
    const by = (id) => personName(viewer, req, id);
    switch (e.type) {
      case 'submitted': return t('hist.submitted');
      case 'status': {
        let text = e.auto
          ? t('hist.autoClosed', { days: R.confirmDays })
          : t('hist.status', { status: F.statusLabel(e.status) });
        if (e.note) text += ` — ${e.note}`;
        if (e.offlineAt) text += ` (${t('hist.offline', { when: F.fmtDate(e.offlineAt) })})`;
        return text;
      }
      case 'urgency': return t('hist.urgency', { from: F.urgencyLabel(e.from), to: F.urgencyLabel(e.to), reason: e.reason });
      case 'urgencyConfirmed': return t('hist.urgencyConfirmed', { u: F.urgencyLabel(e.urgency) });
      case 'assign': return t('hist.assign', { name: F.displayName(F.find.person(e.to)) });
      case 'reassign': return t('hist.reassign', { name: F.displayName(F.find.person(e.to)) });
      case 'visitProposed': return t('hist.visitProposed', { when: visitWindow(e) });
      case 'visitScheduled': return t('hist.visitScheduled', { when: visitWindow(e) });
      case 'visitConfirmed': return t('hist.visitConfirmed');
      case 'entry': return t('hist.entry', { name: by(e.by) });
      case 'emergencyEntry': return t('hist.emergencyEntry', { name: by(e.by) });
      case 'join': return t('hist.join', { name: by(e.by) });
      case 'comment': return t('hist.comment', { text: e.text });
      case 'escalated': return t('hist.escalated');
      case 'alert': return t('hist.alert', { names: e.to.map((id) => by(id)).join(', ') });
      case 'contractorAccepted': return t('hist.contractorAccepted');
      case 'contractorDone': return t('hist.contractorDone');
      default: return e.type;
    }
  }

  const historyList = (viewer, req, filter) => {
    const entries = req.history.filter(filter || (() => true));
    return `<ol class="timeline">${entries
      .map((e) => {
        const by = e.by && e.type !== 'join' ? personName(viewer, req, e.by) : '';
        return `<li><time>${h(F.fmtDate(e.at))}</time><span>${h(historyText(viewer, req, e))}${by ? ` <em class="muted">· ${h(by)}</em>` : ''}</span></li>`;
      })
      .join('')}</ol>`;
  };

  /* ---------- top bar ---------- */

  V.topbar = (user) => {
    const groups = ['resident', 'caretaker', 'head', 'office', 'ops'].map((role) => {
      const options = S().users
        .filter((u) => u.role === role && !u.anonymized && (role !== 'resident' || u.active || u.activation))
        .map((u) => {
          const loggedOut = role === 'resident' && !S().sessions[u.id] ? ` (${t('top.loggedOut')})` : '';
          const room = role === 'resident' ? ` · ${u.room}` : '';
          return `<option value="${h(u.id)}" ${u.id === user.id ? 'selected' : ''}>${h(u.name + room + loggedOut)}</option>`;
        })
        .join('');
      return `<optgroup label="${h(t(`role.${role}`))}">${options}</optgroup>`;
    });
    const offlineToggle =
      user.role === 'caretaker'
        ? `<button class="btn ${F.logic.isOffline(user) ? 'danger' : 'ghost'}" data-action="toggleOffline">
             ${h(F.logic.isOffline(user) ? `● ${t('top.offline')} — ${t('top.goOnline')}` : `${t('top.online')} — ${t('top.goOffline')}`)}
           </button>`
        : '';
    return `
      <div class="brand"><strong>FixMyRoom</strong><span>${h(t('app.subtitle'))}</span><span class="tag">${h(t('app.prototype'))}</span></div>
      <div class="controls">
        <label class="ctl">${h(t('top.actAs'))}
          <select data-change="switchUser">${groups.join('')}</select>
        </label>
        <div class="ctl seg" role="group" aria-label="${h(t('field.language'))}">
          ${F.LANGS.map((l) => `<button class="${S().lang === l ? 'on' : ''}" data-action="lang" data-lang="${l}">${l.toUpperCase()}</button>`).join('')}
          ${badge(['PT04', 'R04'])}
        </div>
        <div class="ctl clock" title="${h(t('top.clock'))}">
          <span>🕒 ${h(F.fmtDate(S().now))}</span>
          <button class="btn ghost sm" data-action="advance" data-ms="${HOUR}">+1 h</button>
          <button class="btn ghost sm" data-action="advance" data-ms="${DAY}">+1 d</button>
          <button class="btn ghost sm" data-action="advance" data-ms="${7 * DAY}">+7 d</button>
        </div>
        ${offlineToggle}
        <button class="btn ghost sm" data-action="reset">${h(t('top.reset'))}</button>
      </div>`;
  };

  /* ---------- navigation ---------- */

  const TABS = {
    resident: ['newRequest', 'myRequests', 'privacy'],
    caretaker: ['worklist'],
    head: ['triage', 'worklist', 'reports', 'entryLog'],
    office: ['accounts', 'allRequests', 'entryLog'],
    ops: ['reports', 'allRequests'],
  };
  V.tabsFor = (user) => TABS[user.role] || [];

  V.nav = (user) => {
    if (F.ui.route) return '';
    if (user.role === 'resident' && !S().sessions[user.id]) return '';
    const tabs = V.tabsFor(user)
      .map((tab) => `<button class="tab ${F.ui.tab === tab ? 'on' : ''}" data-action="tab" data-tab="${tab}">${h(t(`tab.${tab}`))}</button>`)
      .join('');
    const logout = user.role === 'resident'
      ? `<button class="btn ghost sm right" data-action="logout">${h(t('login.logout'))}</button>`
      : '';
    return `<nav class="tabs"><span class="who">${h(user.name)} · ${h(t(`role.${user.role}`))}</span>${tabs}${logout}</nav>`;
  };

  /* ---------- main router ---------- */

  V.main = (user) => {
    const route = F.ui.route;
    if (route && route.name === 'activate') return flash() + V.activate(route.token);
    if (route && route.name === 'contractor') return flash() + V.contractor(route.token);
    if (user.role === 'resident' && !S().sessions[user.id]) return flash() + V.login(user);
    const views = {
      newRequest: V.newRequest,
      myRequests: V.myRequests,
      privacy: V.privacy,
      worklist: V.worklist,
      triage: V.triage,
      reports: V.reports,
      entryLog: V.entryLog,
      accounts: V.accounts,
      allRequests: V.allRequests,
    };
    const view = views[F.ui.tab] || views[V.tabsFor(user)[0]];
    return flash() + view(user);
  };

  /* ---------- PT01 / R01: login and activation ---------- */

  V.login = (user) =>
    card(
      t('login.title'),
      badge(['PT01', 'R01']),
      `<form data-form="login" class="form narrow">
         <label>${h(t('login.email'))}<input name="email" type="email" autocomplete="username" value="${h(user.email)}" required></label>
         <label>${h(t('login.password'))}<input name="password" type="password" autocomplete="current-password" required></label>
         <button class="btn primary">${h(t('login.submit'))}</button>
         <p class="muted">${h(t('login.hint'))}</p>
       </form>`,
    );

  V.activate = (token) => {
    const result = F.logic.activationState(token);
    const back = `<button class="btn ghost" data-action="closeRoute">${h(t('common.back'))}</button>`;
    let body;
    if (result.state === 'valid') {
      body = `<p>${h(t('activate.for', { email: result.user.email }))}</p>
        <form data-form="activate" data-token="${h(token)}" class="form narrow">
          <label>${h(t('activate.password', { n: R.minPasswordLength }))}<input name="password" type="password" minlength="${R.minPasswordLength}" autocomplete="new-password" required></label>
          <button class="btn primary">${h(t('activate.submit'))}</button>
        </form>`;
    } else {
      body = `<div class="flash ${result.state === 'used' ? 'ok' : 'error'}">${h(t(`activate.${result.state}`, { hours: R.activationHours }))}</div>`;
    }
    return card(t('activate.title'), badge(['PT01', 'R01']), body + back);
  };

  /* ---------- PT02 / PT03: new request with duplicate check ---------- */

  V.defaultDraft = (user) => ({
    locKind: 'room',
    building: user.building || 'A',
    area: 'laundry1',
    typeId: '',
    description: '',
    photos: [],
    entry: 'no',
  });

  function typeOptions(selected) {
    const groups = {};
    F.PROBLEM_TYPES.forEach((p) => {
      groups[p.cat] = groups[p.cat] || [];
      groups[p.cat].push(p);
    });
    const options = Object.keys(groups)
      .map((cat) => `<optgroup label="${h(F.catLabel(cat))}">${groups[cat]
        .map((p) => `<option value="${p.id}" ${p.id === selected ? 'selected' : ''}>${h(F.typeLabel(p.id))}${p.danger ? ' ⚠' : ''}</option>`)
        .join('')}</optgroup>`)
      .join('');
    return `<option value="">${h(t('new.selectType'))}</option>${options}`;
  }

  function duplicatesPanel(user, dups) {
    if (!dups.length) return '';
    const items = dups
      .map((r) => {
        const mine = r.affected.includes(user.id);
        const action = mine
          ? `<span class="muted">${h(t('new.alreadyIn', { id: r.id }))}</span>`
          : `<button type="button" class="btn primary sm" data-action="join" data-id="${r.id}">${h(t('new.join'))}</button>`;
        return `<li><div><strong>${r.id}</strong> · ${h(F.typeLabel(r.typeId))} · ${h(F.locLabel(r.location))}
            <div class="muted">${statusPill(r.status)} ${h(t('field.created'))}: ${h(F.fmtDate(r.createdAt))} · <strong>${h(t('new.affectedCount', { n: r.affected.length }))}</strong></div>
            ${r.description ? `<div class="quote">${h(r.description)}</div>` : ''}</div>${action}</li>`;
      })
      .join('');
    return `<div class="dup">
        <div class="dup-h"><strong>${h(t('new.dupTitle'))}</strong>${badge(['PT03', 'R03'])}</div>
        <p class="muted">${h(t('new.dupHint'))}</p><ul>${items}</ul></div>`;
  }

  V.newRequest = (user) => {
    if (F.ui.lastSubmitted) {
      const req = F.find.request(F.ui.lastSubmitted);
      return card(
        t('new.done', { id: req.id }),
        badge(['PT02', 'R02']),
        `<div class="done"><div class="big-id">${req.id}</div>
          <p>${h(t('new.doneHint'))}</p>
          <p>${statusPill(req.status)} ${urgencyPill(req.urgency)} · ${h(F.typeLabel(req.typeId))} · ${h(F.locLabel(req.location))}</p>
          ${F.typeById(req.typeId).danger ? `<div class="danger-box">⚠ ${h(t('danger.notice'))}</div>` : ''}
          <button class="btn primary" data-action="newAnother">${h(t('new.another'))}</button></div>`,
      );
    }
    const d = F.ui.draft;
    const type = F.typeById(d.typeId);
    const location = F.logic.locationFromDraft(user, d);
    const dups = type ? F.logic.findDuplicates(location, type.id) : [];
    const shared = d.locKind === 'shared';
    const sharedFields = shared
      ? `<div class="row">
           <label>${h(t('field.building'))}<select data-draft="building">${F.BUILDINGS.map((b) => `<option value="${b}" ${d.building === b ? 'selected' : ''}>Haus ${b}</option>`).join('')}</select></label>
           <label>${h(t('field.area'))}<select data-draft="area">${F.SHARED_AREAS.map((a) => `<option value="${a.id}" ${d.area === a.id ? 'selected' : ''}>${h(F.areaLabel(a.id))}</option>`).join('')}</select></label>
         </div>`
      : '';
    const entryQuestion = shared
      ? `<p class="muted">${h(t('new.sharedNoEntry'))}</p>`
      : `<fieldset class="inline"><legend>${h(t('field.entry'))}</legend>
           <label class="radio"><input type="radio" name="entry" value="yes" data-draft="entry" ${d.entry === 'yes' ? 'checked' : ''}> ${h(t('common.yes'))}</label>
           <label class="radio"><input type="radio" name="entry" value="no" data-draft="entry" ${d.entry !== 'yes' ? 'checked' : ''}> ${h(t('common.no'))}</label>
           <span class="muted">${h(t('new.entryDefault'))}</span></fieldset>`;
    const photos = d.photos.length
      ? `<ul class="files">${d.photos.map((p) => `<li>🖼 ${h(p)}</li>`).join('')}</ul>`
      : '';
    const body = `
      <form data-form="submitRequest" class="form">
        <fieldset class="inline"><legend>${h(t('field.location'))}</legend>
          <label class="radio"><input type="radio" name="locKind" value="room" data-draft="locKind" ${!shared ? 'checked' : ''}> ${h(t('field.myRoom', { room: user.room }))}</label>
          <label class="radio"><input type="radio" name="locKind" value="shared" data-draft="locKind" ${shared ? 'checked' : ''}> ${h(t('field.sharedArea'))}</label>
        </fieldset>
        ${sharedFields}
        <label><span>${h(t('field.problemType'))} <span class="muted">(BR-01)</span></span>
          <select data-draft="typeId" required>${typeOptions(d.typeId)}</select></label>
        ${type && type.danger ? `<div class="danger-box">⚠ ${h(t('danger.notice'))}</div>` : ''}
        ${duplicatesPanel(user, dups)}
        <label>${h(t('field.description'))}${type && type.descriptionRequired ? ' *' : ''}
          <textarea data-draft="description" maxlength="${R.maxDescription}" rows="4">${h(d.description)}</textarea>
          <span class="muted" id="desc-count">${h(t('new.chars', { n: d.description.length, max: R.maxDescription }))}</span></label>
        <label>${h(t('field.photos', { max: R.maxPhotos }))}
          <input type="file" accept="image/*" multiple data-files="photos"></label>
        ${photos}
        ${entryQuestion}
        <button class="btn primary">${h(t('new.submit'))}</button>
      </form>`;
    return card(t('new.title'), badge(['PT02', 'R02'], ['PT03', 'R03']), body);
  };

  /* ---------- PT12 / PT13 / PT09: my requests ---------- */

  function residentActions(user, req) {
    const parts = [];
    const reporter = req.residentId === user.id;
    if (req.visit && !req.visit.confirmed && reporter) {
      parts.push(`<div class="callout">${h(t('my.visitPending', { when: visitWindow(req.visit) }))}
        <button class="btn primary sm" data-action="confirmVisit" data-id="${req.id}">${h(t('my.confirmVisit'))}</button>${badge(['PT09', 'R09'])}</div>`);
    }
    if (req.status === 'resolved' && reporter) {
      const closesAt = req.resolvedAt + R.confirmDays * DAY;
      parts.push(`<div class="callout">${h(t('my.resolvedAsk', { when: F.fmtDate(closesAt) }))} ${badge(['PT13', 'R13'])}
        <div class="row gap">
          <button class="btn primary sm" data-action="residentConfirm" data-id="${req.id}">${h(t('my.confirmFixed'))}</button>
          <form data-form="reopen" data-id="${req.id}" class="row gap grow">
            <input name="comment" placeholder="${h(t('my.reopenComment'))}" class="grow">
            <button class="btn sm">${h(t('my.reopen'))}</button>
          </form>
        </div></div>`);
    }
    return parts.join('');
  }

  V.myRequests = (user) => {
    const mine = S().requests.filter((r) => F.can.see(user, r)).sort((a, b) => b.createdAt - a.createdAt);
    if (!mine.length) return card(t('my.title'), badge(['PT12', 'R12']), `<p class="muted">${h(t('my.empty'))}</p>`);
    const items = mine
      .map((req) => {
        const emails = S().outbox.filter((m) => m.toId === user.id && m.subject.includes(req.id));
        const visit = req.visit && req.visit.confirmed
          ? `<p>📅 ${h(t('my.visitConfirmed', { when: visitWindow(req.visit) }))}</p>` : '';
        return `<article class="req">
          <header><strong>${req.id}</strong> ${statusPill(req.status)} ${urgencyPill(req.urgency)}
            <span>${h(F.typeLabel(req.typeId))} · ${h(F.locLabel(req.location))}</span>
            ${req.residentId !== user.id ? `<span class="tag">${h(t('my.linked'))}</span>` : ''}</header>
          ${visit}
          ${residentActions(user, req)}
          <div class="cols">
            <div><h3>${h(t('my.timeline'))}</h3>
              ${historyList(user, req, (e) => ['submitted', 'status', 'visitScheduled', 'visitProposed', 'visitConfirmed', 'comment'].includes(e.type))}</div>
            <div><h3>${h(t('my.emails'))}</h3>
              <ul class="mini">${emails.map((m) => `<li><time>${h(F.fmtDate(m.at))}</time> ✉ ${h(m.subject)}</li>`).join('') || `<li class="muted">${h(t('outbox.empty'))}</li>`}</ul></div>
          </div></article>`;
      })
      .join('');
    return card(t('my.title'), badge(['PT12', 'R12'], ['PT13', 'R13']), items);
  };

  /* ---------- PT05: privacy ---------- */

  V.privacy = (user) =>
    card(
      t('privacy.title'),
      badge(['PT05', 'R05']),
      `<ul class="plain">
         <li>${h(t('privacy.body1'))}</li>
         <li>${h(t('privacy.body2'))}</li>
         <li>${h(t('privacy.body3', { months: R.retentionMonths }))}</li>
       </ul>
       <h3>${h(t('privacy.yourData'))}</h3>
       <table class="kv"><tbody>
         <tr><th>${h(t('field.name'))}</th><td>${h(user.name)}</td></tr>
         <tr><th>${h(t('login.email'))}</th><td>${h(user.email)}</td></tr>
         <tr><th>${h(t('field.room'))}</th><td>${h(user.room)}</td></tr>
         <tr><th>${h(t('field.tenancyEnd'))}</th><td>${user.tenancyEnd ? h(F.fmtDay(user.tenancyEnd)) : h(t('common.none'))}</td></tr>
         <tr><th>${h(t('my.title'))}</th><td>${S().requests.filter((r) => r.affected.includes(user.id)).length}</td></tr>
       </tbody></table>`,
    );

  /* ---------- PT10 / PT11: caretaker worklist ---------- */

  function quickStatusForm(user, req, queued) {
    const status = queued ? queued.status : req.status;
    const buttons = [];
    if (['assigned', 'scheduled'].includes(status)) {
      buttons.push(`<button class="btn sm" name="status" value="inprogress">${h(t('work.setInProgress'))}</button>`);
    }
    if (['assigned', 'scheduled', 'inprogress'].includes(status)) {
      buttons.push(`<button class="btn sm primary" name="status" value="resolved">${h(t('work.setResolved'))}</button>`);
    }
    if (!buttons.length) return '';
    return `<form data-form="quickStatus" data-id="${req.id}" class="row gap">
      <input name="note" placeholder="${h(t('work.notePlaceholder'))}" class="grow">${buttons.join('')}</form>`;
  }

  V.worklist = (user) => {
    const offline = F.logic.isOffline(user);
    const queuedCount = S().queue.filter((q) => q.by === user.id).length;
    const list = F.logic.worklist(user);
    const banner = offline
      ? `<div class="flash warn">📴 ${h(t('work.offlineBanner', { n: queuedCount, s: R.syncSeconds }))} ${badge(['PT11', 'R11'])}</div>`
      : '';
    const rows = list
      .map((req) => {
        const queued = F.logic.queuedFor(user, req.id);
        const resident = F.find.user(req.residentId);
        const contact = F.can.seeContact(user, req)
          ? `${h(F.displayName(resident))} · ${h(resident && resident.email ? resident.email : '')}`
          : h(t('detail.hidden'));
        return `<article class="work ur-line-${req.urgency}">
          <div class="work-main">
            <div>${urgencyPill(req.urgency)} <strong>${req.id}</strong> ${statusPill(req.status)}
              ${queued ? `→ ${statusPill(queued.status)} <span class="tag warn">${h(t('work.pending'))}</span>` : ''}</div>
            <div class="title">${h(F.typeLabel(req.typeId))}</div>
            <div class="muted">${h(F.locLabel(req.location))} · 👥 ${h(t('new.affectedCount', { n: req.affected.length }))} · ⏱ ${h(t('field.waiting'))} ${h(F.fmtDur(S().now - req.createdAt))}</div>
            <div class="muted">${h(t('field.resident'))}: ${contact} ${badge(['PT05', 'R05'])}</div>
            ${req.visit ? `<div class="muted">📅 ${h(req.visit.confirmed ? visitWindow(req.visit) : t('detail.awaitingResident', { when: visitWindow(req.visit) }))}</div>` : ''}
          </div>
          <div class="work-side">
            ${quickStatusForm(user, req, queued)}
            <button class="btn ghost sm" data-action="openDetail" data-id="${req.id}">${h(t('common.details'))}</button>
          </div></article>`;
      })
      .join('');
    return banner + card(
      t('work.title'),
      badge(['PT10', 'R10'], ['PT11', 'R11']),
      `<p class="muted">${h(t('work.sorted'))}</p>${rows || `<p class="muted">${h(t('work.empty'))}</p>`}`,
    );
  };

  /* ---------- PT06 / PT07 / PT08: triage board ---------- */

  V.triage = (user) => {
    const filter = F.ui.triageFilter || 'open';
    const all = S().requests.slice().sort((a, b) => b.createdAt - a.createdAt);
    const shown = all.filter((r) => {
      if (filter === 'unassigned') return !r.assignee && r.status !== 'closed';
      if (filter === 'open') return r.status !== 'closed';
      return true;
    });
    const working = F.util.isWorkingTime(S().now);
    const onCall = `<form data-form="onCall" class="row gap wrap">
        <label class="inline-label">${h(t('triage.onCall'))}
          <select name="caretaker">${F.find.caretakers().map((c) => `<option value="${c.id}" ${S().onCallId === c.id ? 'selected' : ''}>${h(c.name)}</option>`).join('')}</select></label>
        <button class="btn sm">${h(t('common.save'))}</button>
        ${badge(['PT08', 'R08'])}
      </form>
      <p class="muted">${h(working ? t('triage.workingNow', { start: R.workStartHour, end: R.workEndHour }) : t('triage.outsideNow'))}</p>`;
    const filters = ['open', 'unassigned', 'all']
      .map((f) => `<button class="chip ${filter === f ? 'on' : ''}" data-action="triageFilter" data-filter="${f}">${h(t(`triage.filter${f[0].toUpperCase()}${f.slice(1)}`))}</button>`)
      .join('');
    const rows = shown
      .map((r) => `<tr class="${r.escalatedAt && r.status === 'submitted' ? 'row-alert' : ''}">
          <td><strong>${r.id}</strong></td>
          <td>${h(F.fmtDate(r.createdAt))}</td>
          <td>${h(F.typeLabel(r.typeId))}<div class="muted">${h(F.locLabel(r.location))}</div></td>
          <td>${urgencyPill(r.urgency)}${r.urgencyConfirmed ? '' : ` <span class="tag">BR-01</span>`}</td>
          <td>${statusPill(r.status)}${r.escalatedAt && r.status === 'submitted' ? ` <span class="tag danger">${h(t('triage.escalated'))}</span>` : ''}</td>
          <td>${h(assigneeName(r))}</td>
          <td class="num">${r.affected.length}</td>
          <td><button class="btn ghost sm" data-action="openDetail" data-id="${r.id}">${h(t('common.details'))}</button></td>
        </tr>`)
      .join('');
    const table = shown.length
      ? `<div class="table-wrap"><table class="grid"><thead><tr>
          <th>${h(t('field.id'))}</th><th>${h(t('field.created'))}</th><th>${h(t('field.type'))}</th><th>${h(t('field.urgency'))}</th>
          <th>${h(t('field.status'))}</th><th>${h(t('field.assignee'))}</th><th>${h(t('field.affected'))}</th><th></th>
        </tr></thead><tbody>${rows}</tbody></table></div>`
      : `<p class="muted">${h(t('triage.empty'))}</p>`;
    return card(t('triage.title'), badge(['PT06', 'R06'], ['PT07', 'R07'], ['PT08', 'R08']),
      `${onCall}<div class="chips">${filters}</div>${table}`);
  };

  /* ---------- PT05: read-only list for housing office and head of operations ---------- */

  V.allRequests = (user) => {
    const rows = S().requests
      .slice()
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((r) => {
        const resident = F.find.user(r.residentId);
        const name = F.can.seeContact(user, r) ? F.displayName(resident) : t('detail.hidden');
        return `<tr><td><strong>${r.id}</strong></td><td>${h(F.fmtDate(r.createdAt))}</td>
          <td>${h(F.typeLabel(r.typeId))}<div class="muted">${h(F.locLabel(r.location))}</div></td>
          <td>${urgencyPill(r.urgency)}</td><td>${statusPill(r.status)}</td><td>${h(name)}</td>
          <td><button class="btn ghost sm" data-action="openDetail" data-id="${r.id}">${h(t('common.details'))}</button></td></tr>`;
      })
      .join('');
    return card(t('all.title'), badge(['PT05', 'R05']),
      `<p class="muted">${h(t('detail.readOnly'))}</p>
       <div class="table-wrap"><table class="grid"><thead><tr><th>${h(t('field.id'))}</th><th>${h(t('field.created'))}</th>
       <th>${h(t('field.type'))}</th><th>${h(t('field.urgency'))}</th><th>${h(t('field.status'))}</th><th>${h(t('field.resident'))}</th><th></th></tr></thead>
       <tbody>${rows}</tbody></table></div>`);
  };

  /* ---------- PT09: room entry log ---------- */

  V.entryLog = (user) => {
    const entries = [];
    S().requests.forEach((r) => r.entries.forEach((e) => entries.push({ r, e })));
    entries.sort((a, b) => b.e.at - a.e.at);
    const rows = entries
      .map(({ r, e }) => `<tr><td>${h(F.fmtDate(e.at))}</td><td><strong>${r.id}</strong></td><td>${h(F.locLabel(r.location))}</td>
        <td>${h(personName(user, r, e.by))}</td><td>${e.emergency ? `<span class="tag danger">${h(t('entries.emergency'))}</span>` : ''}</td></tr>`)
      .join('');
    return card(t('entries.title'), badge(['PT09', 'R09']),
      entries.length
        ? `<div class="table-wrap"><table class="grid"><thead><tr><th>${h(t('field.when'))}</th><th>${h(t('field.id'))}</th>
           <th>${h(t('field.location'))}</th><th>${h(t('field.by'))}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
        : `<p class="muted">${h(t('entries.empty'))}</p>`);
  };

  /* ---------- PT01: housing office accounts ---------- */

  V.accounts = () => {
    const residents = S().users.filter((u) => u.role === 'resident');
    const statusOf = (u) => {
      if (u.anonymized) return `<span class="tag">${h(t('accounts.anonymized'))}</span>`;
      if (u.active) return `<span class="tag ok">${h(t('accounts.active'))}</span>`;
      if (u.activation && S().now > u.activation.expires) return `<span class="tag danger">${h(t('accounts.expired'))}</span>`;
      return `<span class="tag warn">${h(t('accounts.pending', { when: F.fmtDate(u.activation.expires) }))}</span>`;
    };
    const rows = residents
      .map((u) => `<tr><td>${h(F.displayName(u))}</td><td>${h(u.email || t('common.none'))}</td><td>${h(u.anonymized ? t('common.none') : u.room)}</td>
        <td>${u.tenancyEnd ? h(F.fmtDay(u.tenancyEnd)) : h(t('common.none'))}</td><td>${statusOf(u)}</td></tr>`)
      .join('');
    const defaultEnd = V.toDateInput(F.util.addMonths(S().now, 12));
    return card(t('accounts.title'), badge(['PT01', 'R01'], ['PT05', 'R05']),
      `<form data-form="createResident" class="form grid-form">
         <label>${h(t('field.name'))}<input name="name" required></label>
         <label>${h(t('field.email'))}<input name="email" type="email" required></label>
         <label>${h(t('field.room'))}<input name="room" pattern="[ABCabc]-[0-9]-[0-9]{2}" placeholder="B-3-12" required></label>
         <label>${h(t('field.tenancyEnd'))}<input name="tenancyEnd" type="date" value="${defaultEnd}"></label>
         <label>${h(t('field.language'))}<select name="lang"><option value="en">${h(t('lang.en'))}</option><option value="de">${h(t('lang.de'))}</option></select></label>
         <button class="btn primary">${h(t('accounts.create'))}</button>
       </form>
       <div class="table-wrap"><table class="grid"><thead><tr><th>${h(t('field.name'))}</th><th>${h(t('login.email'))}</th><th>${h(t('field.room'))}</th>
         <th>${h(t('field.tenancyEnd'))}</th><th>${h(t('accounts.status'))}</th></tr></thead><tbody>${rows}</tbody></table></div>`);
  };

  /* ---------- PT14 / PT15: reports ---------- */

  V.defaultReportFilters = () => {
    const to = V.toDateInput(S().now);
    const from = V.toDateInput(S().now - 60 * DAY);
    return {
      r14: { from, to, building: 'all', urgency: 'all' },
      r15: { from, to },
    };
  };

  V.periodBounds = (f) => ({
    from: new Date(`${f.from}T00:00`).getTime(),
    to: new Date(`${f.to}T00:00`).getTime() + DAY,
  });

  V.r14Figures = (result) => [
    [t('r14.count'), String(result.count)],
    [t('r14.firstMedian'), F.fmtDur(result.firstMedian)],
    [t('r14.firstP90'), F.fmtDur(result.firstP90)],
    [t('r14.resMedian'), F.fmtDur(result.resMedian)],
    [t('r14.resP90'), F.fmtDur(result.resP90)],
    [t('r14.firstMet'), result.firstMet === null ? t('common.none') : `${result.firstMet} %`],
    [t('r14.resMet'), result.resMet === null ? t('common.none') : `${result.resMet} %`],
  ];

  function periodFields(f) {
    return `<label>${h(t('field.from'))}<input type="date" name="from" value="${h(f.from)}" required></label>
      <label>${h(t('field.to'))}<input type="date" name="to" value="${h(f.to)}" required></label>`;
  }

  V.reports = () => {
    const filters = F.ui.reportFilters;
    const f14 = filters.r14;
    const f15 = filters.r15;
    const r14 = F.logic.handlingReport({ ...V.periodBounds(f14), building: f14.building, urgency: f14.urgency });
    const r15 = F.logic.volumeReport(V.periodBounds(f15));

    const r14Table = r14.count
      ? `<table class="kv"><tbody>${V.r14Figures(r14).map(([k, v]) => `<tr><th>${h(k)}</th><td class="num">${h(v)}</td></tr>`).join('')}</tbody></table>`
      : `<p class="muted">${h(t('reports.noData'))}</p>`;
    const r14Card = card(t('r14.title'), badge(['PT14', 'R14']),
      `<form data-form="r14" class="form grid-form">
         ${periodFields(f14)}
         <label>${h(t('field.building'))}<select name="building"><option value="all">${h(t('common.all'))}</option>${F.BUILDINGS.map((b) => `<option value="${b}" ${f14.building === b ? 'selected' : ''}>Haus ${b}</option>`).join('')}</select></label>
         <label>${h(t('field.urgency'))}<select name="urgency"><option value="all">${h(t('common.all'))}</option>${F.URGENCIES.map((u) => `<option value="${u}" ${f14.urgency === u ? 'selected' : ''}>${h(F.urgencyLabel(u))}</option>`).join('')}</select></label>
         <button class="btn primary">${h(t('reports.generate'))}</button>
       </form>
       ${r14Table}
       <p class="muted small">${h(t('r14.note'))}</p>
       <button class="btn" data-action="exportR14" ${r14.count ? '' : 'disabled'}>⬇ ${h(t('reports.export'))}</button>`);

    const totals = r15.rows.reduce((acc, row) => ({ new: acc.new + row.new, closed: acc.closed + row.closed, open: acc.open + row.open }), { new: 0, closed: 0, open: 0 });
    const r15Rows = r15.rows
      .map((row) => `<tr><td>Haus ${row.building}</td><td>${h(F.catLabel(row.cat))}</td><td class="num">${row.new}</td><td class="num">${row.closed}</td><td class="num">${row.open}</td></tr>`)
      .join('');
    const oldest = r15.oldest
      .map(({ req, days }) => `<tr><td><strong>${req.id}</strong></td><td>${h(F.typeLabel(req.typeId))}<div class="muted">${h(F.locLabel(req.location))}</div></td>
        <td>${statusPill(req.status)}</td><td class="num">${days}</td></tr>`)
      .join('');
    const r15Card = card(t('r15.title'), badge(['PT15', 'R15']),
      `<form data-form="r15" class="form grid-form">${periodFields(f15)}<button class="btn primary">${h(t('reports.generate'))}</button></form>
       <div class="table-wrap"><table class="grid"><thead><tr><th>${h(t('field.building'))}</th><th>${h(t('r15.category'))}</th>
         <th>${h(t('r15.new'))}</th><th>${h(t('r15.closed'))}</th><th>${h(t('r15.open'))}</th></tr></thead>
         <tbody>${r15Rows}</tbody>
         <tfoot><tr><th colspan="2">${h(t('r15.total'))}</th><th class="num">${totals.new}</th><th class="num">${totals.closed}</th><th class="num">${totals.open}</th></tr></tfoot></table></div>
       <h3>${h(t('r15.oldest'))}</h3>
       <div class="table-wrap"><table class="grid"><thead><tr><th>${h(t('field.id'))}</th><th>${h(t('field.type'))}</th><th>${h(t('field.status'))}</th><th>${h(t('r15.days'))}</th></tr></thead>
         <tbody>${oldest}</tbody></table></div>
       <button class="btn" data-action="exportR15">⬇ ${h(t('reports.export'))}</button>`);
    return r14Card + r15Card;
  };

  /* ---------- request detail (staff) ---------- */

  function urgencySection(user, req) {
    if (!F.can.triage(user) || req.status === 'closed') {
      return `<p>${urgencyPill(req.urgency)} <span class="muted">${h(t('detail.suggested', { u: F.urgencyLabel(req.suggestedUrgency) }))}</span></p>`;
    }
    return `<p>${urgencyPill(req.urgency)} <span class="muted">${h(t('detail.suggested', { u: F.urgencyLabel(req.suggestedUrgency) }))}</span>
        ${req.urgencyConfirmed ? `<span class="tag ok">${h(t('detail.confirmed'))}</span>` : `<button class="btn sm" data-action="confirmUrgency" data-id="${req.id}">${h(t('detail.confirmUrgency'))}</button>`}</p>
      <form data-form="changeUrgency" data-id="${req.id}" class="row gap wrap">
        <select name="urgency">${F.URGENCIES.map((u) => `<option value="${u}" ${u === req.urgency ? 'selected' : ''}>${h(F.urgencyLabel(u))}</option>`).join('')}</select>
        <input name="reason" placeholder="${h(t('field.reason'))} *" class="grow">
        <button class="btn sm">${h(t('detail.changeUrgency'))}</button>
      </form>`;
  }

  function assignSection(user, req) {
    const current = req.assignee ? `${req.assignee.kind}:${req.assignee.id}` : '';
    const contractorState = req.contractor
      ? `<p class="muted">${h(req.contractor.completedAt ? t('detail.contractorDone') : req.contractor.accepted ? t('detail.contractorAccepted') : '')}</p>`
      : '';
    if (!F.can.triage(user) || ['resolved', 'closed'].includes(req.status)) {
      return `<p>${h(assigneeName(req))}</p>${contractorState}`;
    }
    return `<form data-form="assign" data-id="${req.id}" class="row gap wrap">
        <select name="assignee">
          <optgroup label="${h(t('detail.caretakers'))}">${F.find.caretakers().map((c) => `<option value="caretaker:${c.id}" ${current === `caretaker:${c.id}` ? 'selected' : ''}>${h(c.name)}</option>`).join('')}</optgroup>
          <optgroup label="${h(t('detail.contractors'))}">${S().contractors.map((c) => `<option value="contractor:${c.id}" ${current === `contractor:${c.id}` ? 'selected' : ''}>${h(c.name)}</option>`).join('')}</optgroup>
        </select>
        <button class="btn sm primary">${h(req.assignee ? t('detail.reassign') : t('detail.assign'))}</button>
      </form>
      <p class="muted">${h(t('field.assignee'))}: ${h(assigneeName(req))}</p>${contractorState}`;
  }

  function defaultVisitStart(req) {
    const lead = req.urgency === 'urgent' ? HOUR : R.noticeHours * HOUR + HOUR;
    const d = new Date(S().now + lead);
    d.setMinutes(0, 0, 0);
    return d.getTime();
  }

  function visitSection(user, req) {
    const canWork = F.can.work(user, req);
    const offline = F.logic.isOffline(user);
    const rule = F.logic.scheduleHint(req);
    const hint = rule === 'shared' ? t('detail.hintShared') : rule === 'yes' ? t('detail.hintYes', { h: R.noticeHours }) : t('detail.hintNo');
    let html = `<p class="muted">${h(hint)}</p>`;
    if (req.visit) {
      html += `<p>📅 ${h(req.visit.confirmed ? visitWindow(req.visit) : t('detail.awaitingResident', { when: visitWindow(req.visit) }))}</p>`;
    }
    if (canWork && ['assigned', 'scheduled'].includes(req.status)) {
      if (offline) {
        html += `<p class="muted">${h(t('detail.offlineOnly'))}</p>`;
      } else {
        const start = defaultVisitStart(req);
        html += `<form data-form="schedule" data-id="${req.id}" class="row gap wrap">
          <label class="inline-label">${h(t('detail.start'))}<input type="datetime-local" name="start" value="${V.toDateTimeInput(start)}" required></label>
          <label class="inline-label">${h(t('detail.end'))}<input type="datetime-local" name="end" value="${V.toDateTimeInput(start + 2 * HOUR)}" required></label>
          <button class="btn sm primary">${h(t('detail.schedule'))}</button></form>`;
      }
    }
    const canEnter = canWork && !offline && req.location.kind === 'room' && req.visit && req.visit.confirmed && ['scheduled', 'inprogress'].includes(req.status);
    if (canEnter) {
      html += `<button class="btn sm" data-action="recordEntry" data-id="${req.id}">🚪 ${h(t('detail.recordEntry'))}</button>`;
    }
    const entries = req.entries.length
      ? `<ul class="mini">${req.entries.map((e) => `<li><time>${h(F.fmtDate(e.at))}</time> ${h(personName(user, req, e.by))}${e.emergency ? ` <span class="tag danger">${h(t('entries.emergency'))}</span>` : ''}</li>`).join('')}</ul>`
      : `<p class="muted">${h(t('detail.noEntries'))}</p>`;
    html += `<h4>${h(t('detail.entries'))}</h4>${entries}`;

    const emergency = F.logic.emergencyEntryState(req);
    if (F.can.triage(user) && emergency.eligible) {
      html += `<div class="danger-box"><strong>${h(t('detail.emergencyTitle'))}</strong>
        <p>${h(t('detail.emergencyHint', { m: R.emergencyContactMinutes }))}</p>
        ${emergency.ready
          ? `<form data-form="emergencyEntry" data-id="${req.id}"><label class="radio"><input type="checkbox" name="contactFailed"> ${h(t('detail.emergencyCheck', { m: R.emergencyContactMinutes }))}</label>
             <button class="btn sm danger">${h(t('detail.emergencyButton'))}</button></form>`
          : `<p class="muted">${h(t('detail.emergencyWait', { m: R.emergencyContactMinutes, when: F.fmtDate(emergency.availableAt) }))}</p>`}
      </div>`;
    }
    return html;
  }

  function statusSection(user, req) {
    if (!F.can.work(user, req)) return '';
    const queued = F.logic.queuedFor(user, req.id);
    const form = quickStatusForm(user, req, queued);
    if (!form) return '';
    return `<section class="sub"><h3>${h(t('detail.statusTitle'))} ${badge(['PT10', 'R10'])}</h3>${form}</section>`;
  }

  V.detail = (user, req) => {
    if (!req || !F.can.see(user, req)) return '';
    const resident = F.find.user(req.residentId);
    const contact = F.can.seeContact(user, req)
      ? `${h(F.displayName(resident))}${resident && resident.email ? ` · ${h(resident.email)}` : ''}`
      : `<span class="muted">${h(t('detail.hidden'))}</span>`;
    const entry = req.entryAllowed === null ? t('detail.notApplicable') : t(req.entryAllowed ? 'common.yes' : 'common.no');
    const readOnly = ['office', 'ops'].includes(user.role) ? `<p class="flash info">${h(t('detail.readOnly'))}</p>` : '';
    return `
      <div class="modal-backdrop" data-action="closeDetail"></div>
      <div class="modal" role="dialog" aria-modal="true" aria-label="${h(t('detail.title', { id: req.id }))}">
        <header class="card-h"><h2>${h(t('detail.title', { id: req.id }))}</h2>
          <button class="btn ghost sm" data-action="closeDetail">✕ ${h(t('common.close'))}</button></header>
        ${flash(true)}
        ${readOnly}
        <div class="detail-head">${statusPill(req.status)} ${urgencyPill(req.urgency)}
          <strong>${h(F.typeLabel(req.typeId))}</strong> · ${h(F.locLabel(req.location))}
          ${req.escalatedAt ? `<span class="tag danger">${h(t('detail.escalated', { when: F.fmtDate(req.escalatedAt) }))}</span>` : ''}</div>
        <table class="kv"><tbody>
          <tr><th>${h(t('field.resident'))}</th><td>${contact} ${badge(['PT05', 'R05'])}</td></tr>
          <tr><th>${h(t('field.created'))}</th><td>${h(F.fmtDate(req.createdAt))}</td></tr>
          <tr><th>${h(t('field.description'))}</th><td>${h(req.description || t('common.none'))}</td></tr>
          <tr><th>${h(t('detail.photos'))}</th><td>${req.photos.length ? req.photos.map((p) => `🖼 ${h(p)}`).join(', ') : h(t('common.none'))}</td></tr>
          <tr><th>${h(t('detail.entryAnswer'))}</th><td>${h(entry)}</td></tr>
          <tr><th>${h(t('field.affected'))}</th><td>${req.affected.length}</td></tr>
        </tbody></table>
        <div class="cols">
          <section class="sub"><h3>${h(t('detail.urgencyTitle'))} ${badge(['PT06', 'R06'])}</h3>${urgencySection(user, req)}</section>
          <section class="sub"><h3>${h(t('detail.assignTitle'))} ${badge(['PT07', 'R07'])}</h3>${assignSection(user, req)}</section>
        </div>
        ${statusSection(user, req)}
        <section class="sub"><h3>${h(t('detail.visitTitle'))} ${badge(['PT09', 'R09'])}</h3>${visitSection(user, req)}</section>
        <section class="sub"><h3>${h(t('detail.history'))}</h3>${historyList(user, req)}</section>
      </div>`;
  };

  /* ---------- PT07: contractor secure link ---------- */

  V.contractor = (token) => {
    const view = F.logic.contractorView(token);
    const back = `<button class="btn ghost" data-action="closeRoute">${h(t('common.back'))}</button>`;
    if (view.state !== 'active') {
      return card(t('contractor.title', { id: view.req ? view.req.id : '' }), badge(['PT07', 'R07']),
        `<div class="flash error">${h(t(view.state === 'invalid' ? 'contractor.invalid' : 'contractor.inactive'))}</div>${back}`);
    }
    const { req, contractor } = view;
    const entry = req.entryAllowed === null ? t('detail.notApplicable') : t(req.entryAllowed ? 'common.yes' : 'common.no');
    const state = req.contractor.completedAt
      ? `<div class="flash ok">${h(t('contractor.completed'))}</div>`
      : `<div class="row gap">
           ${req.contractor.accepted ? `<span class="tag ok">${h(t('contractor.accepted'))}</span>` : `<button class="btn primary" data-action="contractorAccept" data-token="${h(token)}">${h(t('contractor.accept'))}</button>`}
           <button class="btn" data-action="contractorComplete" data-token="${h(token)}">${h(t('contractor.complete'))}</button>
         </div>`;
    return card(t('contractor.title', { id: req.id }), badge(['PT07', 'R07'], ['PT05', 'R05']),
      `<p class="muted">${h(t('contractor.for', { name: contractor.name }))}</p>
       <table class="kv"><tbody>
         <tr><th>${h(t('field.location'))}</th><td>${h(F.locLabel(req.location))}</td></tr>
         <tr><th>${h(t('field.type'))}</th><td>${h(F.typeLabel(req.typeId))}</td></tr>
         <tr><th>${h(t('field.description'))}</th><td>${h(req.description || t('common.none'))}</td></tr>
         <tr><th>${h(t('field.urgency'))}</th><td>${urgencyPill(req.urgency)}</td></tr>
         <tr><th>${h(t('field.status'))}</th><td>${statusPill(req.status)}</td></tr>
         <tr><th>${h(t('contractor.rules'))}</th><td>${h(t('detail.entryAnswer'))}: ${h(entry)}</td></tr>
       </tbody></table>
       <p class="muted">${h(t('contractor.noName'))}</p>
       ${state}${back}`);
  };

  /* ---------- outbox (SRS 3.4) ---------- */

  V.outbox = (user) => {
    const mine = F.ui.outboxMine;
    const mails = S().outbox
      .filter((m) => !mine || m.toId === user.id)
      .slice()
      .sort((a, b) => b.at - a.at || b.id - a.id);
    const items = mails
      .map((m) => `<li class="mail ${m.id > F.ui.newMailsAfter ? 'new' : ''}">
          <div class="mail-h"><strong>${h(m.subject)}</strong></div>
          <div class="muted small">→ ${h(m.toName || '')} &lt;${h(m.toEmail || '')}&gt; · ${h(F.fmtDate(m.at))} · ${h(t('outbox.inLang', { lang: m.lang.toUpperCase() }))}</div>
          <pre>${h(m.body)}</pre>
          ${m.link ? `<button class="btn sm primary" data-action="openLink" data-type="${h(m.link.type)}" data-token="${h(m.link.token)}">🔗 ${h(t('outbox.openLink'))}</button>` : ''}
        </li>`)
      .join('');
    return `<header class="card-h"><h2>✉ ${h(t('outbox.title'))}</h2><span class="count">${mails.length}</span></header>
      <p class="muted small">${h(t('outbox.hint'))}</p>
      <label class="radio small"><input type="checkbox" data-action="outboxMine" ${mine ? 'checked' : ''}> ${h(t('outbox.mine'))}</label>
      <ul class="mails">${items || `<li class="muted">${h(t('outbox.empty'))}</li>`}</ul>`;
  };
})(window.FMR);
