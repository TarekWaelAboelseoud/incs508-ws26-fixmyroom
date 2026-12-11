/*
 * FixMyRoom prototype - demo data. Fixed seed, so every reset gives the same
 * starting state. Assumptions A01-A05: Haus A, B and C, rooms like B-3-12,
 * caretakers working Monday to Friday 08:00-16:00.
 */
window.FMR = window.FMR || {};

(function (F) {
  'use strict';

  const { MIN, HOUR, DAY } = F.TIME;

  // Demo "now": Monday 30 November 2026, 09:30, inside working hours
  const DEMO_NOW = new Date(2026, 10, 30, 9, 30).getTime();
  const HISTORY_SIZE = 26;
  const RANDOM_SEED = 20261130;
  const DEMO_PASSWORD = 'demo1234';

  // small deterministic random generator (mulberry32)
  function makeRandom(seed) {
    let a = seed;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const mailOf = (name) =>
    `${name.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').trim().replace(/ +/g, '.')}@campusliving.example`;

  function buildPeople() {
    const resident = (id, name, room, lang, extra = {}) => ({
      id, role: 'resident', name, email: mailOf(name), room, building: room[0], lang,
      password: DEMO_PASSWORD, active: true, tenancyEnd: F.util.addMonths(DEMO_NOW, 9), ...extra,
    });
    const staff = (id, role, name, lang) => ({
      id, role, name, email: mailOf(name), lang, password: DEMO_PASSWORD, active: true,
    });
    // Lukas moved out almost 12 months ago: BR-07 anonymizes him a few days after "now"
    const lukasTenancyEnd = F.util.addMonths(DEMO_NOW, -F.RULES.retentionMonths) + 4 * DAY;
    const users = [
      resident('u-amir', 'Amir Haddad', 'B-3-14', 'en'),
      resident('u-lena', 'Lena Schmidt', 'B-3-12', 'de'),
      resident('u-mei', 'Mei Chen', 'B-1-03', 'en'),
      resident('u-sofia', 'Sofia Rossi', 'A-1-05', 'en'),
      resident('u-noah', 'Noah Fischer', 'A-1-07', 'de'),
      resident('u-aisha', 'Aisha Bello', 'A-2-03', 'en'),
      resident('u-carlos', 'Carlos Mendes', 'A-3-11', 'en'),
      resident('u-jonas', 'Jonas Weber', 'C-2-08', 'de'),
      resident('u-lukas', 'Lukas Braun', 'A-2-10', 'de', { tenancyEnd: lukasTenancyEnd }),
      staff('u-piotr', 'caretaker', 'Piotr Kowalski', 'en'),
      staff('u-elif', 'caretaker', 'Elif Yilmaz', 'en'),
      staff('u-ahmed', 'caretaker', 'Ahmed Karim', 'en'),
      staff('u-head', 'head', 'Dariusz Nowak', 'en'),
      staff('u-office', 'office', 'Hanna Vogel', 'de'),
      staff('u-ops', 'ops', 'Sabine Kraus', 'de'),
    ];
    const contractors = [
      { id: 'c-plumb', role: 'contractor', name: 'Berlin Sanitär GmbH', trade: 'plumbing',
        email: 'auftrag@berlin-sanitaer.example', lang: 'de' },
      { id: 'c-elec', role: 'contractor', name: 'Elektro Schulz', trade: 'electrical',
        email: 'service@elektro-schulz.example', lang: 'de' },
      { id: 'c-lock', role: 'contractor', name: 'Schlüsseldienst Mitte', trade: 'doors',
        email: 'info@schluesseldienst-mitte.example', lang: 'en' },
    ];
    return { users, contractors };
  }

  /*
   * Builds one request with its whole lifecycle. Times are absolute.
   * steps: assign {at, to}, schedule {at, start, end}, progress {at},
   * resolve {at, note}, close {at}
   */
  function makeRequest(state, o) {
    state.reqSeq += 1;
    const urgency = F.suggestUrgency(o.typeId, o.createdAt);
    const r = {
      id: `FMR-${String(state.reqSeq).padStart(4, '0')}`,
      residentId: o.residentId,
      location: o.location,
      typeId: o.typeId,
      description: o.description || '',
      photos: o.photos || [],
      entryAllowed: o.location.kind === 'room' ? !!o.entryAllowed : null,
      suggestedUrgency: urgency,
      urgency,
      urgencyConfirmed: !!o.assign,
      urgentSince: urgency === 'urgent' ? o.createdAt : null,
      status: 'submitted',
      assignee: null,
      affected: o.affected || [o.residentId],
      createdAt: o.createdAt,
      firstAssignedAt: null,
      resolvedAt: null,
      closedAt: null,
      visit: null,
      entries: [],
      contractor: null,
      escalatedAt: null,
      history: [{ at: o.createdAt, type: 'submitted', by: o.residentId }],
      version: 1,
    };
    const push = (entry) => {
      r.history.push(entry);
      r.version += 1;
    };
    r.affected.slice(1).forEach((id, i) =>
      push({ at: o.createdAt + (i + 1) * 37 * MIN, type: 'join', by: id }),
    );
    if (o.assign) {
      r.assignee = o.assign.to;
      r.firstAssignedAt = o.assign.at;
      r.status = 'assigned';
      push({ at: o.assign.at, type: 'assign', by: 'u-head', to: o.assign.to });
      push({ at: o.assign.at, type: 'status', status: 'assigned', by: 'u-head' });
      if (o.assign.to.kind === 'contractor') {
        r.contractor = { token: o.assign.token || `seed-${r.id.toLowerCase()}`, accepted: false, completedAt: null };
      }
    }
    if (o.schedule) {
      r.visit = { start: o.schedule.start, end: o.schedule.end, confirmed: true, by: o.assign.to.id };
      r.status = 'scheduled';
      push({ at: o.schedule.at, type: 'visitScheduled', by: o.assign.to.id, start: o.schedule.start, end: o.schedule.end });
      push({ at: o.schedule.at, type: 'status', status: 'scheduled', by: o.assign.to.id });
      if (r.location.kind === 'room') {
        r.entries.push({ at: o.schedule.start + 10 * MIN, by: o.assign.to.id, emergency: false });
        push({ at: o.schedule.start + 10 * MIN, type: 'entry', by: o.assign.to.id });
      }
    }
    if (o.progress) {
      r.status = 'inprogress';
      push({ at: o.progress.at, type: 'status', status: 'inprogress', by: o.assign.to.id });
    }
    if (o.resolve) {
      r.status = 'resolved';
      r.resolvedAt = o.resolve.at;
      const by = o.assign.to.kind === 'contractor' ? 'u-head' : o.assign.to.id;
      push({ at: o.resolve.at, type: 'status', status: 'resolved', by, note: o.resolve.note || null });
    }
    if (o.close) {
      r.status = 'closed';
      r.closedAt = o.close.at;
      push({ at: o.close.at, type: 'status', status: 'closed', by: o.close.auto ? null : o.residentId, auto: !!o.close.auto });
    }
    state.requests.push(r);
    return r;
  }

  const HISTORY_TYPES = [
    'blocked', 'socket', 'tap', 'appliance', 'furniture', 'radiator', 'door', 'hotwater',
    'leak', 'lock', 'other', 'blocked', 'socket', 'appliance', 'tap', 'nopower', 'heating',
  ];
  const HISTORY_NOTES = {
    blocked: 'Drain cleared.', socket: 'Replaced the socket.', tap: 'New washer fitted.',
    appliance: 'Repaired the appliance.', furniture: 'Fixed the furniture.', radiator: 'Valve replaced.',
    door: 'Hinge adjusted.', hotwater: 'Boiler reset.', leak: 'Pipe sealed.', lock: 'New lock fitted.',
    other: 'Fixed.', nopower: 'Fuse replaced.', heating: 'Heating repaired.',
  };

  // Closed and resolved requests from the last ten weeks, so there is a handling history
  function buildHistory(state, rnd) {
    const between = (a, b) => a + rnd() * (b - a);
    const pick = (list) => list[Math.floor(rnd() * list.length)];
    const residents = state.users.filter((u) => u.role === 'resident');
    const caretakers = ['u-piotr', 'u-elif', 'u-ahmed'];
    const CONTRACTOR_SHARE = 0.3;
    const SHARED_SHARE = 0.15;

    for (let i = 0; i < HISTORY_SIZE; i += 1) {
      const typeId = pick(HISTORY_TYPES);
      const type = F.typeById(typeId);
      const resident = pick(residents);
      const shared = typeId === 'appliance' || rnd() < SHARED_SHARE;
      const location = shared
        ? { kind: 'shared', building: resident.building,
            area: typeId === 'appliance' ? pick(['laundry1', 'kitchen1', 'kitchen2']) : pick(F.SHARED_AREAS).id }
        : { kind: 'room', building: resident.building, room: resident.room };
      const createdAt = DEMO_NOW - between(5, 72) * DAY - between(0, 10) * HOUR;
      const urgency = F.suggestUrgency(typeId, createdAt);
      const firstMs = { urgent: between(0.2, 1.8) * HOUR, normal: between(1, 36) * HOUR, low: between(4, 100) * HOUR }[urgency];
      const resMs = { urgent: between(3, 34) * HOUR, normal: between(1, 9) * DAY, low: between(2, 28) * DAY }[urgency];
      const assignedAt = createdAt + firstMs;
      const resolvedAt = createdAt + Math.max(resMs, firstMs + 2 * HOUR);
      if (resolvedAt > DEMO_NOW - 2 * HOUR) continue;
      const closedAt = resolvedAt + between(0.2, 7) * DAY;
      const useContractor = ['plumbing', 'electrical'].includes(type.cat) && rnd() < CONTRACTOR_SHARE;
      const to = useContractor
        ? { kind: 'contractor', id: type.cat === 'plumbing' ? 'c-plumb' : 'c-elec' }
        : { kind: 'caretaker', id: pick(caretakers) };
      makeRequest(state, {
        residentId: resident.id,
        location,
        typeId,
        createdAt,
        entryAllowed: rnd() < 0.5,
        assign: { at: assignedAt, to },
        progress: { at: assignedAt + (resolvedAt - assignedAt) / 2 },
        resolve: { at: resolvedAt, note: HISTORY_NOTES[typeId] },
        close: closedAt <= DEMO_NOW ? { at: closedAt, auto: closedAt - resolvedAt > 6.9 * DAY } : null,
      });
    }
  }

  // Open requests set up for the verification steps of R03, R06-R10, R12, R13
  function buildScenarios(state) {
    const ago = (ms) => DEMO_NOW - ms;
    const careTaker = (id) => ({ kind: 'caretaker', id });
    const out = {};

    // R03: Haus B laundry room washing machine, two residents already affected
    out.laundry = makeRequest(state, {
      residentId: 'u-mei', typeId: 'appliance', createdAt: ago(2 * DAY + 3 * HOUR),
      location: { kind: 'shared', building: 'B', area: 'laundry1' },
      description: 'Washing machine 2 stops mid-cycle and shows error E21.',
      affected: ['u-mei', 'u-lena'],
      assign: { at: ago(2 * DAY), to: careTaker('u-elif') },
    });

    // R10: Piotr's worklist - Normal (3 days old), Urgent, Normal with 5 affected
    out.sink = makeRequest(state, {
      residentId: 'u-sofia', typeId: 'blocked', createdAt: ago(3 * DAY), entryAllowed: true,
      location: { kind: 'room', building: 'A', room: 'A-1-05' },
      description: 'The shower drain is blocked; the water takes an hour to go down.',
      assign: { at: ago(3 * DAY - 2 * HOUR), to: careTaker('u-piotr') },
    });
    out.window = makeRequest(state, {
      residentId: 'u-amir', typeId: 'lock', createdAt: ago(5 * HOUR), entryAllowed: false,
      location: { kind: 'room', building: 'B', room: 'B-3-14' },
      description: 'The window handle broke off and the window cannot be closed.',
      photos: ['window-handle.jpg'],
      assign: { at: ago(4.5 * HOUR), to: careTaker('u-piotr') },
    });
    out.oven = makeRequest(state, {
      residentId: 'u-noah', typeId: 'appliance', createdAt: ago(1 * DAY),
      location: { kind: 'shared', building: 'A', area: 'kitchen2' },
      description: 'The oven does not heat up at all.',
      affected: ['u-noah', 'u-sofia', 'u-aisha', 'u-carlos', 'u-lukas'],
      assign: { at: ago(20 * HOUR), to: careTaker('u-piotr') },
    });

    // R13: Amir's radiator, resolved yesterday -> confirm or reopen
    out.radiator = makeRequest(state, {
      residentId: 'u-amir', typeId: 'radiator', createdAt: ago(6 * DAY), entryAllowed: true,
      location: { kind: 'room', building: 'B', room: 'B-3-14' },
      description: 'The radiator bangs loudly at night.',
      assign: { at: ago(5 * DAY), to: careTaker('u-elif') },
      schedule: { at: ago(5 * DAY - HOUR), start: ago(2 * DAY + 30 * MIN), end: ago(2 * DAY - 90 * MIN) },
      progress: { at: ago(2 * DAY) },
      resolve: { at: ago(1 * DAY), note: 'Radiator valve replaced and system bled.' },
    });

    // R13 / BR-05: Lena's tap, resolved 6.5 days ago -> closes automatically after +1 day
    out.tap = makeRequest(state, {
      residentId: 'u-lena', typeId: 'tap', createdAt: ago(12 * DAY), entryAllowed: true,
      location: { kind: 'room', building: 'B', room: 'B-3-12' },
      description: 'Der Wasserhahn im Bad tropft ständig.',
      assign: { at: ago(11 * DAY), to: careTaker('u-piotr') },
      resolve: { at: ago(6.5 * DAY), note: 'New washer fitted.' },
    });

    // R07: Jonas' blocked toilet, assigned to the plumbing contractor
    out.toilet = makeRequest(state, {
      residentId: 'u-jonas', typeId: 'blocked', createdAt: ago(1 * DAY + 2 * HOUR), entryAllowed: true,
      location: { kind: 'room', building: 'C', room: 'C-2-08' },
      description: 'Die Toilette ist verstopft, Pümpel hilft nicht.',
      assign: { at: ago(1 * DAY), to: { kind: 'contractor', id: 'c-plumb' }, token: 'demo-work-order' },
    });

    // R09 "Yes" path: Mei allowed entry while absent
    out.light = makeRequest(state, {
      residentId: 'u-mei', typeId: 'socket', createdAt: ago(2 * DAY), entryAllowed: true,
      location: { kind: 'room', building: 'B', room: 'B-1-03' },
      description: 'The ceiling light does not turn on; the bulb is new.',
      assign: { at: ago(1.5 * DAY), to: careTaker('u-elif') },
    });

    // R06: waiting for triage
    out.blind = makeRequest(state, {
      residentId: 'u-carlos', typeId: 'other', createdAt: ago(2 * HOUR), entryAllowed: true,
      location: { kind: 'room', building: 'A', room: 'A-3-11' },
      description: 'The window blind is stuck halfway down.',
    });
    out.desk = makeRequest(state, {
      residentId: 'u-aisha', typeId: 'furniture', createdAt: ago(1 * HOUR), entryAllowed: true,
      location: { kind: 'room', building: 'A', room: 'A-2-03' },
      description: 'One desk leg is broken; the desk wobbles.',
    });

    // R08: urgent leak reported 20 minutes ago, still unassigned -> escalates after +1 h
    out.leak = makeRequest(state, {
      residentId: 'u-jonas', typeId: 'leak', createdAt: ago(20 * MIN), entryAllowed: false,
      location: { kind: 'room', building: 'C', room: 'C-2-08' },
      description: 'Water is dripping through the ceiling above the desk.',
    });

    // F6 (R16-R18). Both Normal requests below reach 80% of their resolution time
    // (BR-02 Approaching) on Monday 30 Nov at 10:00, so "+1 h" shows R17.
    const tuesdayMorning = new Date(2026, 10, 24, 10, 0).getTime();
    out.hotWater = makeRequest(state, {
      residentId: 'u-noah', typeId: 'hotwater', createdAt: tuesdayMorning, entryAllowed: true,
      location: { kind: 'room', building: 'A', room: 'A-1-07' },
      description: 'No hot water in the shower since Monday evening.',
      assign: { at: tuesdayMorning + 4 * HOUR, to: careTaker('u-ahmed') },
    });
    out.corridorLight = makeRequest(state, {
      residentId: 'u-jonas', typeId: 'socket', createdAt: tuesdayMorning + 5 * MIN,
      location: { kind: 'shared', building: 'C', area: 'corridor' },
      description: 'Two corridor lights on floor 2 stay off.',
      assign: { at: tuesdayMorning + DAY, to: { kind: 'contractor', id: 'c-elec' }, token: 'demo-f6-order' },
    });

    // F6 (R18): Normal request from 16 Nov, past its resolution deadline since 23 Nov
    const twoWeeksAgo = new Date(2026, 10, 16, 10, 0).getTime();
    out.door = makeRequest(state, {
      residentId: 'u-aisha', typeId: 'door', createdAt: twoWeeksAgo, entryAllowed: true,
      location: { kind: 'room', building: 'A', room: 'A-2-03' },
      description: 'The room door sticks and is very hard to open.',
      assign: { at: twoWeeksAgo + 5 * HOUR, to: careTaker('u-elif') },
      progress: { at: twoWeeksAgo + DAY },
    });
    return out;
  }

  // The warning and the overdue notice the overdue demo request already got (R17, R18)
  function buildPastDeadlineNotices(state, req) {
    const due = F.logic.deadlines(req);
    const head = state.users.find((u) => u.role === 'head');
    const caretaker = state.users.find((u) => u.id === req.assignee.id);
    req.deadlineWarnedFor = due.resolution;
    req.overdueNotifiedFor = due.resolution;
    req.history.push({ at: due.approaching, type: 'deadlineWarning', to: caretaker.id });
    req.history.push({ at: due.resolution, type: 'overdue' });
    req.version += 2;
    const ctx = (lang) => ({ ...F.logic.reqCtx(req)(lang), due: F.fmtDate(due.resolution, lang) });
    F.logic.sendMail(caretaker, 'deadlineWarning', ctx, null, due.approaching);
    F.logic.sendMail(head, 'overdueNotice', ctx, null, due.resolution);
  }

  // Emails that would already be in the outbox at the demo start
  function buildOutbox(state, s) {
    const L = F.logic;
    const user = (id) => state.users.find((u) => u.id === id);
    const at = (r, offset = 0) => r.createdAt + offset;
    const sendStatus = (r, id, when, note, confirmBy) =>
      L.sendMail(user(id), 'status', (lang) => ({
        ...L.reqCtx(r)(lang), status: F.statusLabel(r.status, lang), note,
        confirmBy: confirmBy ? F.fmtDate(confirmBy, lang) : null,
      }), null, when);

    L.sendMail(
      state.contractors.find((c) => c.id === 'c-plumb'),
      'workOrder',
      (lang) => ({
        ...L.reqCtx(s.toilet)(lang),
        photos: F.tl(lang, 'common.none'),
        entry: F.tl(lang, 'common.yes'),
      }),
      { type: 'contractor', token: s.toilet.contractor.token },
      s.toilet.firstAssignedAt,
    );
    sendStatus(s.radiator, 'u-amir', s.radiator.resolvedAt, 'Radiator valve replaced and system bled.',
      s.radiator.resolvedAt + F.RULES.confirmDays * DAY);
    L.sendMail(user('u-carlos'), 'submitted', L.reqCtx(s.blind), null, at(s.blind));
    L.sendMail(user('u-aisha'), 'submitted', L.reqCtx(s.desk), null, at(s.desk));
    L.sendMail(user('u-jonas'), 'submitted', L.reqCtx(s.leak), null, at(s.leak));
    ['u-piotr', 'u-elif', 'u-ahmed'].forEach((id) =>
      L.sendMail(user(id), 'urgentAlert', L.reqCtx(s.leak), null, at(s.leak)),
    );
    s.leak.history.push({ at: at(s.leak), type: 'alert', to: ['u-piotr', 'u-elif', 'u-ahmed'], onDuty: true });
    s.leak.version += 1;
  }

  F.seedState = function () {
    const { users, contractors } = buildPeople();
    const state = {
      schema: 1,
      now: DEMO_NOW,
      lang: 'en',
      currentUserId: 'u-amir',
      sessions: {},
      users,
      contractors,
      requests: [],
      outbox: [],
      mailSeq: 0,
      reqSeq: 0,
      onCallId: 'u-elif',
      offline: {},
      queue: [],
    };
    users.filter((u) => u.role === 'resident').forEach((u) => {
      state.sessions[u.id] = true;
    });
    F.state = state;
    buildHistory(state, makeRandom(RANDOM_SEED));
    state.requests.sort((a, b) => a.createdAt - b.createdAt);
    state.requests.forEach((r, i) => {
      r.id = `FMR-${String(i + 1).padStart(4, '0')}`;
    });
    const scenarios = buildScenarios(state);
    state.requests.forEach((r, i) => {
      r.id = `FMR-${String(i + 1).padStart(4, '0')}`;
      if (r.contractor && r.contractor.token.startsWith('seed-')) r.contractor.token = `seed-${r.id.toLowerCase()}`;
    });
    state.reqSeq = state.requests.length;
    buildOutbox(state, scenarios);
    buildPastDeadlineNotices(state, scenarios.door);
    state.outbox.sort((a, b) => a.at - b.at);
    return state;
  };
})(window.FMR);
