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

## Later entries

Add a row for every further AI use (for example, when a member changes the prototype with AI help),
with the same fields: date, tool, member, purpose, output, and verification and changes.

| Date | Tool | Member | Purpose | Output | Verification and changes |
|---|---|---|---|---|---|
| | | | | | |

