# FixMyRoom prototype (Milestone 1)

A clickable prototype of FixMyRoom, the maintenance-request system for CampusLiving Berlin. It
demonstrates the five features F1–F5 and the fifteen requirements R01–R15 from
[`../SRS.md`](../SRS.md).

It is plain HTML, CSS and JavaScript: no install, no build step, no server, no internet.

## How to run it

**Option 1 (simplest):** open `index.html` in a browser (Chrome, Edge, Firefox or Safari).

**Option 2 (local web server):** run this from inside `M1/prototype`, then open
<http://localhost:8000>.

```
python -m http.server 8000
```

Use Option 2 if your browser blocks local storage for files opened from disk. The prototype
still runs either way, but without storage the data resets on every page reload.

## How the demo works

| Control (top bar) | What it does |
|---|---|
| **Act as** | Switches between people: residents, caretakers, the head caretaker (Dariusz Nowak), the housing office (Hanna Vogel) and the head of housing operations (Sabine Kraus). Each person sees only the screens and data that BR-06 allows. |
| **EN / DE** | Switches the language. Each person keeps their own language (R04). |
| **Demo clock** with **+1 h / +1 d / +7 d** | The app runs on a simulated clock, starting **Monday 30 Nov 2026, 09:30**. Moving it forward triggers the time rules: urgent escalation (R08), auto-close after 7 days (BR-05), activation-link expiry (R01) and data retention (BR-07). |
| **Go offline / Go online** | Shown for caretakers only. Simulates losing the connection in a basement (R11). |
| **Reset demo** | Restores the starting data. |
| **Outbox** (right panel) | The simulated email service (SRS 3.4). Every email the system sends appears here, in the recipient's language. Activation links and contractor work-order links can be opened from here. |

Every screen shows badges such as `PT10 · R10` that name the prototype element and requirement it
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
| R07 | PT07 | As **Dariusz** → *Details* → choose *Berlin Sanitär GmbH* → *Assign*. In the outbox, open the work order's link → *Accept job* → *Report job complete*. | Status Assigned. The work order email has a secure link. The contractor page shows the room but not the resident's name. Dariusz gets a "job complete" email and marks it Resolved (BR-05). Reassigning is recorded in the history. |
| R08 | PT08 | Press **+1 h** (FMR-0037, the urgent leak, has been unassigned since 09:10). | Dariusz gets an escalation email and the request shows "escalated". Outside 08:00–16:00, new urgent requests alert only the on-call caretaker chosen on the triage screen. |
| R09 | PT09 | Act as **Piotr** → *Details* on FMR-0029 (Amir answered "No") → *Schedule visit*. Act as **Amir** → *My requests* → *Confirm this visit time*. Back as **Piotr** → *Record room entry*. For a "Yes" request (FMR-0034, **Elif Yilmaz**), try a visit less than 24 h ahead. | "No": the request stays Assigned until Amir confirms, then becomes Scheduled. Each entry is logged with date, time and caretaker (also on the head caretaker's *Room entry log*). "Yes": less than 24 h ahead is refused; otherwise the request is Scheduled at once and the resident gets a notice. |
| R10 | PT10 | Act as **Piotr** → *My worklist*. | The order is Urgent (FMR-0029), then Normal with 5 affected (FMR-0030), then Normal (FMR-0028). Each row has *Set In Progress* / *Set Resolved* with a note. |
| R11 | PT11 | As **Piotr** → *Go offline* → set two requests to In Progress. Act as **Dariusz** and change the urgency of one of them. Back as **Piotr** → *Go online*. | Offline, the worklist still works and changes show "waiting to sync", with no emails sent. Online, one change syncs. The other is not applied, and a warning names the newer change. |
| R12 | PT12 | Act as **Amir** → *My requests*. | Each request shows its status, the visit time, the full status history with dates, and the emails sent to him. Every status change sends a new email. |
| R13 | PT13 | As **Amir** → FMR-0031 (Resolved) → *Yes, it is fixed*, or *Reopen* with a comment. To see auto-close, act as **Lena Schmidt** and press **+1 d**. | Confirm → Closed. Reopen → back to Assigned with the comment saved. Lena's FMR-0032 closes automatically 7 days after it was resolved. |
| R14 | PT14 | Act as **Sabine Kraus** → *Reports* → choose a period, building and urgency → *Show report* → *Export CSV*. | Count, median and 90th-percentile times for first response and resolution, and the % within the BR-02 targets. The CSV holds the same figures. |
| R15 | PT15 | Same screen, second report → *Export CSV*. | New, closed and open counts per building and category, plus the 10 oldest open requests with days open. |

## Files

| Path | Content |
|---|---|
| `index.html` | Page shell |
| `css/styles.css` | Styles |
| `js/rules.js` | Business rules BR-01 to BR-07 and limits (Appendix A); every number is defined once here |
| `js/i18n.js` | English and German texts, email templates, date and number formats |
| `js/logic.js` | One function per requirement, with the BR-06 permission checks |
| `js/seed.js` | Demo data: three buildings, 15 people, about 37 requests |
| `js/views.js` | Screens, each labelled with its PT/R badge |
| `js/app.js` | Starts the app and connects clicks and forms to the logic |

## What is simulated

- **Email** goes to the outbox panel, not to real addresses.
- **Time** is the demo clock, so 1-hour, 48-hour and 7-day rules can be shown in seconds.
- **Offline mode** is a toggle; the app does not detect the real network.
- **Pictures**: only file names are stored.
- **Accounts**: passwords are stored in plain text in the browser. A real system would hash them.
