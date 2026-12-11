# AI usage log

INCS508 Requirements Engineering, Milestone 1: FixMyRoom

Every use of an AI tool for this milestone is listed here, as the project brief requires. The brief
allows AI for the prototype and forbids it for writing the SRS. For each use, the log records the
date, tool, team member, purpose, output, and how the output was checked and changed.

**Tool used:** Claude Code (Anthropic, model Claude Opus 5.5), in the Claude desktop app.

## Summary

| # | Date | Member | Purpose | Touches the SRS text? |
|---|---|---|---|---|
| 1 | 2026-11-28 | Tarek Wael Aboelseoud | Review of the SRS draft against the brief, the case and the Week 7 template | No: findings only |
| 2 | 2026-11-29 | Tarek Wael Aboelseoud | Review of the SRS against the Week 8 PDRE lecture, and re-checks of two revised drafts | No: findings only |
| 3 | 2026-11-29 | Tarek Wael Aboelseoud | `README.md` | No |
| 4 | 2026-11-29 | Tarek Wael Aboelseoud | Conversion of `SRS.docx` to `M1/SRS.md` | Format only, no wording |
| 5 | 2026-11-29 | Tarek Wael Aboelseoud | Prototype part 1: business rules and demo data | No |
| 6 | 2026-11-29 | Tarek Wael Aboelseoud | Prototype part 2: English and German texts | No |
| 7 | 2026-11-29 | Tarek Wael Aboelseoud | Prototype part 3: requirement logic and permissions | No |
| 8 | 2026-11-29 | Tarek Wael Aboelseoud | Prototype part 4: screens, styles and app wiring | No |
| 9 | 2026-11-29 | Tarek Wael Aboelseoud | Prototype part 5: testing, fixes and run guide | No |
| 15 | 2026-12-10 | Youssef Elkess | Check of the Milestone 2 task split | No |
| 16 | 2026-12-11 | Youssef Elkess | M2 prototype: PT07 reassign, PT19 delay reason, PT20 dashboard, R12 offline time | No |
| 17 | 2026-12-11 | Youssef Elkess | Test of the prototype against SRS v2.0 | No: read only, no wording |
| 18 | 2026-12-04 to 2026-12-11 | Renad Osama | M2 SRS: edits for the new feature, the removed feature, the team leader's review comments, and the Markdown split | No: findings only |

## 1. SRS review against the brief, case and template

- **Date:** 2026-11-28
- **Member:** Tarek Wael Aboelseoud
- **Purpose:** Check the team's SRS draft against the Milestone 1 brief, the FixMyRoom case and the
  Week 7 SRS template.
- **Output:** A list of problems, each giving the location and why it is a problem. Examples:
  - R01 and R02 did not follow the document's own "must" and Given/When/Then conventions.
  - Two sections disagreed on who decides urgency.
  - Working hours differed between A03 and BR-02.

  The AI did not write, draft, rewrite or paraphrase any SRS text, and was asked not to.
- **Verification and changes:** The team checked each finding against the documents and wrote any
  corrections themselves.

## 2. SRS review against PDRE (Week 8) and re-checks

- **Date:** 2026-11-29
- **Member:** Tarek Wael Aboelseoud
- **Purpose:** Check the SRS against the PDRE principles and smells from Lecture 8, then check two
  revised versions of the SRS to see which findings were fixed.
- **Output:** Lists of findings, such as "Large Business" in R02, numbers repeated outside the
  business rules, and two smells missing from Appendix B.4, plus a list of what each revision had
  fixed. The AI produced no SRS wording.
- **Verification and changes:** The team decided which findings to act on and wrote all changes
  themselves (SRS revision 1.1).

## 3. README.md

- **Date:** 2026-11-29
- **Member:** Tarek Wael Aboelseoud
- **Purpose:** Create the repository README required by the brief.
- **Output:** `README.md`, containing:
  - the assigned case
  - the team table (names and student IDs copied from the SRS cover page)
  - links to `M1/SRS.md`, `M1/prototype/` and this file
- **Verification and changes:** Names and IDs were checked against the SRS. GitHub usernames were
  left as `TODO` for each member to fill in.

## 4. SRS conversion from Word to Markdown

- **Date:** 2026-11-29
- **Member:** Tarek Wael Aboelseoud
- **Purpose:** The brief requires the SRS as `M1/SRS.md`. The team wrote it in Word.
- **Output:** `M1/SRS.md`, produced by a script that converts the Word file's structure (headings,
  tables, lists, bold text) into Markdown. The script copies the text exactly and does not rephrase
  it.
- **Verification and changes:**
  - Every word of the Word file was compared, in order, with the Markdown file. No word was changed
    or lost.
  - The only additions are list numbers that Word adds automatically and two line breaks inside
    table cells.
  - Layout-only fixes: the cover title was split across several lines in Word, and the
    "Organization" line was split across two paragraphs. Both were joined back together.

## 5. Prototype part 1: business rules and demo data

- **Date:** 2026-11-29
- **Member:** Tarek Wael Aboelseoud
- **Purpose:** Put the SRS business rules into code, each number in one place (DRY), and create
  demo data that matches the SRS verification examples.
- **Output:**
  - **`M1/prototype/js/rules.js`:** the BR-01 problem types and default urgencies, the BR-02
    working hours and targets, the BR-03 emergency types, and the limits from Appendix A (BR-05
    7 days, R01 48 hours, BR-07 12 months, 3 pictures, 1000 characters).
  - **`M1/prototype/js/seed.js`:** demo data based on assumptions A01–A05.
    - Haus A, B and C, with rooms like B-3-12.
    - 15 people.
    - About 26 past requests for the reports.
    - 11 open requests, each set up for one verification step (for example the Haus B laundry
      duplicate for R03, and Piotr's three requests for R10).
- **Verification and changes:**
  - Every value was compared with sections 5.5 and Appendix A of the SRS.
  - The demo data was checked by listing every open request and comparing it with the
    verification lines of R03, R07–R10 and R13.
  - **Assumption not stated in the SRS:** heating outside October–April gets Normal urgency. It is
    marked in the code and the prototype README.

## 6. Prototype part 2: English and German texts

- **Date:** 2026-11-29
- **Member:** Tarek Wael Aboelseoud
- **Purpose:** Make every screen and email available in English and German (R04).
- **Output:** `M1/prototype/js/i18n.js`:
  - all screen texts in both languages
  - email templates for the 12 kinds of message, built in the recipient's language
  - date and number formats for each language
- **Verification and changes:**
  - The language switch was tested in the browser.
  - Emails were checked to go out in each recipient's own language.
  - **Fixed after testing:** German numbers showed "12.0" instead of "12,0".

## 7. Prototype part 3: requirement logic and permissions

- **Date:** 2026-11-29
- **Member:** Tarek Wael Aboelseoud
- **Purpose:** Carry out R01–R15 and the BR-06 permissions, and simulate email, time and the
  offline mode.
- **Output:** `M1/prototype/js/logic.js`, which provides:
  - one function per requirement, each checking BR-06 permissions first
  - the timed rules: urgent escalation (R08), auto-close (BR-05) and data retention (BR-07)
  - the offline queue and sync with conflict detection (R11)
  - the report calculations (R14, R15)
  - storage in the browser
- **Verification and changes:**
  - A headless test script ran the logic against the "Verification" line of every requirement
    R01–R15 and the business rules. Result: 51 of 51 checks passed.
  - **Assumption not stated in the SRS:** demo passwords are kept in plain text in the browser. It
    is marked in the prototype README.

## 8. Prototype part 4: screens, styles and app wiring

- **Date:** 2026-11-29
- **Member:** Tarek Wael Aboelseoud
- **Purpose:** Build the 15 prototype elements from SRS Appendix B.2 and the demo controls.
- **Output:**
  - **Files:** `M1/prototype/index.html`, `css/styles.css`, `js/views.js` and `js/app.js`.
  - **Screens:** all 15, each labelled with its badge (PT01·R01 to PT15·R15).
  - **Demo controls:**
    - an "Act as" switcher
    - a demo clock (+1 h, +1 d, +7 d)
    - an offline toggle
    - an outbox panel for emails
    - CSV export for the reports
- **Verification and changes:**
  - Each person's screens were opened in the browser, with no console errors.
  - **Fixed after testing:**
    - a success message stayed on screen after switching language
    - a label hint wrapped onto its own line
  - **Fixed in review before testing:** two "waiting for confirmation" texts were missing the visit
    time.

## 9. Prototype part 5: testing, fixes and run guide

- **Date:** 2026-11-29
- **Member:** Tarek Wael Aboelseoud
- **Purpose:** Test the prototype end to end, and write the run instructions and the
  requirement-to-prototype demo script.
- **Output:**
  - The headless test script (51 checks, kept outside the repository).
  - Browser test runs.
  - `M1/prototype/README.md`: how to run the prototype, what each demo control does, and for each
    requirement R01–R15 the steps and the expected result.
- **Verification and changes:**
  - **Browser flows tested,** with no console errors:
    - the R03 duplicate join
    - the German switch
    - the R10 worklist order
    - R11 offline queueing, sync and conflict warning
    - the R14 CSV, which matches the screen
    - the R07 contractor link
    - R01 account creation, activation and login
  - The request numbers in the demo script were checked against the demo data, and one wrong
    number was corrected (FMR-0035 → FMR-0034).

## 10. M2 prototype part 1: copy to M2 and remove the report screens

- **Date:** 2026-12-11
- **Member:** Tarek Wael Aboelseoud
- **Prompt:** "copy M1/prototype to M2/prototype first, remove the report screens (PT14, PT15) …
  give me all the code snippets and where to put them exactly"
- **Purpose:** Start the Milestone 2 prototype from the Milestone 1 one, and remove F5 with its
  `[deleted]` requirements R14 and R15.
- **Output:**
  - Find/replace snippets for `js/logic.js`, `js/views.js`, `js/app.js`, `js/i18n.js`,
    `js/seed.js` and `index.html`, which remove:
    - the report screens PT14 and PT15
    - the CSV export
    - the report calculations
    - the *Reports* tab and all report texts
  - Separate browser storage for M2, so data saved by the M1 prototype is never loaded.
  - The header label set to Milestone 2.
- **Verification and changes:**
  - The AI was given the final SRS only to read and did not change it.
  - A test script checked that no report code or tab is left, and that all screens still render for
    every person.
  - The M1 behaviour still works: request numbers, R02, R03, R08 and the R10 worklist order.

## 11. M2 prototype part 2: PT16 deadline display (R16)

- **Date:** 2026-12-11
- **Member:** Tarek Wael Aboelseoud
- **Prompt:** "… then PT16 deadline display … give me all the code snippets and where to put them
  exactly"
- **Purpose:** Show the first-reply and resolution deadlines of every request (R16, BR-02).
- **Output:**
  - **`js/rules.js`:** the Approaching share (80%) and the list of active statuses (Appendix A).
  - **`js/logic.js`:** the BR-02 deadline calculation, counted from submission:
    - working hours (08:00–16:00, Monday to Friday) for Normal and Low
    - continuous hours for Urgent
    - the deadline status (Within target, Approaching, Overdue) for active requests
  - **`js/views.js` and `css/styles.css`:** a deadline section in the request detail, both deadlines
    on every worklist row, and a deadline status pill in the worklist and the triage table.
  - **`js/i18n.js`:** English and German texts.
- **Verification and changes:**
  - **Checked with a test script against the SRS examples:**
    - Urgent: first reply +1 h, fixed +24 h
    - an urgency change to Low uses the Low targets
    - Normal on Monday 09:00, changed to Urgent at 14:00 → fixed by Tuesday 09:00
    - Normal on Friday 15:00 → first reply by Monday 15:00
    - weekends do not count
    - reopening keeps the original deadline
  - Checked in the browser, with no console errors.

## 12. M2 prototype part 3: PT17 approaching-deadline warning (R17)

- **Date:** 2026-12-11
- **Member:** Tarek Wael Aboelseoud
- **Prompt:** "… PT17 warning … give me all the code snippets and where to put them exactly"
- **Purpose:** Warn before the resolution deadline (R17).
- **Output:**
  - **`js/logic.js`:** a check that runs whenever the demo clock moves. At 80% of the resolution
    time it warns the assigned caretaker, or the head caretaker for contractor jobs and unassigned
    requests.
  - **`js/views.js` and `js/i18n.js`:** the warning as an email in the outbox, a banner on the
    worklist and triage screens, and an entry in the request history, in English and German.
  - **`js/seed.js`:** two demo requests that reach Approaching after **+1 h**: FMR-0038 (caretaker
    Ahmed Karim) and FMR-0039 (a contractor job).
- **Verification and changes:**
  - **Checked with a test script:**
    - a caretaker job warns the assigned caretaker
    - a contractor job and an unassigned request warn the head caretaker
    - Resolved requests get no warning
    - each warning is sent only once
  - **Browser:** after **+1 h**, Ahmed Karim sees the warning for FMR-0038, and the head caretaker
    sees the one for FMR-0039.

## 13. M2 prototype part 4: PT18 overdue escalation notice (R18)

- **Date:** 2026-12-11
- **Member:** Tarek Wael Aboelseoud
- **Prompt:** "… PT18 overdue notice … give me all the code snippets and where to put them exactly"
- **Purpose:** Notify the head caretaker when an active request passes its resolution deadline
  (R18), separately from R08.
- **Output:**
  - **`js/logic.js`:** the overdue check and its email to the head caretaker. A reopened request is
    watched again with its original deadline (BR-02).
  - **`js/views.js` and `js/i18n.js`:** a red overdue notice on the head caretaker's triage screen
    and a history entry, in English and German.
  - **`js/seed.js`:** FMR-0040, a demo request that is already Overdue, with the warning and notice
    it already got.
- **Verification and changes:**
  - **Checked with a test script:**
    - the R18 verification: an Urgent request not Resolved 24 h after submission becomes Overdue,
      and the head caretaker is notified
    - the notice is not repeated
    - an urgency change past the new deadline makes the request Overdue at once
    - a reopened overdue request is notified again
  - **Browser:** the overdue notice for FMR-0040 shows from the start, and after **+1 d**, FMR-0029
    and FMR-0037 turn Overdue.

## 14. M2 prototype part 5: testing, snippets and run guide

- **Date:** 2026-12-11
- **Member:** Tarek Wael Aboelseoud
- **Prompt:** "… write the run instructions … if there is any file that we will create give it to me
  finished"
- **Purpose:** Test the M2 prototype end to end, and write the run instructions and the
  requirement-to-prototype demo script.
- **Output:**
  - The headless test script (30 checks, kept outside the repository).
  - Browser test runs.
  - `M2/prototype/README.md`:
    - the changes since Milestone 1
    - how to run the prototype and use the demo controls
    - a demo script per requirement, with R14 and R15 marked as deleted, R16–R18 with steps and
      request numbers, and R19 and R20 left for their owner
- **Verification and changes:**
  - **Browser flows tested,** with no console errors:
    - the overdue notice for FMR-0040
    - the deadline section in the request detail
    - the +1 h warnings for FMR-0038 and FMR-0039
    - the German texts
    - the Milestone 2 header
  - The request numbers in the demo script were checked against the demo data with a script.
  - All snippets were replayed in order on a clean copy of the M1 prototype. The result matched the
    tested code exactly, and the app worked after every commit.
  - **Fixed after testing:** the header still said "Milestone 1".

## 15. M2 prototype part 6: check of the task split

- **Date:** 2026-12-10
- **Member:** Youssef Elkess
- **Tool:** Claude (Anthropic, model Claude Opus 5.5), in the Claude desktop app
- **Prompt:** The team's Milestone 2 split message ("… If this split does not work for someone, tell
  me tonight …") together with the M2 handout.
- **Purpose:** Check the task split against the handout: branches, pull requests, the deadline and
  the dependencies between the parts. This does not touch the SRS.
- **Output:** A list of risks:
  - a cutoff for merges before the deadline
  - PT16–PT18 and PT20 need the same deadline logic
  - pull requests opened against `main` instead of `Itr2`
  - merge conflicts in `AI-USE.md`
- **Verification and changes:** Youssef read the handout himself and chose which points to send to
  the team.

## 16. M2 prototype part 7: PT07 reassign, PT19 delay reason, PT20 dashboard, R12 offline time

- **Date:** 2026-12-10 to 2026-12-11
- **Member:** Youssef Elkess
- **Tool:** Claude (Anthropic, model Claude Opus 5.5), in the Claude desktop app. Claude Code in VS
  Code fixed indentation and added two steps in the first version.
- **Prompt:** "… when they finish their parts and my part is ready to be built, I want you to give me
  every code to put it manually by myself"
- **Purpose:** Build Youssef's part of the M2 prototype: PT07 reassign (R07), PT19 delay reason
  (R19), PT20 Maintenance Deadline Dashboard (R20), and the offline Resolved time (R11/R12). This
  does not touch the SRS.
- **Output:**
  - **`js/dashboard.js` (new):** PT19 and PT20. It uses the PT16 functions (`L.deadlines`,
    `L.deadlineStatus`) for the deadlines and adds the share of resolution time used, the elapsed
    handling time and the compliance rate.
  - **`js/logic.js`:** reassigning to the current owner is refused, the history records the
    previous owner, and the old contractor link stops working (3.4). A Resolved update made offline
    keeps the time it was pressed (BR-02).
  - **`js/views.js`, `js/app.js`, `js/i18n.js`, `js/rules.js`, `index.html`, `css/styles.css`:** the
    dashboard tab for the head caretaker and the head of housing operations, the delay-reason
    section in the request detail, and the texts in English and German.
  - **`M2/prototype/README.md`:** the demo steps for R19 and R20, and additions to R07 and R12.
  - The code was first built on a copy of the M1 prototype, then rebuilt on top of PT16. It was
    added to the repository as a patch that Youssef applied and committed himself.
- **Verification and changes:**
  - **Checked with a test script** (25 checks, kept outside the repository):
    - reassigning to the same owner is refused, and the history shows the previous owner
    - the old contractor link stops working
    - only the assigned caretaker (or the head caretaker for a contractor job) can give a delay
      reason, and an empty reason is refused
    - an offline Resolved shows on the timeline only after the sync, keeps the time it was pressed,
      and sends the email
    - the dashboard counts, the compliance rate against a hand recount, "no data", German texts
    - the dashboard status matches PT16 for every active request over 7.5 simulated days
  - **Browser:** Youssef clicked through the README steps for R07, R12, R19 and R20 with no console
    errors.
  - **Changed after testing:** the "Approaching" point set to 80 % (SRS v2.0); the deadline maths
    switched to the PT16 functions so both screens always agree.
  - **Changed after review (Tarek):** a request exactly at its deadline is not yet Overdue, and the
    BR-05 confirmation period of a Resolved update made offline starts at the time it was recorded.

## 17. M2 prototype part 8: test of the prototype against SRS v2.0

- **Date:** 2026-12-11
- **Member:** Youssef Elkess
- **Tool:** Claude (Anthropic, model Claude Opus 5.5), in the Claude desktop app
- **Prompt:** "this is the final SRS you will work on, and check the things to be put in the
  AI-USE" (translated from Arabic), with `SRS_M2_v4.docx`.
- **Purpose:** Test the prototype against the final SRS. The AI read the SRS only to compare it with
  the prototype. It did not write, change or suggest any SRS text.
- **Output:**
  - A test script with 15 checks built from the SRS's own examples: BR-02 (Friday 15:00 → Monday
    15:00, weekends and evenings not counted, 80 % and 100 % points), R07 (contractor A → B), R16
    and R18 (urgency change), R20 (3 of 4 → 75 %, "no data").
  - Prototype changes from this test, listed in section 16.
  - A bug found in Itr2: `F.URGENCIES` was missing from `rules.js`, so the head caretaker's detail
    window stayed empty. Reported to Tarek.
- **Verification and changes:** All 15 checks pass on the merged Itr2. Youssef checked the BR-02
  examples by hand.

## 18. M2 SRS: changes, review fixes and Markdown conversion

- **Date:** 2026-12-04 to 2026-12-11
- **Member:** Renad Osama
- **Purpose:** Turn the Milestone 1 SRS into the Milestone 2 SRS (version 2.0).
- **Output:**
  - Word versions of the SRS (v1 to v4), written from the Milestone 1 document.
  - Wording for F6 and R16–R20 (`[new]`), the `[deleted]` tags on R14 and R15 with F5 marked as
    historical, and new wording for R07, R09, R12 and R13 (`[modified]`).
  - Changes to BR-02 (deadline classes, working day), the glossary, the traceability tables and
    the revision history.
  - Fixes for three rounds of review comments.
  - The final SRS in Markdown, split into three files that Renad, Deema and Nada committed.
- **Verification and changes:**
  - We reviewed the SRS in three rounds, and the changes were applied.
  - Renad read the output and corrected values that were changed by mistake (for example, working
    hours).
  - The three committed parts were compared word for word with the final Word version: they match.
