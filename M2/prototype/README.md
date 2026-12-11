# FixMyRoom prototype (Milestone 2)

A clickable prototype of FixMyRoom, the maintenance-request system for CampusLiving Berlin. It
demonstrates the active features and requirements of [`../SRS.md`](../SRS.md) (version 2.0):
F1–F4 and F6, with R01–R13 and R16–R20.

It is plain HTML, CSS and JavaScript: no install, no build step, no server, no internet.

## Changes since Milestone 1

| SRS change | Prototype change |
|---|---|
| F5 Management Reports removed, `[deleted]` R14 and R15 | The report screens PT14 and PT15 and their CSV export are removed. |
| F6 Maintenance Deadline Monitoring and Escalation added, `[new]` R16–R20 | PT16 deadline display, PT17 approaching-deadline warning and PT18 overdue notice are added. PT19 and PT20 are added in the R19 and R20 part (see the demo script). |
| `[modified]` R07: the head caretaker assigns and reassigns; a contractor's secure link stops working once the job is given to someone else (3.4) | PT07: reassigning to the current owner is refused, the history shows "Reassigned from … to …", the previous contractor's link says the job is assigned to someone else, and a new contractor gets a new work order. |
| `[modified]` R12: a change made offline shows on the timeline after the synchronization (R11), and its email goes out once it has synced | PT12: an offline status change appears on the resident's timeline only after the sync, marked "recorded offline at …". A Resolved update made offline keeps the time it was pressed, which counts for the deadline status, the compliance rate and the BR-05 confirmation period. |

## How to run it

**Option 1 (simplest):** open `index.html` in a browser (Chrome, Edge, Firefox or Safari).

**Option 2 (local web server):** run this from inside `M2/prototype`, then open
<http://localhost:8000>.

```
python -m http.server 8000
```

Use Option 2 if your browser blocks local storage for files opened from disk. The prototype
still runs either way, but without storage the data resets on every page reload. The Milestone 2
prototype saves its data separately from the Milestone 1 prototype, so the two never mix.

## How the demo works

| Control (top bar) | What it does |
|---|---|
| **Act as** | Switches between people: residents, caretakers, the head caretaker (Dariusz Nowak), the housing office (Hanna Vogel) and the head of housing operations (Sabine Kraus). Each person sees only the screens and data that BR-06 allows. |
| **EN / DE** | Switches the language. Each person keeps their own language (R04). |
| **Demo clock** with **+1 h / +1 d / +7 d** | The app runs on a simulated clock, starting **Monday 30 Nov 2026, 09:30**. Moving it forward triggers the time rules: urgent escalation (R08), approaching-deadline warnings (R17), overdue notices (R18), auto-close after 7 days (BR-05), activation-link expiry (R01) and data retention (BR-07). |
| **Go offline / Go online** | Shown for caretakers only. Simulates losing the connection in a basement (R11). |
| **Reset demo** | Restores the starting data. |
| **Outbox** (right panel) | The simulated email service (SRS 3.4). Every email the system sends appears here, in the recipient's language. Activation links and contractor work-order links can be opened from here. |

Every screen shows badges such as `PT16 · R16` that name the prototype element and requirement it
demonstrates (SRS Appendix B.2).

Demo residents log in with the password `demo1234`. All data stays in the browser
(`localStorage`); nothing is sent anywhere.

## Demo script: one walk-through per requirement

Start from **Reset demo**. "Act as X" means choosing X in the *Act as* list.

| Req | Element | Steps | What you should see |
|---|---|---|---|
| R01 | PT01 | Act as **Hanna Vogel** → *Resident accounts* → fill in name, email and a room such as `C-3-04` → *Create account*. In the outbox, open the activation email's link → set a password → log in. | The account appears as "Waiting for activation". After activating, the resident logs in and sees only their own requests. Creating another account and pressing **+1 d** twice makes its link "expired" (48 h). |
| R02 | PT02 | Act as **Amir Haddad** → *New request* → choose a problem type, write a description, optionally add pictures (more than 3 are refused), answer the room-entry question → *Submit request*. Choose *Gas smell* to see the warning. | A unique number (FMR-xxxx), status Submitted, and a confirmation email in the outbox. Dangerous types show "If anyone is in danger, call 112 first." |
| R03 | PT03 | As **Amir** → *New request* → *A shared area* → Haus B → Laundry room 1 → *Washing machine, dryer, oven or hob is not working*. | The open request FMR-0027 appears with "2 affected". *I am also affected* raises it to 3 without creating a new request. |
| R04 | PT04 | Press **DE**, then switch to another person and back. | Every screen is in German. Emails go out in each recipient's own language, and the person's choice is remembered. |
| R05 | PT05 | Act as **Piotr Kowalski**: only his assigned requests are listed, with the resident's name and email. Act as **Sabine Kraus** → *All requests*: names are hidden. As **Amir** → *Privacy*: the data and the retention rule. Press **+7 d**, then act as **Hanna Vogel**. | Lukas Braun's account shows "Anonymized (BR-07)" once 12 months have passed since his tenancy ended. |
| R06 | PT06 | Act as **Dariusz Nowak** → *Triage and assignment* → *Details* on a Submitted request → *Change urgency* with an empty reason, then with a reason. | The empty reason is refused. The change is saved in the history with the reason and his name. *Confirm suggested level* confirms the BR-01 proposal. Caretakers cannot change urgency. |
| R07 | PT07 | As **Dariusz** → *Details* → choose *Berlin Sanitär GmbH* → *Assign*. In the outbox, open the work order's link → *Accept job* → *Report job complete*. | Status Assigned. The work order email has a secure link. The contractor page shows the room but not the resident's name. Dariusz gets a "job complete" email and marks it Resolved (BR-05). To reassign: as **Dariusz**, open FMR-0033 (Berlin Sanitär GmbH); choosing the same contractor again is refused, and choosing **Ahmed Karim** records "Reassigned from Berlin Sanitär GmbH to Ahmed Karim" in the history. The previous contractor's link then says the job is assigned to someone else, and a new contractor gets a new work order. |
| R08 | PT08 | Press **+1 h** (FMR-0037, the urgent leak, has been unassigned since 09:10). | Dariusz gets an escalation email and the request shows "escalated". Outside 08:00–16:00, new urgent requests alert only the on-call caretaker chosen on the triage screen. |
| R09 | PT09 | Act as **Piotr** → *Details* on FMR-0029 (Amir answered "No") → *Schedule visit*. Act as **Amir** → *My requests* → *Confirm this visit time*. Back as **Piotr** → *Record room entry*. For a "Yes" request (FMR-0034, **Elif Yilmaz**), try a visit less than 24 h ahead. | "No": the request stays Assigned until Amir confirms, then becomes Scheduled. Each entry is logged with date, time and caretaker (also on the head caretaker's *Room entry log*). "Yes": less than 24 h ahead is refused; otherwise the request is Scheduled at once and the resident gets a notice. |
| R10 | PT10 | Act as **Piotr** → *My worklist*. | The order is Urgent (FMR-0029), then Normal with 5 affected (FMR-0030), then Normal (FMR-0028). Each row has *Set In Progress* / *Set Resolved* with a note. |
| R11 | PT11 | As **Piotr** → *Go offline* → set two requests to In Progress. Act as **Dariusz** and change the urgency of one of them. Back as **Piotr** → *Go online*. | Offline, the worklist still works and changes show "waiting to sync", with no emails sent. Online, one change syncs. The other is not applied, and a warning names the newer change. |
| R12 | PT12 | Act as **Amir** → *My requests*. For an offline change: as **Piotr** → *Go offline* → *Set Resolved* on FMR-0030 → **+1 h** → *Go online*, then act as **Sofia Rossi** → *My requests*. | Each request shows its status, the visit time, the full status history with dates, and the emails sent to him. Every status change sends a new email. An offline change shows on the timeline only after the sync, marked "recorded offline at …" with the time Piotr pressed it, and its email goes out at the sync. |
| R13 | PT13 | As **Amir** → FMR-0031 (Resolved) → *Yes, it is fixed*, or *Reopen* with a comment. To see auto-close, act as **Lena Schmidt** and press **+1 d**. | Confirm → Closed. Reopen → back to Assigned with the comment saved. Lena's FMR-0032 closes automatically 7 days after it was resolved. |
| ~~R14~~ | ~~PT14~~ | **Deleted in Milestone 2** (F5 removed). | The *Reports* tab no longer exists for Dariusz or Sabine. |
| ~~R15~~ | ~~PT15~~ | **Deleted in Milestone 2** (F5 removed). | The *Reports* tab no longer exists for Dariusz or Sabine. |
| R16 | PT16 | Act as **Dariusz** → *Triage and assignment* → *Details* on any request. Then act as **Ahmed Karim** → *My worklist*. To see a recalculation: as **Dariusz**, open a Normal request and change its urgency to Urgent with a reason. | The detail window shows *First reply by*, *Fixed by* and the deadline status (Within target / Approaching / Overdue), counted from submission with the BR-02 targets (working hours 08:00–16:00, Mon–Fri, for Normal and Low). The worklist shows both deadlines on every row. After the urgency change, both deadlines are recalculated from the same submission time; a request already past its new deadline shows Overdue at once. Reopening a request keeps its deadlines. |
| R17 | PT17 | Press **+1 h**. Act as **Ahmed Karim** → *My worklist*, then as **Dariusz** → *Triage and assignment*. | FMR-0038 (Ahmed's job) and FMR-0039 (a contractor job) pass 80% of their resolution time at 10:00. Ahmed sees a "Deadline approaching" banner for FMR-0038 and gets an email. The warning for the contractor job FMR-0039 goes to Dariusz, not to the contractor. Each warning is sent once, and Resolved requests get none. |
| R18 | PT18 | Act as **Dariusz** → *Triage and assignment*. Then press **+1 d**. | From the start, an "Overdue" notice lists FMR-0040, which passed its deadline on 23 Nov; its detail window shows when the warning (R17) and the overdue notice (R18) were sent. After **+1 d**, the Urgent requests FMR-0029 and FMR-0037 are more than 24 hours old without being Resolved: they turn Overdue and Dariusz gets an "Overdue" email for each. If you pressed **+1 h** before (R17), FMR-0038 and FMR-0039 also pass their deadline and turn Overdue. |
| R19 | PT19 | Act as **Elif Yilmaz** → *Details* on FMR-0040 (overdue since 23 Nov) → *Save* with an empty reason, then type a reason → *Save*. Then act as **Dariusz** and open FMR-0040. | An empty reason is refused. The reason is saved with Elif's name and the time, and shows in the history and on the deadline dashboard (R20). Dariusz can read it but has no input, because it is a caretaker job; for a contractor job only Dariusz can give the reason. Other caretakers cannot add one. |
| R20 | PT20 | Act as **Sabine Kraus** (German) or **Dariusz** → *Deadline dashboard*. Keep it open and press **+1 d**. | Counts for Within target, Approaching and Overdue; every active request with its elapsed handling time, the share of its resolution time used, the due time, the deadline status and any delay reason; and the compliance rate for the last 30 days (92 %, 12 of 13, at the start). FMR-0040 is Overdue from the start. After +1 d the page updates by itself and FMR-0029 and FMR-0037 turn Overdue. Resolved requests leave the list but still count in the compliance rate. Caretakers have no dashboard tab. |

## Files

| Path | Content |
|---|---|
| `index.html` | Page shell |
| `css/styles.css` | Styles |
| `js/rules.js` | Business rules BR-01 to BR-07 and limits (Appendix A); every number is defined once here |
| `js/i18n.js` | English and German texts, email templates, date and number formats |
| `js/logic.js` | One function per requirement, with the BR-06 permission checks; F6 deadlines and notices |
| `js/seed.js` | Demo data: three buildings, 15 people, 40 requests |
| `js/views.js` | Screens, each labelled with its PT/R badge |
| `js/dashboard.js` | F6: PT19 delay reason and PT20 Maintenance Deadline Dashboard (counts, share of resolution time used, elapsed handling time, compliance rate) |
| `js/app.js` | Starts the app and connects clicks and forms to the logic |

## What is simulated

- **Email** goes to the outbox panel, not to real addresses.
- **Time** is the demo clock, so 1-hour, 24-hour, 48-hour and 7-day rules can be shown in seconds.
- **Offline mode** is a toggle; the app does not detect the real network.
- **Pictures**: only file names are stored.
- **Accounts**: passwords are stored in plain text in the browser. A real system would hash them.
