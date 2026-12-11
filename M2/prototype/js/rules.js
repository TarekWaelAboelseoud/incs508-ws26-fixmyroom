/*
 * FixMyRoom prototype - business rules from SRS section 5.5 (BR-01 to BR-07)
 * and the limits from Appendix A. Every number lives here once (DRY).
 */
window.FMR = window.FMR || {};

(function (F) {
  'use strict';

  const MIN = 60 * 1000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;
  F.TIME = { MIN, HOUR, DAY };

  F.RULES = {
    workStartHour: 8, // BR-02 / A03
    workEndHour: 16, // BR-02 / A03
    confirmDays: 7, // BR-05
    activationHours: 48, // R01
    noticeHours: 24, // BR-03 row 2
    retentionMonths: 12, // BR-07
    maxPhotos: 3, // Appendix A
    maxDescription: 1000, // Appendix A
    emergencyContactMinutes: 30, // BR-03 row 3
    syncSeconds: 60, // R11
    complianceDays: 30, // Appendix A, Compliance rate (last 30 days)
    minPasswordLength: 8,
  };

  // BR-02 response targets
  F.TARGETS = {
    urgent: { first: { hours: 1 }, resolution: { hours: 24 } },
    normal: { first: { workingDays: 1 }, resolution: { workingDays: 5 } },
    low: { first: { workingDays: 3 }, resolution: { workingDays: 20 } },
  };

  // BR-02: a request is Approaching once this share of its resolution time has passed
  F.DEADLINE = { approachingShare: 0.8 };

  // Appendix A: active requests are the ones watched for deadlines (F6)
  F.ACTIVE_STATUSES = ['submitted', 'assigned', 'scheduled', 'inprogress'];

  F.URGENCIES = ['urgent', 'normal', 'low'];
  F.STATUSES = ['submitted', 'assigned', 'scheduled', 'inprogress', 'resolved', 'closed'];
  F.BUILDINGS = ['A', 'B', 'C'];

  F.SHARED_AREAS = [
    { id: 'kitchen1', en: 'Kitchen 1', de: 'Küche 1' },
    { id: 'kitchen2', en: 'Kitchen 2', de: 'Küche 2' },
    { id: 'laundry1', en: 'Laundry room 1', de: 'Waschraum 1' },
    { id: 'corridor', en: 'Corridors and stairs', de: 'Flure und Treppen' },
  ];

  F.CATEGORIES = {
    gas: { en: 'Gas', de: 'Gas' },
    electrical: { en: 'Electrical', de: 'Elektrik' },
    plumbing: { en: 'Plumbing', de: 'Sanitär' },
    heating: { en: 'Heating', de: 'Heizung' },
    doors: { en: 'Doors, windows, locks', de: 'Türen, Fenster, Schlösser' },
    fire: { en: 'Fire safety', de: 'Brandschutz' },
    appliances: { en: 'Shared appliances', de: 'Gemeinschaftsgeräte' },
    furniture: { en: 'Furniture and fittings', de: 'Möbel und Einrichtung' },
    other: { en: 'Other', de: 'Sonstiges' },
  };

  // BR-01 problem types and default urgency. danger = shows the 112 notice.
  F.PROBLEM_TYPES = [
    { id: 'gas', cat: 'gas', urgency: 'urgent', danger: true,
      en: 'Gas smell', de: 'Gasgeruch' },
    { id: 'sparks', cat: 'electrical', urgency: 'urgent', danger: true,
      en: 'Sparks, burning smell or exposed wires', de: 'Funken, Brandgeruch oder offene Kabel' },
    { id: 'nopower', cat: 'electrical', urgency: 'urgent',
      en: 'No electricity in the whole room or corridor', de: 'Kein Strom im ganzen Zimmer oder Flur' },
    { id: 'socket', cat: 'electrical', urgency: 'normal',
      en: 'A single socket or light is not working',
      de: 'Eine einzelne Steckdose oder Lampe funktioniert nicht' },
    { id: 'leak', cat: 'plumbing', urgency: 'urgent',
      en: 'Active water leak or flooding', de: 'Akuter Wasseraustritt oder Überschwemmung' },
    { id: 'blocked', cat: 'plumbing', urgency: 'normal',
      en: 'Blocked toilet, shower or sink', de: 'Verstopfte Toilette, Dusche oder Waschbecken' },
    { id: 'hotwater', cat: 'plumbing', urgency: 'normal',
      en: 'No hot water', de: 'Kein warmes Wasser' },
    { id: 'tap', cat: 'plumbing', urgency: 'low',
      en: 'Leaking or dripping tap', de: 'Undichter oder tropfender Wasserhahn' },
    { id: 'heating', cat: 'heating', urgency: 'urgent', seasonal: true,
      en: 'Heating isn’t working (1 October to 30 April)',
      de: 'Heizung funktioniert nicht (1. Oktober bis 30. April)' },
    { id: 'radiator', cat: 'heating', urgency: 'low',
      en: 'Radiator making noise or not regulating temperature',
      de: 'Heizkörper macht Geräusche oder regelt nicht' },
    { id: 'lock', cat: 'doors', urgency: 'urgent',
      en: 'Door or window cannot be properly locked or secured',
      de: 'Tür oder Fenster lässt sich nicht richtig schließen oder sichern' },
    { id: 'door', cat: 'doors', urgency: 'normal',
      en: 'Door or window is difficult to operate or damaged but remains secure',
      de: 'Tür oder Fenster ist schwergängig oder beschädigt, aber sicher' },
    { id: 'fire', cat: 'fire', urgency: 'urgent', danger: true,
      en: 'Faulty or missing smoke detector, alarm or fire extinguisher; blocked escape route',
      de: 'Defekter oder fehlender Rauchmelder, Alarm oder Feuerlöscher; blockierter Fluchtweg' },
    { id: 'appliance', cat: 'appliances', urgency: 'normal',
      en: 'Washing machine, dryer, oven or hob is not working',
      de: 'Waschmaschine, Trockner, Backofen oder Herd funktioniert nicht' },
    { id: 'furniture', cat: 'furniture', urgency: 'low',
      en: 'Bed, desk, chair or wardrobe broken', de: 'Bett, Schreibtisch, Stuhl oder Schrank kaputt' },
    { id: 'other', cat: 'other', urgency: 'normal', descriptionRequired: true,
      en: 'Any other issue (description required)',
      de: 'Sonstiges Problem (Beschreibung erforderlich)' },
  ];

  // BR-03 row 3: problem types for which emergency entry may be authorised
  F.EMERGENCY_ENTRY_TYPES = ['gas', 'sparks', 'leak'];

  F.typeById = (id) => F.PROBLEM_TYPES.find((p) => p.id === id);

  const HEATING_SEASON_MONTHS = [9, 10, 11, 0, 1, 2, 3]; // October to April (0 = January)

  /*
   * BR-01 default urgency. The heating row only applies from 1 October to
   * 30 April; the SRS gives no default outside that season, so the prototype
   * falls back to Normal there.
   */
  F.suggestUrgency = function (typeId, ts) {
    const type = F.typeById(typeId);
    if (!type) return 'normal';
    if (!type.seasonal) return type.urgency;
    const month = new Date(ts).getMonth();
    return HEATING_SEASON_MONTHS.includes(month) ? type.urgency : 'normal';
  };
})(window.FMR);
