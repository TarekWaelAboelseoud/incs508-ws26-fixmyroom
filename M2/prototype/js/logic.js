/*
 * FixMyRoom prototype - domain logic. Each function carries out one
 * requirement and checks the BR-06 permissions before changing anything.
 * All data lives in the browser (localStorage); emails go to the outbox.
 */
window.FMR = window.FMR || {};

(function (F) {
  'use strict';

  const { MIN, HOUR, DAY } = F.TIME;
  const R = F.RULES;
  // own key for Milestone 2, so data saved by the M1 prototype is never loaded here
  const STORAGE_KEY = 'fixmyroom-prototype-m2';
  const S = () => F.state;

  class RuleError extends Error {}
  F.RuleError = RuleError;
  const fail = (key, params) => {
    throw new RuleError(F.t(key, params));
  };

  /* ---------- storage ---------- */

  F.store = {
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },
    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(S()));
      } catch (e) {
        // private mode or full storage: the demo still works for this page view
      }
    },
    clear() {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        // ignore
      }
    },
  };

  /* ---------- time helpers (BR-02) ---------- */

  const util = {
    token: () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10),
    isWorkingTime(ts) {
      const d = new Date(ts);
      const weekday = d.getDay();
      const hour = d.getHours() + d.getMinutes() / 60;
      return weekday >= 1 && weekday <= 5 && hour >= R.workStartHour && hour < R.workEndHour;
    },
    /*
     * BR-02: one working day is eight working hours (08:00-16:00, Monday to
     * Friday). Time outside working hours and at weekends does not count.
     * Example: Friday 15:00 + 8 working hours = Monday 15:00.
     */
    addWorkingHours(ts, hours) {
      let left = hours * HOUR;
      let t = ts;
      while (left > 0) {
        const d = new Date(t);
        const dayStart = new Date(t).setHours(R.workStartHour, 0, 0, 0);
        const dayEnd = new Date(t).setHours(R.workEndHour, 0, 0, 0);
        const weekend = d.getDay() === 0 || d.getDay() === 6;
        if (weekend || t >= dayEnd) {
          d.setDate(d.getDate() + 1);
          t = d.setHours(R.workStartHour, 0, 0, 0);
          continue;
        }
        if (t < dayStart) t = dayStart;
        const step = Math.min(left, dayEnd - t);
        t += step;
        left -= step;
      }
      return t;
    },
    addMonths(ts, months) {
      const d = new Date(ts);
      d.setMonth(d.getMonth() + months);
      return d.getTime();
    },
    // share < 1 gives an earlier point of the same target (BR-02 Approaching)
    deadline(start, target, share = 1) {
      if (target.hours) return start + target.hours * HOUR * share;
      const workingDayHours = R.workEndHour - R.workStartHour;
      return util.addWorkingHours(start, target.workingDays * workingDayHours * share);
    },
  };
  F.util = util;

  /* ---------- lookups ---------- */

  const find = {
    user: (id) => S().users.find((u) => u.id === id),
    contractor: (id) => S().contractors.find((c) => c.id === id),
    request: (id) => S().requests.find((r) => r.id === id),
    byToken: (token) => S().requests.find((r) => r.contractor && r.contractor.token === token),
    person(ref) {
      if (!ref) return null;
      return ref.kind === 'contractor' ? find.contractor(ref.id) : find.user(ref.id);
    },
    caretakers: () => S().users.filter((u) => u.role === 'caretaker'),
    head: () => S().users.find((u) => u.role === 'head'),
  };
  F.find = find;

  F.displayName = (person, lang = F.currentLang()) => {
    if (!person) return F.tl(lang, 'common.none');
    return person.anonymized ? F.tl(lang, 'anonymized') : person.name;
  };

  F.currentUser = () => find.user(S().currentUserId);

  /* ---------- BR-06 permissions ---------- */

  const isAssignedCaretaker = (user, req) =>
    user.role === 'caretaker' && req.assignee && req.assignee.kind === 'caretaker' && req.assignee.id === user.id;

  F.can = {
    see(user, req) {
      if (!user) return false;
      if (user.role === 'resident') return req.affected.includes(user.id);
      if (user.role === 'caretaker') return isAssignedCaretaker(user, req);
      return ['head', 'office', 'ops'].includes(user.role);
    },
    seeContact(user, req) {
      if (!user) return false;
      if (user.role === 'caretaker') return isAssignedCaretaker(user, req);
      return ['head', 'office'].includes(user.role);
    },
    triage: (user) => user && user.role === 'head',
    work: (user, req) => !!user && (user.role === 'head' || isAssignedCaretaker(user, req)),
    accounts: (user) => user && user.role === 'office',
    entryLog: (user) => user && ['head', 'office'].includes(user.role),
  };

  const requireThat = (allowed) => {
    if (!allowed) fail('common.notAllowed');
  };

  /* ---------- emails (SRS 3.4) ---------- */

  function sendMail(recipient, template, ctxFor, link, at) {
    if (!recipient || recipient.anonymized || !recipient.email) return;
    const lang = recipient.lang || 'en';
    const content = F.mail(template, lang, ctxFor(lang));
    S().mailSeq += 1;
    S().outbox.push({
      id: S().mailSeq,
      at: at === undefined ? S().now : at,
      toId: recipient.id,
      toName: recipient.name,
      toEmail: recipient.email,
      lang,
      template,
      subject: content.subject,
      body: content.body,
      link: link || null,
    });
  }

  const reqCtx = (req) => (lang) => ({
    id: req.id,
    type: F.typeLabel(req.typeId, lang),
    location: F.locLabel(req.location, lang),
    status: F.statusLabel(req.status, lang),
    urgency: F.urgencyLabel(req.urgency, lang),
    description: req.description || F.tl(lang, 'common.none'),
  });

  // Residents who receive a request's updates: the reporter and everyone linked (BR-04)
  const residentsOf = (req) =>
    req.affected.map(find.user).filter((u) => u && u.role === 'resident');

  function mailResidentsStatus(req, note) {
    const confirmBy = req.status === 'resolved' ? (req.resolvedRecordedAt || req.resolvedAt) + R.confirmDays * DAY : null;
    residentsOf(req).forEach((u) =>
      sendMail(u, 'status', (lang) => ({
        ...reqCtx(req)(lang),
        note,
        confirmBy: confirmBy ? F.fmtDate(confirmBy, lang) : null,
      })),
    );
  }

  /* ---------- request history ---------- */

  function record(req, entry) {
    req.history.push({ at: S().now, ...entry });
    req.version += 1;
  }

  function setStatus(req, status, by, extra) {
    req.status = status;
    record(req, { type: 'status', status, by, ...extra });
  }

  /* ---------- R08 urgent alert ---------- */

  function alertUrgent(req) {
    const onDuty = util.isWorkingTime(S().now);
    const recipients = onDuty ? find.caretakers() : [find.user(S().onCallId)].filter(Boolean);
    recipients.forEach((u) => sendMail(u, 'urgentAlert', reqCtx(req)));
    record(req, { type: 'alert', to: recipients.map((u) => u.id), onDuty });
  }

  /* ---------- housekeeping: runs whenever the clock moves ---------- */

  function escalateUnassignedUrgent() {
    const limit = F.TARGETS.urgent.first;
    S().requests
      .filter((r) => r.urgency === 'urgent' && r.status === 'submitted' && !r.escalatedAt)
      .filter((r) => S().now >= util.deadline(r.urgentSince, limit))
      .forEach((r) => {
        r.escalatedAt = S().now;
        record(r, { type: 'escalated' });
        sendMail(find.head(), 'escalation', reqCtx(r));
      });
  }

  function autoCloseResolved() {
    S().requests
      .filter((r) => r.status === 'resolved' && S().now >= (r.resolvedRecordedAt || r.resolvedAt) + R.confirmDays * DAY)
      .forEach((r) => {
        r.closedAt = S().now;
        setStatus(r, 'closed', null, { auto: true });
        mailResidentsStatus(r, null);
      });
  }

  function anonymizeFormerResidents() {
    S().users
      .filter((u) => u.role === 'resident' && !u.anonymized && u.tenancyEnd)
      .filter((u) => S().now >= util.addMonths(u.tenancyEnd, R.retentionMonths))
      .forEach((u) => {
        u.anonymized = true;
        u.name = null;
        u.email = null;
        u.password = null;
        u.active = false;
        S().sessions[u.id] = false;
      });
  }

  /* ---------- F6: deadlines (R16) and their notifications (R17, R18) ---------- */

  // R16 / BR-02: always counted from submission, so an urgency change recalculates
  // them from the same start and a reopening keeps them
  function deadlinesOf(req) {
    const target = F.TARGETS[req.urgency];
    return {
      firstResponse: util.deadline(req.createdAt, target.first),
      resolution: util.deadline(req.createdAt, target.resolution),
      approaching: util.deadline(req.createdAt, target.resolution, F.DEADLINE.approachingShare),
    };
  }

  // BR-02 deadline status; only active requests (Appendix A) have one
  function deadlineStatusOf(req) {
    if (!F.ACTIVE_STATUSES.includes(req.status)) return null;
    const due = deadlinesOf(req);
    if (S().now > due.resolution) return 'overdue';
    if (S().now >= due.approaching) return 'approaching';
    return 'within';
  }

  // R17: the assigned caretaker, or the head caretaker for a contractor job or no assignee
  function warningRecipient(req) {
    const caretakerJob = req.assignee && req.assignee.kind === 'caretaker';
    return caretakerJob ? find.user(req.assignee.id) : find.head();
  }

  const deadlineCtx = (req, due) => (lang) => ({
    ...reqCtx(req)(lang),
    due: F.fmtDate(due, lang),
  });

  /*
   * Each notice is sent once per deadline. The deadline it was sent for is
   * stored, so a changed urgency (new deadline) can warn again.
   */
  function watchDeadlines() {
    S().requests.forEach((r) => {
      const status = deadlineStatusOf(r);
      if (status !== 'approaching' && status !== 'overdue') return;
      const due = deadlinesOf(r).resolution;
      if (status === 'approaching' && r.deadlineWarnedFor !== due) {
        const recipient = warningRecipient(r);
        r.deadlineWarnedFor = due;
        record(r, { type: 'deadlineWarning', to: recipient ? recipient.id : null });
        sendMail(recipient, 'deadlineWarning', deadlineCtx(r, due));
      }
      if (status === 'overdue' && r.overdueNotifiedFor !== due) {
        r.overdueNotifiedFor = due;
        record(r, { type: 'overdue' });
        sendMail(find.head(), 'overdueNotice', deadlineCtx(r, due));
      }
    });
  }

  function housekeeping() {
    escalateUnassignedUrgent();
    autoCloseResolved();
    anonymizeFormerResidents();
    watchDeadlines();
  }

  /* ---------- public operations ---------- */

  const L = {};
  F.logic = L;

  L.housekeeping = housekeeping;
  L.sendMail = sendMail;
  L.reqCtx = reqCtx;
  L.record = record;
  L.deadlines = deadlinesOf;
  L.deadlineStatus = deadlineStatusOf;
  L.warningRecipient = warningRecipient;

  // every user action takes one simulated minute, so history stays in order
  L.afterAction = () => {
    S().now += MIN;
    housekeeping();
  };

  L.advance = (ms) => {
    S().now += ms;
    housekeeping();
  };

  /* R01: accounts, activation, login */

  const ROOM_PATTERN = /^[ABC]-\d-\d{2}$/;

  L.createResident = (user, data) => {
    requireThat(F.can.accounts(user));
    const name = (data.name || '').trim();
    const email = (data.email || '').trim().toLowerCase();
    const room = (data.room || '').trim().toUpperCase();
    if (!name || !email) fail('accounts.nameRequired');
    if (!ROOM_PATTERN.test(room)) fail('accounts.badRoom');
    if (S().users.some((u) => u.email && u.email.toLowerCase() === email)) fail('accounts.exists');
    const resident = {
      id: `u-${util.token()}`,
      role: 'resident',
      name,
      email,
      room,
      building: room[0],
      lang: data.lang === 'de' ? 'de' : 'en',
      password: null,
      active: false,
      tenancyEnd: data.tenancyEnd || null,
      activation: { token: util.token(), expires: S().now + R.activationHours * HOUR },
    };
    S().users.push(resident);
    sendMail(
      resident,
      'activation',
      () => ({ name, room, hours: R.activationHours }),
      { type: 'activate', token: resident.activation.token },
    );
    return resident;
  };

  L.activationState = (token) => {
    const user = S().users.find((u) => u.activation && u.activation.token === token);
    if (!user) return { state: 'invalid' };
    if (user.active) return { state: 'used', user };
    if (S().now > user.activation.expires) return { state: 'expired', user };
    return { state: 'valid', user };
  };

  L.activate = (token, password) => {
    const result = L.activationState(token);
    if (result.state !== 'valid') fail(`activate.${result.state}`, { hours: R.activationHours });
    if ((password || '').length < R.minPasswordLength) fail('activate.short', { n: R.minPasswordLength });
    result.user.password = password;
    result.user.active = true;
    return result.user;
  };

  L.login = (email, password) => {
    const wanted = (email || '').trim().toLowerCase();
    const user = S().users.find(
      (u) => u.role === 'resident' && u.active && u.email && u.email.toLowerCase() === wanted,
    );
    if (!user || user.password !== password) fail('login.failed');
    S().sessions[user.id] = true;
    S().currentUserId = user.id;
    S().lang = user.lang; // R04: the next login opens in the chosen language
    return user;
  };

  L.logout = (user) => {
    S().sessions[user.id] = false;
  };

  /* R04: language */

  L.setLanguage = (lang) => {
    S().lang = lang;
    const user = F.currentUser();
    if (user) user.lang = lang;
  };

  /* R02: submit a request */

  const sameLocation = (a, b) =>
    a.kind === b.kind &&
    a.building === b.building &&
    (a.kind === 'room' ? a.room === b.room : a.area === b.area);

  L.locationFromDraft = (user, draft) =>
    draft.locKind === 'shared'
      ? { kind: 'shared', building: draft.building, area: draft.area }
      : { kind: 'room', building: user.building, room: user.room };

  /* R03 / BR-04: open requests with the same location and problem type */
  L.findDuplicates = (location, typeId) =>
    S().requests.filter(
      (r) => r.status !== 'closed' && r.typeId === typeId && sameLocation(r.location, location),
    );

  L.submitRequest = (user, draft) => {
    requireThat(user && user.role === 'resident');
    const type = F.typeById(draft.typeId);
    if (!type) fail('new.typeRequired');
    const description = (draft.description || '').trim();
    if (description.length > R.maxDescription) fail('new.descTooLong', { max: R.maxDescription });
    if (type.descriptionRequired && !description) fail('new.descRequired');
    if ((draft.photos || []).length > R.maxPhotos) fail('new.tooManyPhotos', { max: R.maxPhotos });

    const location = L.locationFromDraft(user, draft);
    const urgency = F.suggestUrgency(type.id, S().now);
    S().reqSeq += 1;
    const req = {
      id: `FMR-${String(S().reqSeq).padStart(4, '0')}`,
      residentId: user.id,
      location,
      typeId: type.id,
      description,
      photos: (draft.photos || []).slice(0, R.maxPhotos),
      entryAllowed: location.kind === 'room' ? draft.entry === 'yes' : null,
      suggestedUrgency: urgency,
      urgency,
      urgencyConfirmed: false,
      urgentSince: urgency === 'urgent' ? S().now : null,
      status: 'submitted',
      assignee: null,
      affected: [user.id],
      createdAt: S().now,
      firstAssignedAt: null,
      resolvedAt: null,
      closedAt: null,
      visit: null,
      entries: [],
      contractor: null,
      escalatedAt: null,
      history: [],
      version: 0,
    };
    record(req, { type: 'submitted', by: user.id });
    S().requests.push(req);
    sendMail(user, 'submitted', reqCtx(req));
    if (urgency === 'urgent') alertUrgent(req);
    return req;
  };

  /* R03: join an existing request */

  L.joinRequest = (user, reqId) => {
    requireThat(user && user.role === 'resident');
    const req = find.request(reqId);
    if (req.affected.includes(user.id)) fail('new.alreadyIn', { id: req.id });
    req.affected.push(user.id);
    record(req, { type: 'join', by: user.id });
    sendMail(user, 'joined', (lang) => ({ ...reqCtx(req)(lang), count: req.affected.length }));
    return req;
  };

  /* R06: urgency */

  L.confirmUrgency = (user, reqId) => {
    requireThat(F.can.triage(user));
    const req = find.request(reqId);
    req.urgencyConfirmed = true;
    record(req, { type: 'urgencyConfirmed', by: user.id, urgency: req.urgency });
  };

  L.changeUrgency = (user, reqId, to, reason) => {
    requireThat(F.can.triage(user));
    const req = find.request(reqId);
    const why = (reason || '').trim();
    if (!F.URGENCIES.includes(to) || to === req.urgency) fail('detail.sameUrgency');
    if (!why) fail('detail.reasonRequired');
    const from = req.urgency;
    req.urgency = to;
    req.urgencyConfirmed = true;
    req.urgentSince = to === 'urgent' ? S().now : null;
    record(req, { type: 'urgency', by: user.id, from, to, reason: why });
    if (to === 'urgent' && req.status === 'submitted') alertUrgent(req);
  };

  /* BR-02: on-call caretaker */

  L.setOnCall = (user, caretakerId) => {
    requireThat(F.can.triage(user));
    S().onCallId = caretakerId;
  };

  /* R07: assignment */

  L.assign = (user, reqId, ref) => {
    requireThat(F.can.triage(user));
    const req = find.request(reqId);
    if (['resolved', 'closed'].includes(req.status)) fail('common.notAllowed');
    const previous = req.assignee;
    if (previous && previous.kind === ref.kind && previous.id === ref.id) fail('detail.sameAssignee');
    // 3.4: the old contractor's secure link stops working once they are no longer assigned
    if (req.contractor) req.revokedTokens = (req.revokedTokens || []).concat(req.contractor.token);
    req.assignee = { kind: ref.kind, id: ref.id };
    req.contractor = null;
    record(req, previous
      ? { type: 'reassign', by: user.id, from: previous, to: req.assignee }
      : { type: 'assign', by: user.id, to: req.assignee });
    if (req.status === 'submitted') {
      req.firstAssignedAt = S().now;
      setStatus(req, 'assigned', user.id);
      mailResidentsStatus(req, null);
    }
    const person = find.person(req.assignee);
    if (ref.kind === 'contractor') {
      req.contractor = { token: util.token(), accepted: false, completedAt: null };
      sendMail(
        person,
        'workOrder',
        (lang) => ({
          ...reqCtx(req)(lang),
          photos: req.photos.length ? req.photos.join(', ') : F.tl(lang, 'common.none'),
          entry: req.entryAllowed === null
            ? F.tl(lang, 'detail.notApplicable')
            : F.tl(lang, req.entryAllowed ? 'common.yes' : 'common.no'),
        }),
        { type: 'contractor', token: req.contractor.token },
      );
    } else {
      sendMail(person, 'jobAssigned', reqCtx(req));
    }
  };

  /* R09: visits under BR-03 */

  L.scheduleHint = (req) => {
    if (req.location.kind === 'shared') return 'shared';
    return req.entryAllowed ? 'yes' : 'no';
  };

  L.scheduleVisit = (user, reqId, start, end) => {
    const req = find.request(reqId);
    requireThat(F.can.work(user, req));
    if (!['assigned', 'scheduled'].includes(req.status)) fail('common.notAllowed');
    if (!start || !end) fail('detail.inPast');
    if (start <= S().now) fail('detail.inPast');
    if (end <= start) fail('detail.endBeforeStart');
    const rule = L.scheduleHint(req);
    const needsNotice = rule === 'yes' && req.urgency !== 'urgent';
    if (needsNotice && start < S().now + R.noticeHours * HOUR) fail('detail.tooSoon', { h: R.noticeHours });

    const whenFor = (lang) => `${F.fmtDate(start, lang)} – ${F.fmtDate(end, lang)}`;
    if (rule === 'no') {
      req.visit = { start, end, confirmed: false, by: user.id };
      if (req.status === 'scheduled') setStatus(req, 'assigned', user.id);
      record(req, { type: 'visitProposed', by: user.id, start, end });
      residentsOf(req)
        .filter((u) => u.id === req.residentId)
        .forEach((u) => sendMail(u, 'visitProposed', (lang) => ({ ...reqCtx(req)(lang), when: whenFor(lang) })));
      return;
    }
    req.visit = { start, end, confirmed: true, by: user.id };
    record(req, { type: 'visitScheduled', by: user.id, start, end });
    setStatus(req, 'scheduled', user.id);
    if (rule === 'yes') {
      const resident = find.user(req.residentId);
      sendMail(resident, 'visitNotice', (lang) => ({ ...reqCtx(req)(lang), when: whenFor(lang) }));
    } else {
      mailResidentsStatus(req, null);
    }
  };

  L.confirmVisit = (user, reqId) => {
    const req = find.request(reqId);
    requireThat(user && req.residentId === user.id && req.visit && !req.visit.confirmed);
    req.visit.confirmed = true;
    record(req, { type: 'visitConfirmed', by: user.id });
    setStatus(req, 'scheduled', user.id);
    mailResidentsStatus(req, null);
  };

  L.recordEntry = (user, reqId) => {
    const req = find.request(reqId);
    requireThat(F.can.work(user, req));
    const visitAgreed = req.visit && req.visit.confirmed;
    if (req.location.kind !== 'room' || !visitAgreed || !['scheduled', 'inprogress'].includes(req.status)) {
      fail('common.notAllowed');
    }
    req.entries.push({ at: S().now, by: user.id, emergency: false });
    record(req, { type: 'entry', by: user.id });
  };

  L.emergencyEntryState = (req) => {
    const eligible =
      req.location.kind === 'room' &&
      req.urgency === 'urgent' &&
      req.entryAllowed === false &&
      F.EMERGENCY_ENTRY_TYPES.includes(req.typeId) &&
      req.status !== 'closed';
    if (!eligible) return { eligible: false };
    const availableAt = req.urgentSince + R.emergencyContactMinutes * MIN;
    return { eligible: true, availableAt, ready: S().now >= availableAt };
  };

  L.emergencyEntry = (user, reqId, contactFailed) => {
    requireThat(F.can.triage(user));
    const req = find.request(reqId);
    const state = L.emergencyEntryState(req);
    if (!state.eligible || !state.ready) fail('common.notAllowed');
    if (!contactFailed) fail('detail.emergencyNeedCheck');
    req.entries.push({ at: S().now, by: user.id, emergency: true });
    record(req, { type: 'emergencyEntry', by: user.id });
    const resident = find.user(req.residentId);
    sendMail(resident, 'emergencyEntry', (lang) => ({
      ...reqCtx(req)(lang),
      when: F.fmtDate(S().now, lang),
      minutes: R.emergencyContactMinutes,
    }));
  };

  /* R10 / R11: status updates, also while offline */

  const STATUS_FROM = {
    inprogress: ['assigned', 'scheduled'],
    resolved: ['assigned', 'scheduled', 'inprogress'],
  };

  L.isOffline = (user) => !!(user && S().offline[user.id]);

  L.updateStatus = (user, reqId, status, note, opts = {}) => {
    const req = find.request(reqId);
    requireThat(F.can.work(user, req));
    if (!STATUS_FROM[status]) fail('common.notAllowed');
    const text = (note || '').trim();

    if (L.isOffline(user) && !opts.syncing) {
      const queued = S().queue.find((q) => q.by === user.id && q.reqId === reqId);
      if (queued) {
        queued.status = status;
        queued.note = [queued.note, text].filter(Boolean).join(' / ');
      } else {
        S().queue.push({ by: user.id, reqId, status, note: text, baseVersion: req.version, at: S().now });
      }
      return 'queued';
    }

    if (!STATUS_FROM[status].includes(req.status)) fail('common.notAllowed');
    if (status === 'resolved') {
      req.resolvedAt = S().now;
      // R11/R12: an offline Resolved keeps the time the caretaker pressed it (used by the compliance rate)
      req.resolvedRecordedAt = opts.offlineAt || S().now;
    }
    setStatus(req, status, user.id, { note: text || null, offlineAt: opts.offlineAt || null });
    mailResidentsStatus(req, text || null);
    return 'applied';
  };

  L.queuedFor = (user, reqId) => S().queue.find((q) => q.by === user.id && q.reqId === reqId);

  /* R11: going back online syncs the queue; newer changes win */

  L.setOffline = (user, offline) => {
    requireThat(user && user.role === 'caretaker');
    S().offline[user.id] = offline;
    if (offline) return null;
    const mine = S().queue.filter((q) => q.by === user.id);
    S().queue = S().queue.filter((q) => q.by !== user.id);
    const result = { synced: 0, conflicts: [] };
    mine.forEach((q) => {
      const req = find.request(q.reqId);
      if (!req || req.version !== q.baseVersion) {
        const last = req ? req.history[req.history.length - 1] : null;
        result.conflicts.push({ reqId: q.reqId, status: q.status, by: last ? last.by : null });
        return;
      }
      try {
        L.updateStatus(user, q.reqId, q.status, q.note, { syncing: true, offlineAt: q.at });
        result.synced += 1;
      } catch (e) {
        result.conflicts.push({ reqId: q.reqId, status: q.status, by: null });
      }
    });
    return result;
  };

  /* R07 / BR-05: contractor secure link */

  L.contractorView = (token) => {
    const req = find.byToken(token);
    if (!req) {
      const old = S().requests.find((r) => (r.revokedTokens || []).includes(token));
      return old ? { state: 'reassigned', req: old } : { state: 'invalid' };
    }
    if (req.status === 'closed') return { state: 'inactive', req };
    return { state: 'active', req, contractor: find.contractor(req.assignee.id) };
  };

  L.contractorAccept = (token) => {
    const view = L.contractorView(token);
    if (view.state !== 'active') fail('contractor.inactive');
    view.req.contractor.accepted = true;
    record(view.req, { type: 'contractorAccepted', by: view.contractor.id });
  };

  L.contractorComplete = (token) => {
    const view = L.contractorView(token);
    if (view.state !== 'active') fail('contractor.inactive');
    const req = view.req;
    req.contractor.accepted = true;
    req.contractor.completedAt = S().now;
    record(req, { type: 'contractorDone', by: view.contractor.id });
    sendMail(find.head(), 'contractorDone', (lang) => ({
      ...reqCtx(req)(lang),
      contractor: view.contractor.name,
    }));
  };

  /* R13 / BR-05: confirm or reopen */

  L.residentConfirm = (user, reqId) => {
    const req = find.request(reqId);
    requireThat(user && req.residentId === user.id && req.status === 'resolved');
    req.closedAt = S().now;
    setStatus(req, 'closed', user.id);
    mailResidentsStatus(req, null);
  };

  L.residentReopen = (user, reqId, comment) => {
    const req = find.request(reqId);
    requireThat(user && req.residentId === user.id && req.status === 'resolved');
    const text = (comment || '').trim();
    if (!text) fail('my.commentRequired');
    record(req, { type: 'comment', by: user.id, text });
    req.resolvedAt = null;
    req.resolvedRecordedAt = null;
    req.visit = null;
    if (req.contractor) req.contractor.completedAt = null;
    // BR-02: watched again with its original deadline, so R17 / R18 can fire again
    req.deadlineWarnedFor = null;
    req.overdueNotifiedFor = null;
    setStatus(req, 'assigned', user.id);
    mailResidentsStatus(req, text);
    const assignee = find.person(req.assignee);
    if (assignee) sendMail(assignee, 'jobAssigned', reqCtx(req));
  };

  /* ---------- R10 worklist order ---------- */

  const URGENCY_RANK = { urgent: 0, normal: 1, low: 2 };

  L.worklist = (user) =>
    S().requests
      .filter((r) => F.can.see(user, r) && r.status !== 'closed')
      .sort(
        (a, b) =>
          URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] ||
          b.affected.length - a.affected.length ||
          a.createdAt - b.createdAt,
      );
})(window.FMR);
