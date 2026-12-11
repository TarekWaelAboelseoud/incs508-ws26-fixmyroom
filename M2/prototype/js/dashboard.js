/*
 * FixMyRoom prototype - F6 Maintenance Deadline Monitoring and Escalation,
 * the parts in this file:
 *   R19 / PT19  delay reason on an overdue request
 *   R20 / PT20  Maintenance Deadline Dashboard (counts, active requests,
 *               elapsed handling time, compliance rate)
 * Deadlines come from BR-02 (F.TARGETS) and are always measured from the
 * original submission time, so a reopened request keeps its deadlines (R16).
 */
window.FMR = window.FMR || {};

(function (F) {
  'use strict';

  const { DAY, HOUR } = F.TIME;
  const R = F.RULES;
  const L = F.logic;
  const V = F.views;
  const t = (key, params) => F.t(key, params);
  const S = () => F.state;
  const h = V.h;

  const fail = (key, params) => {
    throw new F.RuleError(t(key, params));
  };

  /* ---------- deadlines (BR-02) ---------- */

  /*
   * BR-02 time counting for the dashboard. The deadlines and the status come
   * from PT16 (L.deadlines, L.deadlineStatus). This file only adds how much of
   * the resolution time is used: Urgent counts continuous time, Normal and Low
   * count working time only (Mon-Fri 08:00-16:00, 8 hours = 1 working day).
   */
  const WORKDAY_HOURS = R.workEndHour - R.workStartHour;

  // working milliseconds between two times
  const workingTimeBetween = (from, to) => {
    let total = 0;
    const day = new Date(from);
    day.setHours(0, 0, 0, 0);
    while (day.getTime() < to) {
      const weekday = day.getDay();
      if (weekday >= 1 && weekday <= 5) {
        const open = new Date(day).setHours(R.workStartHour, 0, 0, 0);
        const close = new Date(day).setHours(R.workEndHour, 0, 0, 0);
        total += Math.max(0, Math.min(close, to) - Math.max(open, from));
      }
      day.setDate(day.getDate() + 1);
    }
    return total;
  };

  // share of the resolution time that has passed at time `at` (1 = 100 %)
  const shareUsed = (req, at) => {
    const target = F.TARGETS[req.urgency].resolution;
    return target.hours
      ? (at - req.createdAt) / (target.hours * HOUR)
      : workingTimeBetween(req.createdAt, at) / (target.workingDays * WORKDAY_HOURS * HOUR);
  };

  // deadlines and status at any time `at` (now by default), plus the share used
  L.deadlineInfo = (req, at = S().now) => {
    const due = L.deadlines(req);
    let status = 'within';
    if (at >= due.resolution) status = 'overdue';
    else if (at >= due.approaching) status = 'approaching';
    return { firstDue: due.firstResponse, resolutionDue: due.resolution, used: shareUsed(req, at), status };
  };

  const isActive = (req) => F.ACTIVE_STATUSES.includes(req.status);
  const isOverdue = (req) => L.deadlineStatus(req) === 'overdue';

  /* ---------- R19: delay reason ---------- */

  // the assigned caretaker, or the head caretaker when a contractor has the job
  L.canGiveDelayReason = (user, req) => {
    if (!user || !req.assignee || !isOverdue(req)) return false;
    if (req.assignee.kind === 'contractor') return user.role === 'head';
    return user.role === 'caretaker' && req.assignee.id === user.id;
  };

  L.saveDelayReason = (user, reqId, reason) => {
    const req = F.find.request(reqId);
    if (!req || !L.canGiveDelayReason(user, req)) fail('common.notAllowed');
    if (L.isOffline(user)) fail('f6.offline');
    const text = (reason || '').trim();
    if (!text) fail('f6.reasonRequired');
    req.delayReason = { text, at: S().now, by: user.id };
    L.record(req, { type: 'delayReason', by: user.id, text });
  };

  /* ---------- R20: dashboard figures ---------- */

  // BR-02: for a Resolved update made offline, the time it was recorded counts, not the sync time
  L.resolvedTimeFor = (req) => req.resolvedRecordedAt || req.resolvedAt;

  // requests resolved within target / all resolved requests, last 30 days
  L.complianceRate = () => {
    const since = S().now - R.complianceDays * DAY;
    const counted = S().requests.filter((req) => {
      const resolvedAt = L.resolvedTimeFor(req);
      return ['resolved', 'closed'].includes(req.status) && resolvedAt && resolvedAt >= since && resolvedAt <= S().now;
    });
    // resolved within target = resolved by the resolution deadline (BR-02: a Resolved request is not Overdue)
    const met = counted.filter((req) => L.resolvedTimeFor(req) <= L.deadlines(req).resolution);
    return {
      total: counted.length,
      met: met.length,
      rate: counted.length ? Math.round((100 * met.length) / counted.length) : null,
    };
  };

  const STATUS_ORDER = { overdue: 0, approaching: 1, within: 2 };

  L.dashboard = () => {
    const rows = S().requests
      .filter(isActive)
      .map((req) => ({ req, info: L.deadlineInfo(req), elapsed: S().now - req.createdAt }))
      .sort((a, b) => STATUS_ORDER[a.info.status] - STATUS_ORDER[b.info.status] || b.info.used - a.info.used);
    const counts = { within: 0, approaching: 0, overdue: 0 };
    rows.forEach((row) => {
      counts[row.info.status] += 1;
    });
    return { counts, rows, compliance: L.complianceRate() };
  };

  F.can.dashboard = (user) => !!user && ['head', 'ops'].includes(user.role);

  /* ---------- screens ---------- */

  // same look and texts as the PT16 deadline status
  const deadlineTag = (status) => `<span class="pill dl-${status}">${h(t(`deadline.${status}`))}</span>`;

  const percentText = (share) => `${Math.round(share * 100)} %`;

  const usedBar = (share) =>
    `<div class="used"><div class="used-bar"><span style="width:${Math.min(100, Math.round(share * 100))}%"></span></div>${h(percentText(share))}</div>`;

  // PT19: shown in the request detail window when the request is overdue or already has a reason
  V.delaySection = (user, req) => {
    const { badge } = V.parts;
    if (!isOverdue(req) && !req.delayReason) return '';
    const current = req.delayReason
      ? `<p>${h(req.delayReason.text)} <em class="muted">· ${h(F.displayName(F.find.user(req.delayReason.by)))}, ${h(F.fmtDate(req.delayReason.at))}</em></p>`
      : `<p class="muted">${h(t('f6.noReason'))}</p>`;
    const form = L.canGiveDelayReason(user, req)
      ? `<form data-form="delayReason" data-id="${req.id}" class="row gap">
           <input name="reason" class="grow" placeholder="${h(t('f6.reasonPlaceholder'))}" value="${h(req.delayReason ? req.delayReason.text : '')}">
           <button class="btn sm primary">${h(t('common.save'))}</button>
         </form>`
      : '';
    return `<section class="sub"><h3>${h(t('f6.delayTitle'))} ${badge(['PT19', 'R19'])}</h3>${current}${form}</section>`;
  };

  // PT20: Maintenance Deadline Dashboard
  V.dashboard = (user) => {
    const { card, badge, statusPill, urgencyPill, assigneeName } = V.parts;
    if (!F.can.dashboard(user)) return `<div class="flash error">${h(t('common.notAllowed'))}</div>`;
    const data = L.dashboard();
    const c = data.compliance;

    const tile = (label, value, extra = '') =>
      `<div class="stat ${extra}"><div class="stat-n">${h(value)}</div><div class="stat-l">${h(label)}</div></div>`;
    const tiles = `<div class="stats">
        ${tile(t('deadline.within'), data.counts.within, 'ok')}
        ${tile(t('deadline.approaching'), data.counts.approaching, 'warn')}
        ${tile(t('deadline.overdue'), data.counts.overdue, 'danger')}
        ${tile(t('f6.compliance'), c.rate === null ? t('f6.noData') : `${c.rate} %`)}
      </div>
      <p class="muted small">${h(c.total
        ? t('f6.complianceNote', { met: c.met, total: c.total, days: R.complianceDays })
        : t('f6.complianceNone', { days: R.complianceDays }))}
        ${h(t('f6.approachingNote', { p: Math.round(F.DEADLINE.approachingShare * 100) }))}</p>`;

    const rows = data.rows
      .map(({ req, info, elapsed }) => {
        const reason = req.delayReason
          ? h(req.delayReason.text)
          : info.status === 'overdue' ? `<span class="muted">${h(t('f6.noReason'))}</span>` : '';
        return `<tr class="${info.status === 'overdue' ? 'row-alert' : ''}">
          <td><strong>${req.id}</strong></td>
          <td>${h(F.typeLabel(req.typeId))}<div class="muted">${h(F.locLabel(req.location))}</div></td>
          <td>${urgencyPill(req.urgency)}<div>${statusPill(req.status)}</div></td>
          <td>${h(assigneeName(req))}</td>
          <td class="num">${h(F.fmtDur(elapsed))}</td>
          <td>${deadlineTag(info.status)}${usedBar(info.used)}<div class="muted small">${h(t('f6.due', { when: F.fmtDate(info.resolutionDue) }))}</div></td>
          <td>${reason}</td>
          <td><button class="btn ghost sm" data-action="openDetail" data-id="${req.id}">${h(t('common.details'))}</button></td>
        </tr>`;
      })
      .join('');
    const table = data.rows.length
      ? `<div class="table-wrap"><table class="grid"><thead><tr>
          <th>${h(t('field.id'))}</th><th>${h(t('field.type'))}</th><th>${h(t('field.urgency'))} / ${h(t('field.status'))}</th>
          <th>${h(t('field.assignee'))}</th><th>${h(t('f6.elapsed'))}</th><th>${h(t('deadline.status'))}</th>
          <th>${h(t('f6.delayTitle'))}</th><th></th>
        </tr></thead><tbody>${rows}</tbody></table></div>`
      : `<p class="muted">${h(t('f6.noActive'))}</p>`;

    return card(t('f6.title'), badge(['PT20', 'R20']),
      `${tiles}<h3>${h(t('f6.activeTitle'))}</h3>${table}`);
  };

  /* ---------- texts (R04) ---------- */

  F.addTexts('en', {
    'tab.dashboard': 'Deadline dashboard',
    'f6.title': 'Maintenance Deadline Dashboard',
    'f6.compliance': 'Compliance rate',
    'f6.noData': 'no data',
    'f6.complianceNote': '{met} of {total} requests resolved in the last {days} days were resolved within their BR-02 resolution target.',
    'f6.complianceNone': 'No request was resolved in the last {days} days.',
    'f6.approachingNote': '"Approaching" starts when {p} % of the resolution time is used (BR-02).',
    'f6.activeTitle': 'Active requests',
    'f6.noActive': 'There are no active requests.',
    'f6.elapsed': 'Elapsed handling time',
    'f6.used': 'Resolution time used',
    'f6.due': 'Due {when}',
    'f6.delayTitle': 'Delay reason',
    'f6.noReason': 'No reason given yet',
    'f6.reasonPlaceholder': 'Why is this request late?',
    'f6.reasonRequired': 'Please write a reason before saving.',
    'f6.reasonSaved': 'Delay reason saved.',
    'f6.offline': 'You are offline. Go online to save a delay reason.',
    'hist.delayReason': 'Delay reason: {text}',
  });

  F.addTexts('de', {
    'tab.dashboard': 'Fristen-Dashboard',
    'f6.title': 'Dashboard für Wartungsfristen',
    'f6.compliance': 'Einhaltungsquote',
    'f6.noData': 'keine Daten',
    'f6.complianceNote': '{met} von {total} Meldungen, die in den letzten {days} Tagen erledigt wurden, wurden innerhalb ihres BR-02-Ziels erledigt.',
    'f6.complianceNone': 'In den letzten {days} Tagen wurde keine Meldung erledigt.',
    'f6.approachingNote': '„Frist naht“ beginnt, wenn {p} % der Erledigungszeit verbraucht sind (BR-02).',
    'f6.activeTitle': 'Aktive Meldungen',
    'f6.noActive': 'Es gibt keine aktiven Meldungen.',
    'f6.elapsed': 'Bisherige Bearbeitungszeit',
    'f6.used': 'Verbrauchte Erledigungszeit',
    'f6.due': 'Fällig {when}',
    'f6.delayTitle': 'Grund der Verzögerung',
    'f6.noReason': 'Noch kein Grund angegeben',
    'f6.reasonPlaceholder': 'Warum ist diese Meldung verspätet?',
    'f6.reasonRequired': 'Bitte gib vor dem Speichern einen Grund an.',
    'f6.reasonSaved': 'Grund der Verzögerung gespeichert.',
    'f6.offline': 'Du bist offline. Geh online, um einen Grund zu speichern.',
    'hist.delayReason': 'Grund der Verzögerung: {text}',
  });
})(window.FMR);
