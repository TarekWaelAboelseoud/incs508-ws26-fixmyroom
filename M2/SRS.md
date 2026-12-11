# Software Requirements Specification for FixMyRoom

### Maintenance Requests for Student Housing (CampusLiving Berlin)

**Version 2.0 (Milestone 2)**

**Prepared by:** Renad Osama 16001737, Deema Sameh 16002455, Nada Adel 16007138, Tarek Wael Aboelseoud 16002769, Youssef Elkess 16009508

**Organization:** German International University (GIU), Faculty of Informatics and Computer Science

**Date created:** 24 November 2026

## Table of Contents

- Revision History
- 1\. Introduction
- 2\. Overall Description
- 3\. External Interface Requirements
- 4\. System Features
- 5\. Other Nonfunctional Requirements
- 6\. Other Requirements
- Appendix A: Glossary
- Appendix B: Analysis Models
- Appendix C: To Be Determined List

## Revision History

| **Name** | **Date** | **Reason For Changes** | **Version** |
|---|---|---|---|
| Team RND - FixMyRoom | 2026-11-24 | Milestone 1: 5 features, 15 requirements, business rules,& traceability | 1.0 |
| Team RND - FixMyRoom | 2026-11-29 | Fixes after team review: one urgency decider, BR-03 as a first-match table, R02 and R05 simplified, B.4 smells added, PT prefix for prototype IDs | 1.1 |
| Team RND - FixMyRoom | 2026-12-08 | Milestone 2: F5 and its requirements R14 and R15 deleted, F6 Maintenance Deadline Monitoring and Escalation added (R16-R20), R07, R09, R12 and R13 modified, inconsistencies fixed | 2.0 |

## 1. Introduction

### 1.1 Purpose

This document specifies the requirements of **FixMyRoom** project, **version 2.0**, a system for reporting, assigning, tracking and closing maintenance requests for student residents and housing - CampusLiving Berlin. It covers the first version of the product: residents reporting, prioritizing and assignment, scheduling, status tracking and closing, and deadline monitoring and escalation. Management reports (F5) were removed in Milestone 2. Rent payments, room allocation, purchasing of spare part and contractor invoicing are outside this version/scope.

### 1.2 Document Conventions

1. **R01–R13 and R16–R20 are binding requirements. R14 and R15 are deleted and do not bind:** Each requirement has a unique ID, one type, one feature and one priority. Everything else like (descriptions, assumptions, business rules, and interface descriptions) is context that the requirements refer to.
2. **Types:** There are 3 types **FR** = Functional Requirement, **NFR** = Non-Functional Requirement, **C** = Constraint.
3. **Priority:** We have High, Medium and Low set for every requirement. (a requirement does not inherit its feature's priority).
4. **Keywords:** The keyword "must" marks a binding line. Each requirement has one reading and a verification line in Given / When / Then form.
5. **One place for each fact (PDRE, DRY):** numbers and rules (urgency levels, response-time targets, room-entry rules, roles). Requirements do not copy them, they point to them.
6. **IDs:** F1-F6 features, R01-R20 requirements, BR-01-BR-07 business rules, A01-A10 assumptions, T1-T6 open items, PT01-PT20 planned prototype elements.
7. **Change tags (Milestone 2):** a requirement that is new, modified or deleted since Milestone 1 starts with [new], [modified] or [deleted] before its ID. A requirement without a tag is unchanged.

### 1.3 Intended Audience and Reading Suggestions

| **Reader** | **Start with** | **Then read** |
|---|---|---|
| Client (Ms. Kraus) | 1.4, 2.2, 5.5 | 4 (feature descriptions), Appendix C |
| Head caretaker (Mr. Dariusz Nowak) and caretakers | 2.2, 4.2, 4.3 | 5.5 (BR-01 to BR-03) |
| Housing office (Ms. Hanna Vogel), residents' council (Mr. Kofi Mensah) | 2.7, 5.3, 5.5 | 4.1, 4.4 |
| Developers, project managers and testers | 4 (all requirements) | 3, 5.5, Appendix B (traceability) |
| TA and instructor | Appendix B.1 and B.2 (traceability), B.4 (PDRE check) | 4 |

### 1.4 Product Scope

FixMyRoom replaces the old way of reporting problems using emails and paper forms with a new digital system. Its purpose is to achieve the four main goals set by CampusLiving.

- **BG1:** No maintenance request gets lost.
- **BG2:** Urgent problems are fixed faster than today.
- **BG3:** Residents always know the status of their request.
- **BG4:** Management can measure how quickly requests are handled.

| **Business goal** | **Features that serve it** |
|---|---|
| BG1 | F1, F2, F3, F4, F6 |
| BG2 | F2, F3, F6 |
| BG3 | F1, F4 |
| BG4 | F6 |

### 1.5 References

1. Requirements Engineering – the Case Study: FixMyRoom document
2. Requirements Engineering – the project Milestone 1 document
3. Requirements Engineering – the project Milestone 2 document
4. The SRS template in Week 7.
5. Lecture 8 for PDRE
6. Regulation (EU) 2016/679, General Data Protection Regulation (GDPR).

## 2. Overall Description

### 2.1 Product Perspective

FixMyRoom is a system that helps students report problems in their rooms. Instead of using papers and emails, everything is handled through one system.

It replaces three old ways of reporting problems:

- Sending emails to the housing office.
- Filling out paper forms at the caretakers' office.
- Giving caretakers printed lists every morning.

The system connects to two outside services:

1. **Housing office records:** To get information about students who live in the accommodation.
2. **Email service:** To send messages to students and send repair requests to contractors.

### 2.2 Product Functions

| **Feature** | **Name** | **One-line summary** |
|---|---|---|
| **F1** | Resident Reporting | Students can log in, report problems, see and join other students' reports, use English or German, and keep their personal information safe. |
| **F2** | Prioritize and Assign | Each request gets a level of urgency, an owner (caretaker or contractor), and the urgent ones send an alert. |
| **F3** | Schedule and Perform Work | Visits are planned, people follow the room rules, caretakers fix the most important problems first, and the system works without internet too. |
| **F4** | Track and Close Requests | Students can see when their request changes. It is closed when they say the problem is fixed, or when the confirmation period (BR-05) ends without an answer. |
| **F5** | Management Reports | (Removed in Milestone 2.) Keeping track of how long things take, how many requests there are, and how many are still waiting to be fixed. |
| F6 | Maintenance Deadline Monitoring and Escalation | Deadlines are calculated for every request. Caretakers get a warning before a deadline, the head caretaker gets an escalation when it is missed, and a dashboard shows the deadline status. |

### 2.3 User Classes and Characteristics

| **User class** | **Who** | **Usage** | **Technical level** | **Importance** |
|---|---|---|---|---|
| **Residents** | Students from universities | Occasional<br>phone or laptop | English or German | **Primary** (largest group, source of requests) |
| **Caretaker** | CampusLiving repair staff | Daily<br>phone or tablet, basements and plant rooms | Basic | **Primary** |
| **Head caretaker** (Mr. Dariusz Nowak) | Plans and prioritizes all repair work | Daily | Basic to medium | **Primary** |
| **Head of housing operations** (Ms. Sabine Kraus) | Client, budget owner, passes figures to the board | Weekly or monthly | Medium | Primary (deadline dashboard) |
| **Housing office** (Ms. Hanna Vogel) | Tenancy contracts, complaints, costs | Occasional | Medium | Secondary (creates accounts) |
| **External contractor** | Plumbers, electricians, other trades | Per job, no account | Varies | Secondary |
| **Management board** | Approves budgets | Receives reports from Ms. Kraus | n/a | Indirect (no login) |
| **Residents' council** (Mr. Kofi Mensah) | Represents residents | Consulted on rules | n/a | Indirect (no login) |

### 2.4 Operating Environment

- A website that works on phones, tablets, and laptops.
- Students use their own devices, and caretakers use phones or tablets.
- Caretakers can still use the system in places without internet or phone signal, like basements.

### 2.5 Design and Implementation Constraints

Known constraints from the case, and where each is handled:

| **Constraint** | **Handled by** |
|---|---|
| The system will store personal data about residents | **R05** (C) and BR-06, BR-07 |
| Caretakers work in basements and plant rooms | **R11** (NFR) |
| The budget is limited and approved by the management board | Assumption A08 (web app, no native apps, no SMS); items moved to the backlog in Section 6 |

### 2.6 User Documentation

- A one-page guide for students in English and German explaining how to log in, report problems, and check their requests.
- A one-page guide for caretakers explaining how to see their tasks, update them, and work without internet.
- Simple instructions inside the app to help users fill out forms and answer questions about entering rooms.
- No printed books or manuals will be provided (A08).

### 2.7 Assumptions and Dependencies

The case study does not give answers to some questions, so the team made its own decisions. These are just assumptions, not confirmed facts. The assumptions marked ⚠ must be checked with the client first (Appendix C).

| **ID** | **Assumption** | **Case item it answers** |
|---|---|---|
| A01 | CampusLiving has 3 buildings (Haus A, Haus B, Haus C) with about 450 rooms and 600 residents. Rooms are numbered \<haus letter\> \<floor\> \<2 digits\> like B-3-12. Shared areas are named by building and place, for example Haus B- laundry room 1. | Building and room numbers |
| A02 | Around 20 new requests per day, the problem types in BR-01 cover most of them. | Request volumes and categories |
| A03 | Caretakers work Monday–Friday, 08:00–16:00. Outside these hours one on call caretaker that is available for Urgent requests. ⚠ | What happens outside working hours |
| A04 | The head caretaker has the final say on urgency, the system only proposes it (BR-01). | How urgency is decided |
| A05 | Residents use their own phones or laptops, and CampusLiving gives caretakers a phone or tablet. | Which devices are available |
| A06 | The interface languages are English and German. | Supported languages |
| A07 | Residents log in with the email address in their tenancy record, and the housing office creates the accounts. Contractors have no account and use a secure link per job. ⚠ | How residents log in; how contractors work |
| A08 | The budget allows a web application only, no native mobile app, no SMS, no payment features. | Limited budget |
| A09 | Costs and invoicing (who pays for what) stay outside FixMyRoom. The system records no costs. | Who pays for what |
| A10 | Today caretakers repair on a printed list and contractors are phoned or emailed by the head caretaker, the new work-order email (R07) replaces that. ⚠ | How caretakers and contractors work today |

**Dependencies:** an up-to-date tenancy record from the housing office (R01), a working email service (R02, R07, R08, R09, R12, R17, R18), and the on-call caretaker being named by the head caretaker (R08).

## 3. External Interface Requirements

This section only explains how the system connects to other things. It doesn't add new rules or requirements.Other sections use the names of these connections. This means if the team changes the company or technology they use, they only need to update this section, not the whole document.

### 3.1 User Interfaces

Three responsive web areas, all bilingual (R04):

| **Area** | **Users** | **Main screens (see Appendix B.2 for the prototype IDs)** |
|---|---|---|
| **Resident portal** | Residents | Login, new request, duplicate check, my requests with status timeline, confirm or reopen |
| **Caretaker worklist** | Caretakers | Daily worklist, request detail, schedule visit, status update (touch-friendly, works offline) |
| **Back office** | Head caretaker, housing office, head of housing operations | Triage and assignment board, account creation, deadline dashboard |

**Design intent (informative, not binding, only R01–R13 and R16–R20 bind):** Every screen has a button to change the language and get help. Error messages explain what went wrong and how to fix it. Buttons are big enough to tap easily.

### 3.2 Hardware Interfaces

No extra equipment is needed. Users can use their phone's camera or photos to add pictures if they want. Caretakers' devices save information so they can work without internet.

### 3.3 Software Interfaces

| **Interface** | **Purpose** | **Data in / out** |
|---|---|---|
| **Web browser** (current and previous major version of Chrome, Edge, Safari) | Runs all three areas | Pages, forms, photos |
| **Tenancy record** (from the housing office) | Source of resident accounts | Resident name, email, room number, tenancy start/end |
| **Data store** | Keeps requests, history, accounts | Requests, status history, entry log, accounts |

### 3.4 Communications Interfaces

| **Interface** | **Purpose** |
|---|---|
| **Email notification** | The system sends messages to help users, like when they make a new account, report a problem, get updates, receive a visit time, when something is urgent, or when a deadline is near or missed. It also sends repair requests to contractors. Messages are sent in the language the person chooses. |
| **Contractor work order** | An email that tells the contractor where the problem is, what happened, includes pictures, how urgent it is, and the room-entry rules. It also has a safe link for the contractor. |
| **Secure contractor link** | A link for one repair job. The contractor can use it to accept the job and say when it is finished, without needing an account. The link stops working when the job is closed or when the contractor is no longer assigned to the request. |
| **HTTPS** | The website uses HTTPS to keep information safe when people send it between their browser and the system. |

## 4. System Features

Six features and twenty requirement IDs. F5 and its requirements R14 and R15 were deleted in Milestone 2, so five features and eighteen requirements are active. Every requirement shows: type, priority, source in the case description, verification (Given / When / Then) and prototype element (Appendix B.2).

| **Feature** | **Requirements** |
|---|---|
| F1 Resident Reporting | R01, R02, R03, R04, R05 |
| F2 Prioritize and Assign | R06, R07, R08 |
| F3 Schedule and Perform Work | R09, R10, R11 |
| F4 Track and Close Requests | R12, R13 |
| F5 Management Reports (removed in Milestone 2) | R14, R15 (both deleted) |
| F6 Maintenance Deadline Monitoring and Escalation | R16, R17, R18, R19, R20 |

### 4.1 F1: Resident Reporting

#### 4.1.1 Description and Priority

**Priority: High.** Residents log in and report problems in a few steps, see whether the same problem is already reported, use their own language, and trust that their personal data is protected. This feature stops requests from being lost or sent several times (BG1).

#### 4.1.2 Stimulus/Response Sequences

| **Stimulus** | **Response** |
|---|---|
| Resident opens the activation link | The System asks for a password and opens the portal |
| Resident chooses a location and problem type | The system shows a warning when there is a dangerous problem and shows all the open requests related to it. |
| Resident chooses "I am also affected" | The system adds the student to an existing problem report and shows how many students reported it. |
| Resident submits the form | The system saves the request, gives it a number, and sends a message to confirm it. |
| Resident changes the language | Every screen and later email appear in that language |

#### 4.1.3 Functional Requirements

**R01 — Resident login** · Type: **FR** · Priority: **High**

- **Statement:** Students must log in using their email and password. The housing office must create their accounts and send them a link by email. The link must work for 48 hours and let students create their passwords.
- **Source:** Case, Left Open "How residents log in"; Known Constraint "The system will store personal data about residents". The case leaves the login method open, so the team chose email and password (A07). Students come from different universities, so they cannot all use one university login.
- **Verification:** *Given* the housing office has created a student account, *when* the student opens the link within 48 hours and creates a password, *then* they can log in and see only their own requests.
- **Prototype:** PT01.

**R02 — Submit a request** · Type: **FR** · Priority: **High**

- **Statement:** Students must be able to report a problem by choosing the location (their room or a shared area) and the problem type (BR-01), writing a description, and adding pictures if they want (limits in the glossary, Appendix A). They must also answer whether someone can enter their room (BR-03). The system must give each report a unique number, show it on the screen within 5 seconds and send a confirmation by email (3.4). For a dangerous problem, it must show the warning defined in BR-01.
- **Source:** Case, Problem bullets 1 and 2 (requests get lost or are not answered); In Scope "Reporting a problem"; Left Open "Request volumes and categories"; BG1.
- **Verification:** *Given* a student is logged in, *when* they send a complete report, *then* the system shows a unique number on the screen within 5 seconds, sends a confirmation by email and marks the request as *Submitted*.
- **Prototype:** PT02.

**R03 — Duplicate check** · Type: **FR** · Priority: **High**

- **Statement**: To avoid duplicate requests, the system must show existing open requests that match the same location and problem type (BR-04). Users must be able to select “I am also affected” instead of submitting another request for the same issue. Each request must display the total number of affected users.
- **Source**: Case, Problem bullet 1 (“reported several times”); First Question 4 (ten residents reporting the same broken washing machine); BG1.
- **Verification**: *Given* an open request for *Haus B – Laundry room 1 / washing machine not working*, *when* another resident selects “I am also affected”, *then* the number of affected users increases by one without creating a duplicate request.
- **Prototype**: PT03.

**R04 — English and German** · Type: **NFR** (usability) · Priority: **High**

- **Statement:** Everything must be available in both English and German, and the resident must be able to switch language from any screen. In the next login, everything must be displayed in the chosen language automatically.
- **Source:** Case, Context ("many of them international"); Left Open "Supported languages"; BG3.
- **Verification:** *Given* that a resident selected German, all text on the screen opened or email received must be in German. Same applied if English was selected.
- **Prototype:** PT04.

**R05 — Protection of personal data** · Type: **C** (legal) · Priority: **High**

- Statement: The residents' personal data, including their name, email, room number and request content, must be protected by following the data visibility rules defined in BR-06 and the data retention rule defined in BR-07.
- **Source**: Case, Known Constraint “The system will store personal data about residents”; stakeholders Ms. Vogel and Mr. Mensah (privacy).
- **Verification**: *Given* a caretaker who is not assigned to a request, *when* they open their worklist, *then* that request is not shown to them and the resident's name and email are hidden. *Given* the assigned caretaker, *then* the resident's name, room number and email are visible. *Given* a resident whose tenancy ended more than the BR-07 period ago, *then* their name and email are no longer stored.
- **Prototype**: PT05.

### 4.2 F2: Prioritize and Assign

#### 4.2.1 Description and Priority

**Priority: High.** Each maintenance request is given an urgency level and assigned to exactly one owner. Urgent requests are brought to a caretaker’s attention immediately so they can be handled sooner. This feature mainly supports BG2 by ensuring urgent problems get resolved faster as request priorities have been clarified.

#### 4.2.2 Stimulus/Response Sequences

| **Stimulus** | **Response** |
|---|---|
| A new request is submitted | The system suggests an urgency level based on BR-01. |
| Head caretaker changes the urgency level | The system asks for a reason and records it with the user’s name. |
| Head caretaker selects a caretaker or contractor | The request status changes to *Assigned*. When a contractor is chosen, the work order is sent by email |
| A request is marked as urgent | The system notifies the on-duty or on-call caretaker. If the request is still unassigned after the Urgent first response time in BR-02, it is escalated. |

#### 4.2.3 Functional Requirements

**R06 — Urgency proposal and confirmation** · Type: **FR** · Priority: **High**

- **Statement:** Once a request is submitted, the system must suggest an urgency level (Urgent, Normal or Low) based on the problem type and the table in BR-01. The head caretaker must be able to confirm or change the suggested level. Any change must be recorded along with a written reason and the name of the user who made it.
- **Source:** Case, First Question 1 (what makes a request urgent and who decides); Left Open "How urgency is decided"; BG2; A04.
- **Verification:** *Given a new request of type Active water leak, when the request is submitted, then the system suggests Urgent as its urgency level. When the head caretaker attempts to change the level to Normal without providing a reason, then the system rejects the change.*
- **Prototype:** PT06.

[modified] R07 — **Assignment to caretaker or contractor** · Type: **FR** · Priority: **High**

- **Statement:** The head caretaker must be able to assign each request to exactly one caretaker or contractor. If a contractor is selected, the system must send them the work order by email (3.4). The head caretaker must also be able to reassign requests, with each reassignment recorded in the request history. When a request is reassigned, the secure link of the previous contractor stops working.
- **Source:** Case, In Scope "Assigning and scheduling work"; "External contractors are involved in some jobs. How they receive and report work is not yet clear"; Left Open "How caretakers and contractors work today"; BG1.
- **Verification:** *Given a maintenance request, when the head caretaker assigns it to a plumbing contractor, then its status changes to Assigned. The contractor receives an email containing the work order and a link through which they can confirm the job. Given a request assigned to a caretaker, when the head caretaker reassigns it to another caretaker, then the new caretaker is its only assigned owner and the reassignment is recorded in the request history. When a user who is not the head caretaker tries to reassign the request, then the system rejects the action. Given a request assigned to contractor A, when the head caretaker reassigns it to contractor B, then the link of contractor A no longer gives access and contractor B receives a new work order.*
- **Prototype:** PT07.

**R08 — Urgent alert and escalation** · Type: **FR** · Priority: **High**

- **Statement:** As soon as a request is marked as Urgent, the system must notify the caretaker on duty. Outside working hours, the notification must be sent to the on-call caretaker chosen by the head caretaker (BR-02). If no one is assigned to the request within the first response time for Urgent requests in BR-02, the system must notify the head caretaker.
- **Source:** Case, First Question 2 (outside the caretakers' working hours); BG2; Problem bullet 3 (no overview of priorities).
- **Verification:** *Given an Urgent request submitted at 22:00, when the request is submitted, then the on-call caretaker is notified immediately. When the BR-02 first response time for Urgent requests passes and the request is still unassigned, then the head caretaker is also notified.*
- **Prototype:** PT08.

### 4.3 F3: Schedule and Perform Work

#### 4.3.1 Description and Priority

**Priority: High.** Visits are planned with respect for residents' rooms, and caretakers work from a prioritized list that replaces the printed morning list, including where there is no signal. Serves BG1 and BG2.

#### 4.3.2 Stimulus/Response Sequences

| **Stimulus** | **Response** |
|---|---|
| The caretaker suggests a time window for the visit | If BR-03 requires the resident's confirmation, the system asks them to confirm the proposed time. In the other cases (shared area, entry allowed, emergency exception), the request becomes Scheduled and the resident is notified. |
| The resident confirms the proposed time window | The request status changes to *Scheduled*. |
| The caretaker opens the worklist | The system displays open requests in order of priority. |
| The caretaker changes the status to *In Progress* or *Resolved* and adds a note | The system saves the new status and note, then notifies the resident (R12). |
| The caretaker loses internet connection in a basement | The worklist remains available, and any changes made are synchronized once the connection returns. |

#### 4.3.3 Functional Requirements

[modified] R09 — **Schedule a visit under the room-entry rule** · Type: **FR** · Priority: **High**

- **Statement:** The assigned caretaker or head caretaker must be able to schedule a maintenance visit by selecting a date and time window. The system must follow the first matching row of BR-03 for every visit: it asks the resident to confirm the time, or it notifies them in advance, or it needs no confirmation in a shared area and in the emergency exception. The request must become Scheduled once the resident confirms the time. When BR-03 does not require a confirmation, it must become Scheduled as soon as the caretaker schedules the visit. Every room entry must also be recorded in the system.
- **Source:** Case, In Scope "Assigning and scheduling work"; First Question 3 (may a caretaker enter a room when the resident is not there); Left Open "Rules for entering residents' rooms"; Known Constraint "personal data".
- **Verification:** *Given a request where row 4 of BR-03 applies, when the caretaker suggests a visit time, then the request remains Assigned until the resident confirms. After confirmation, its status changes to Scheduled. Given a request where row 2 of BR-03 applies, when the caretaker schedules a visit, then the status changes to Scheduled and the resident receives a notification in advance, as BR-03 requires. Given a request where row 1 of BR-03 applies (shared area), when the caretaker schedules a visit, then the status changes to Scheduled without a confirmation. Given a request where row 3 of BR-03 applies, when the head caretaker authorises entry and schedules the visit, then the request becomes Scheduled and the resident is notified after the entry. When the caretaker records the room entry, then the system stores the date, time and caretaker's name.*
- **Prototype:** PT09.

**R10 — Prioritized worklist and status update** · Type: **FR** · Priority: **High**

- **Statement:** Each caretaker must have a worklist showing their assigned open requests. Requests must be sorted by urgency, then by the number of affected residents (highest first), and then by how long they have been waiting (oldest first). From the worklist, caretakers must be able to set a request to *In Progress* or *Resolved* and add a note.
- **Source:** Case, Problem bullet 3 ("printed list each morning ... no overview of priorities"); BG2.
- **Verification:** *Given a caretaker with three open requests (Normal, Urgent, and Normal with 5 affected residents), when they open the worklist, then the requests appear in this order: Urgent, Normal with 5 affected residents, Normal.*
- **Prototype:** PT10.

**R11 — Offline use for caretakers** · Type: **NFR** (reliability) · Priority: **High**

- **Statement:** The caretaker's worklist must be accessible even if there is no internet connection. Caretakers must still be able to view their assigned requests, update statuses and add notes while offline. Once the connection is restored, all changes must automatically sync within 60 seconds. If another user has made a newer change to the same request, the system must notify the caretaker of the change instead of just replacing the newer update.
- **Source:** Case, Known Constraint "Caretakers work inside the buildings, including basements and plant rooms".
- **Verification:** *Given a caretaker whose device has no internet connection, when they change a request's status to In Progress and reconnect later, then the change must appear for all users within 60 seconds. Given another user changed the same request while the caretaker was offline, when the connection returns, then the system must notify the caretaker of the newer change and must not replace it.*
- **Prototype:** PT11.

<!-- KEEP-LINE: Renad deletes this line at the very end -->

### 4.4 F4: Track and Close Requests

#### 4.4.1 Description and Priority

**Priority: High.** Residents must be able to check the progress of their requests at any time. A request can only be closed after the resident confirms that the problem has been fixed or the confirmation period has ended. This feature supports BG3 as it keeps residents informed and BG1 as it ensures no request is closed without being properly handled.

#### 4.4.2 Stimulus/Response Sequences

| **Stimulus** | **Response** |
|---|---|
| A request’s status changes | The resident is able to see the updated status on their request and receives an email notification. |
| The caretaker changes the status to *Resolved* | The system asks the resident to confirm that their problem has actually been fixed. |
| The resident confirms the resolution | The request status changes to *Closed*. |
| The resident reopens the request and adds a comment | The request status changes back to *Assigned*. |
| The confirmation period defined in BR-05 passes without a response | The system automatically closes the request. |

#### 4.4.3 Functional Requirements

[modified] R12 — **Status visibility and notification** · Type: **FR** · Priority: **High**

- **Statement:** Residents must be able to view the status of all of their requests (see Status in Appendix A). They must also be able to see the scheduled visit time and the full status history, including the date and time of each update. Whenever a request's status changes, the system must display the new status within 5 seconds and send an email (3.4) to the resident within 5 minutes. Both times start when the status change reaches the server. For a change made offline (R11), the 5 seconds for the display are part of the 60 seconds in R11, counted from the reconnection. The 5 minutes for the email start when the change has synced.
- **Source:** Case, Problem bullet 2 ("Residents do not know whether anyone is working on their request"); BG3.
- **Verification:** *Given a resident with an open request, when a caretaker changes its status to In Progress, then the new status should appear within 5 seconds and the resident must receive an email within 5 minutes. Given a caretaker who changed a status while offline, when the device reconnects, then the new status appears within the 60 seconds of R11, and the resident gets the email within 5 minutes after the change has synced.*
- **Prototype:** PT12.

[modified] R13 — **Resident confirmation and closing** · Type: **FR** · Priority: **High**

- **Statement:** When a caretaker marks a request as *Resolved*, the system must ask the resident who first reported the request (BR-05) to confirm that the problem has been fixed. That resident must have two options: confirm the problem is fixed, which changes the request status to *Closed*, or reopen the request by adding a comment, which changes its status back to *Assigned*. If the resident does not respond before the confirmation period defined in BR-05 passes, the system will automatically close the request. Other residents linked to the request (BR-04) only receive its updates.
- **Source:** Case, In Scope "Closing requests"; BG1 and BG3.
- **Verification:** *Given a request with the status Resolved, when the resident does not respond before the BR-05 confirmation period ends, then the request status changes to Closed. When the resident reopens the request before the confirmation period ends, then its status changes back to Assigned and the resident's comment is saved. Given a request linked to several residents (BR-04), when a resident who did not report it first tries to confirm or reopen it, then the system does not allow it, and the resident who reported it first still can.*
- **Prototype:** PT13.

### 4.5 F5: Management Reports (removed in Milestone 2)

#### 4.5.1 Description and Priority

**Removed in Milestone 2.** The requirements R14 and R15 stay below with their original text and the deleted tag. BG4 is now served by F6. This whole section 4.5 is historical and not binding. It is kept only to show what was removed, and nothing in it applies to version 2.0.

**Former priority: Medium.** This feature helps Ms. Kraus get the information and numbers she needs to show the management board. It needs F1–F4 to collect correct information and times, so we will do it after them. It mainly helps with BG4.

#### 4.5.2 Stimulus/Response Sequences (historical, not binding)

| **Stimulus** | **Response** |
|---|---|
| Ms. Kraus selects a time period, building and urgency level | The system displays the number of requests, the median and 90th-percentile times for first response and resolution, and the percentage of requests that met the BR-02 targets (R14). |
| Ms. Kraus selects a time period | The system displays the number of new, closed and open requests for each building and problem category, and the 10 oldest open requests (R15). |
| Ms. Kraus clicks *Export* | The system generates and downloads a CSV file containing the report data. |

#### 4.5.3 Functional Requirements (historical, not binding)

[deleted] R14 — **Handling-time report** · Type: **FR** · Priority: **Medium**

- **Statement:** The head of housing operations and the head caretaker must be able to generate a report by selecting a time period, building and urgency level. The report must show the total number of requests, the median and 90th-percentile times for both first response and resolution, and the percentage of requests that met the targets defined in BR-02. Users must also be able to export the report (3.1).
- **Source:** Case, BG4; In Scope "Reports for management"; Problem bullet 4; First Question 6 (which numbers does Ms. Kraus need).
- **Verification:** *Given 10 closed requests in March for Haus A, when Ms. Kraus selects March and Haus A, then the report displays 10 requests, both median times, both 90th-percentile times and the percentage of requests that met the BR-02 targets. The exported CSV file must contain the same figures shown in the report.*
- **Prototype:** PT14.

[deleted] R15 — **Volume and backlog report** · Type: **FR** · Priority: **Medium**

- **Statement:** The head of housing operations and the head caretaker must be able to view the number of new, closed and currently open requests for a selected time period, grouped by building and problem category. The report must also include a list of the 10 oldest open requests and provide an option to export the results (3.1).
- **Source:** Case, BG4; In Scope "Reports for management"; Problem bullet 4 ("Management cannot determine how quickly problems are fixed"); First Question 6.
- **Verification:** *Given open requests in Haus A and Haus B, when the report is opened, then the system displays the request counts for each building and problem category, along with the 10 oldest open requests and how many days each has been open.*
- **Prototype:** PT15.

### 4.6 F6: Maintenance Deadline Monitoring and Escalation

#### 4.6.1 Description and Priority

**Priority: High.** The system gives every request a deadline. It reminds the caretaker before the deadline. If the deadline is missed, it tells the head caretaker. The caretaker can also explain why the problem is late. A live dashboard shows which requests are on time and which are late. This helps fix urgent problems faster (BG2) and lets management see how quickly problems are fixed (BG4).

#### 4.6.2 Stimulus/Response Sequences

| **Stimulus** | **Response** |
|---|---|
| A new request is sent, or its urgency is changed. | The system sets and shows when the request should get its first reply and when it should be fixed (R16). |
| An active request reaches the Approaching status (BR-02). | The system sends a reminder to the assigned caretaker, or to the head caretaker if a contractor has the job or nobody is assigned (R17). |
| An active request becomes Overdue (BR-02). | The system notifies the head caretaker (R18). |
| The assigned caretaker, or the head caretaker for a contractor job, records a reason for the delay | The system saves the reason with the request (R19). |
| The head caretaker or the head of housing operations opens the dashboard to see how the requests are going. | The system shows active requests by deadline status, how long they have been handled, and the percentage of requests that meet their deadlines (R20). |

#### 4.6.3 Functional Requirements

[new] R16 — **Maintenance deadline calculation** · Type: **FR** · Priority: **High**

- **Statement:** The system must show when each maintenance request should get its first reply and when it should be fixed. These times depend on how urgent the request is and the targets in BR-02. If the urgency changes, the system must update the deadlines. All deadlines are counted from the time the request was submitted, also after an urgency change or a reopening (BR-02).
- **Source:** Case, Problem bullet 4 ("Management cannot determine how quickly problems are fixed"); In Scope "Tracking request status"; BG2, BG4.
- **Verification:** *Given* an Urgent request, *when* it is sent, *then* the system shows when it should get its first reply and when it should be fixed, using the Urgent targets in BR-02. *Given* the head caretaker changes the urgency to Low, *then* the system updates the deadlines using the Low targets. Given a Normal request submitted on Monday at 09:00, when the head caretaker changes it to Urgent on Monday at 14:00, then the resolution deadline is Tuesday at 09:00.
- **Prototype:** PT16.

[new] R17 — **Approaching-deadline warning** · Type: **FR** · Priority: **High**

- **Statement:** The system must notify the assigned caretaker when an active maintenance request reaches the Approaching status defined in BR-02. If the request is assigned to a contractor or is still unassigned, the notification must be sent to the head caretaker instead. Contractors have no account (A07), so the head caretaker, who assigned the job, receives it.
- **Source:** Case, Problem bullet 1 (requests "remain unanswered for days"); Problem bullet 3 (no overview of priorities); BG1, BG2.
- **Verification:** Given an active request, when it reaches the Approaching status (BR-02), then the assigned caretaker gets a notification. Given an active request assigned to a contractor, when it reaches the Approaching status, then the head caretaker gets the notification. Given an active request that is still unassigned, when it reaches the Approaching status, then the head caretaker gets the notification. Given a request that is Resolved, then no notification is sent.
- **Prototype:** PT17.

[new] R18 — **Overdue resolution escalation** · Type: **FR** · Priority: **High**

- **Statement:** The system must notify the head caretaker when an active maintenance request becomes Overdue according to BR-02. This is separate from R08, which covers urgent requests that remain unassigned.
- **Source:** Case, Problem bullet 1; Problem bullet 4; BG2, BG4.
- **Verification:** Given an active Urgent request, when 24 hours pass from its submission and it is not Resolved, then it becomes Overdue (BR-02) and the head caretaker gets a notification.
- **Prototype:** PT18.

[new] R19 — **Delay justification** · Type: **FR** · Priority: **Medium**

- **Statement:** The system must let the assigned caretaker write why a request was not fixed on time. If the request is assigned to a contractor, the head caretaker writes the reason.
- **Source:** Case, Problem bullet 4; In Scope "Reports for management"; BG4.
- **Verification:** *Given* a request that is late, *when* the assigned caretaker writes "replacement part unavailable", *then* the system saves the reason so the head caretaker can read it. *Given a late request assigned to a contractor, when the head caretaker writes a reason, then the system saves it. Given a caretaker who is not assigned to the request, then they cannot write a reason.*
- **Prototype:** PT19.

[new] R20 — **Live deadline monitoring dashboard** · Type: **FR** · Priority: **Medium**

- **Statement:** The system must give the head caretaker and head of housing operations a dashboard to see all active requests (Appendix A), if they are on time or late, how long they take, and the compliance rate (Appendix A).
- **Source:** Case, Problem bullet 4; In Scope "Reports for management"; BG4.
- **Verification:** *Given* requests with different deadlines, *when* the head caretaker opens the page, *then* they can see if each request is Within target, Approaching or Overdue, and how long it has been taking. They can also see the compliance rate. Given 4 requests resolved in the last 30 days, 3 of them within target, then the compliance rate is 75%. Given no resolved request in that period, then the dashboard shows "no data". *Given* a request changes, *then* the page updates by itself without reloading.
- **Prototype:** PT20.

## 5. Other Nonfunctional Requirements

The non-functional requirements (NFR) and constraints (C) have already been defined and numbered in Section 4. This section groups them according to their quality areas without repeating their statements, following the DRY principle.

### 5.1 Performance Requirements

The expected response times are defined in their related requirements: request confirmation within 5 seconds (R02), status updates within 5 seconds and email notifications within 5 minutes, counted from the moment the change reaches the server (R12), and offline synchronization within 60 seconds, including the display of the status (R11). The system is expected to support approximately 600 users and receive around 20 new requests per day (A01, A02).

### 5.2 Safety Requirements

The safety of residents and caretakers is addressed through existing requirements. An emergency notice is displayed on the reporting form when an urgent hazard is reported (R02, BR-01), and a caretaker is notified immediately (R08). Room-entry rules are also in place to protect residents and respect their privacy (R09, BR-03). No additional safety requirements are included in version 2.0.

### 5.3 Security Requirements

User authentication is covered in **R01**, while the protection of residents' personal data is covered in **R05**. The permissions given to each user role are defined in **BR-06**, and the period for which personal data is stored is defined in **BR-07**. The encryption of data during transmission is described in Section 3.4.

### 5.4 Software Quality Attributes

| **Attribute** | **Where it is specified** |
|---|---|
| Usability and multilingual support | R04 |
| Reliability in areas with no network connection | R11 |
| Privacy and legal compliance | R05 |
| Availability target (uptime) | **Not set in version 2.0.** To be agreed with the client, T5 |
| Maintainability | Business values are defined in BR-01 to BR-07, allowing changes to be made in one place rather than across multiple requirements. |

### 5.5 Business Rules

The following rules describe how CampusLiving operates. They are **not separate requirements**, but are applied through requirements R02, R03, R05, R06, R07, R08, R09, R12, R13, R16, R17, R18, R19 and R20.

#### BR-01 Problem types and default urgency

Each problem type is given one default urgency level to avoid confusion or conflicting decisions. For problems marked with ⚠, the reporting form displays the following emergency notice: *"If anyone is in danger, call 112 first."*

| **Category** | **Problem type** | **Default urgency** |
|---|---|---|
| Gas | Gas smell ⚠ | **Urgent** |
| Electrical | Sparks, burning smell or exposed wires ⚠ | **Urgent** |
| Electrical | No electricity in the whole room or corridor | **Urgent** |
| Electrical | A single socket or light is not working | Normal |
| Plumbing | Active water leak or flooding | **Urgent** |
| Plumbing | Blocked toilet, shower or sink | Normal |
| Plumbing | No hot water | Normal |
| Plumbing | Leaking or Dripping tap | Low |
| Heating | Heating isn’t working (1 October to 30 April) | **Urgent** |
| Heating | Radiator making noise or not regulating temperature | Low |
| Doors, windows, locks | Door or window cannot be properly locked or secured | **Urgent** |
| Doors, windows, locks | Door or window is difficult to operate or damaged but remains secure | Normal |
| Fire safety | Faulty or missing smoke detector, alarm or fire extinguisher; blocked escape route ⚠ | **Urgent** |
| Shared appliances | Washing machine, dryer, oven or hob is not working | Normal |
| Furniture and fittings | Bed, desk, chair or wardrobe broken | Low |
| Other | Any other issue (description required) | Normal |

#### BR-02 Working hours and response targets

Caretakers work from Monday to Friday, between 08:00 and 16:00 (A03). Outside regular working hours, the on-call caretaker is responsible for handling Urgent requests.

| **Urgency** | **First response (Submitted to Assigned)** | **Resolution (Submitted to Resolved)** |
|---|---|---|
| **Urgent** | 1 hour, at any time | 24 hours |
| Normal | 1 working day | 5 working days |
| Low | 3 working days | 20 working days |

These targets are proposals (⚠ T1).

One working day equals eight working hours (08:00 to 16:00, A03). Time outside working hours and at weekends does not count towards the Normal and Low targets. The Urgent targets use continuous elapsed time. Example: a Normal request submitted on Friday at 15:00 has its first-response deadline on Monday at 15:00. This definition is a proposal (⚠ T1).

These classes always use the resolution time in the table above and do not overlap. A request is Within target when less than 80% of its resolution time has passed. It is Approaching when 80% or more, but less than 100%, has passed. It is Overdue when 100% or more has passed and the request is not Resolved.

Deadlines always start when the request is first sent. If the urgency changes, the new deadline is still counted from the first time the request was sent, not from when the urgency changed.

**Example:** A Normal request is sent on Monday at 09:00. At 14:00 on the same Monday, it is changed to Urgent. Its new deadline is Tuesday at 09:00. If the new deadline has already passed, the request becomes Overdue right away.

If a request is opened again, it keeps its original deadline. The time does not start again.

The system only watches active requests (Appendix A). When a request is marked as Resolved, the warnings stop, and it disappears from the dashboard, even if the resident has not confirmed it yet (BR-05). But it still counts in the compliance rate.

If the resident opens the request again, the system watches it again using the old deadline. This means it can become Overdue immediately, and R18 will apply.

A caretaker can mark a request as Resolved while offline (R11). The system uses the time recorded for this update, not the time of the synchronization, for the deadline status and the compliance rate (R20). Before the synchronization, the system cannot know that the work is done, so it may already have sent a warning or an escalation (R17, R18).

#### BR-03 Room-entry rule

When submitting a request, the resident is asked: "May a caretaker enter my room if I am not there?" (Yes / No). The default answer is **No**. The rows below are read in order, and the first row that matches applies.

| **\#** | **Situation (first match wins)** | **Rule** |
|---|---|---|
| 1 | **Shared area** | Permission from residents is not required. |
| 2 | **Resident answered "Yes"** | The caretaker may enter the room during the announced time window, even if the resident is absent. The resident is notified at least 24 hours before the visit, except for Urgent requests. |
| 3 | **Resident answered "No", the request is Urgent (gas smell, sparks or active water leak) and the resident cannot be contacted within 30 minutes (⚠ T2)** | The head caretaker may authorise room entry. The resident is notified afterwards. |
| 4 | **Resident answered "No" (all other cases)** | The resident must first confirm the proposed visit time through the system (R09). |

Visits by an external contractor follow the same rows. The room-entry answer is sent to the contractor in the work order (3.4).

#### BR-04 What counts as a duplicate

A request is considered a duplicate if there is already an **open request** (not *Closed*) for the **same location** (the same room or shared area) and the **same problem type**. Residents who select "I am also affected" are linked to the existing request and receive its updates.

#### BR-05 Closing rule

1. Only a caretaker or the head caretaker can change a request's status to *Resolved*. When an external contractor reports that a job is complete, the head caretaker is notified, checks the completed work and marks the request as *Resolved*.
2. The resident has **7 calendar days** after the request is marked *Resolved* to confirm the resolution or reopen the request. If no response is received during this period, the request is automatically marked as *Closed*.
3. If a request is reopened, its status returns to *Assigned*, and its previous history is preserved.
4. If several residents are linked to one request (BR-04), only the resident who first reported it can confirm or reopen it. The other affected residents only receive its updates.

#### BR-06 Roles and permissions

| **Action** | **Resident** | **Caretaker** | **Head caretaker** | **Housing office** | **Head of housing ops** | **Contractor (link)** |
|---|---|---|---|---|---|---|
| Create and see own requests | ✓ |  |  |  |  |  |
| See requests assigned to them |  | ✓ | ✓ (all) | read-only (all) | read-only (all) | ✓ (own job only) |
| Change urgency |  |  | ✓ |  |  |  |
| Assign to caretaker or contractor |  |  | ✓ |  |  |  |
| Schedule a visit; update status |  | ✓ | ✓ |  |  | confirm and complete own job only |
| See resident name and email |  | only assigned requests | ✓ | ✓ |  | room only, no name |
| Create resident accounts |  |  |  | ✓ |  |  |
| View the deadline dashboard |  |  | ✓ |  | ✓ |  |
| Record a delay reason |  | ✓ (assigned only) | ✓ (contractor jobs) |  |  |  |

#### BR-07 Data retention (⚠ T4)

Residents' personal information (name and email) is deleted or anonymized **12 months after their tenancy ends.** Anonymized request information, including the building, problem type and timestamps, is retained so that the deadline monitoring and the compliance rate (R20) stay accurate.

## 6. Other Requirements

There are no other requirements in version 2.0.

**Not in version 2.0 (kept out to avoid "dead business", YAGNI).** These were not asked for in the case or are marked "probably out of scope", and they go to the product backlog until a stakeholder asks for them:

| **Item** | **Reason** |
|---|---|
| Rent payments, room allocation | Case: probably out of scope |
| Purchasing of spare parts, contractor invoicing | Case: probably out of scope; costs stay outside the system (A09) |
| Native mobile apps, SMS or push notifications | Budget (A08); email is enough for the goals |
| The system does not use AI to look at pictures or text and decide what type of problem it is. | Nobody asked for it |
| Contractor accounts with password login | Secure link is enough for now (A07) |
| Detailed management reports and CSV export | Removed with F5 in Milestone 2. The dashboard (R20) covers the deadline figures |


## Appendix A: Glossary

The terms below are used throughout the SRS. They explain the meaning of the main statuses, roles, and abbreviations used by the project.

| **Term** | **Meaning** |
|---|---|
| **Request** | One reported maintenance problem with a unique reference number |
| **Resident** | A student living in a CampusLiving room |
| **Shared area** | A kitchen, laundry room, corridor or other area used by several residents |
| **Problem type** | A choice from the list in BR-01 |
| Description and pictures | A description can have up to 1000 characters. A request can have up to 3 pictures, which are optional. |
| **Urgency** | Urgent, Normal or Low (BR-01) |
| **Affected count** | Number of residents who reported or joined the same request |
| **Status** | <span class="mark">The stage a request has reached: Submitted, Assigned, Scheduled, In Progress, Resolved, or Closed.</span> |
| **First response time** | <span class="mark">The time between submitting a request and assigning it to someone.</span> |
| **Resolution time** | <span class="mark">The time from submitting a request until it is marked as Resolved.</span> |
| **Open request** | <span class="mark">A request that has not yet been marked Closed.</span> |
| Active request | A request whose current status is Submitted, Assigned, Scheduled or In Progress. Active requests are subject to deadline warnings, escalation and active dashboard monitoring. |
| **On-duty caretaker** | <span class="mark">A caretaker who is working during the hours stated in BR-02.</span> |
| **On-call caretaker** | <span class="mark">The caretaker appointed by the head caretaker to handle Urgent requests outside normal working hours.</span> |
| **Work order** | <span class="mark">An email sent to a contractor with the details needed to complete a particular maintenance job.</span> |
| **Secure contractor link** | A link created for one specific job. The contractor can use it without logging in. It stops working when the job is closed or when the contractor is no longer assigned to the request. |
| **BG** | A business goal taken from the case description (BG1–BG4). |
| **BR** | <span class="mark">A business rule, identified by a number from BR-01 to BR-07.</span> |
| **FR / NFR / C** | <span class="mark">Functional Requirement / Non-Functional Requirement / Constraint.</span> |
| **GDPR** | The European Union’s General Data Protection Regulation. |
| **PDRE** | <span class="mark">Principle-Driven Requirements Engineering, covered in Lecture 8.</span> |
| **SRS** | <span class="mark">Software Requirements Specification.</span> |
| Deadline status | Shows if a request is within target, approaching or overdue based on how much of its allowed time has passed (BR-02). |
| Compliance rate | The share of resolved requests that were fixed within their resolution target (BR-02), shown as a percentage: requests resolved within target ÷ all resolved requests × 100. Each request is counted once, with the time recorded for its latest Resolved update (also for offline updates, see BR-02), if that time is within the last 30 days. It counts requests that are now Resolved or Closed. A reopened request that is not Resolved again is not counted. The time is always measured from the original submission time (BR-02). If no request was resolved in the period, the dashboard shows "no data" instead of 0%. |

## Appendix B: Analysis Models

### B.1 Traceability: requirements to the case description

The table below connects each of the requirement to the part of the FixMyRoom case which caused it. It also shows the business goal supported by that requirement. In this way, the team can check that every requirement has a clear reason for being included.

| **Req** | **Type** | **Feature** | **Case source** | **Business goal** |
|---|---|---|---|---|
| R01 | FR | F1 | <span class="mark">The case leaves the resident login process open and identifies personal data as a constraint.</span> | BG3 |
| R02 | FR | F1 | <span class="mark">Problem statements 1 and 2; reporting is in scope; the request categories are left to be decided.</span> | BG1 |
| R03 | FR | F1 | <span class="mark">Problem statement 1 and First Question 4, which concerns several residents reporting the same fault.</span> | BG1 |
| R04 | NFR | F1 | <span class="mark">The residents include international students, and the supported languages are left open in the case.</span> | BG3 |
| R05 | C | F1 | <span class="mark">The personal-data constraint and the privacy concerns raised by Ms. Vogel and Mr. Mensah.</span> | BG1–BG3 (trust) |
| R06 | FR | F2 | <span class="mark">First Question 1 and the open question about who decides how urgent a request is.</span> | BG2 |
| [modified] R07 | FR | F2 | <span class="mark">Assigning work is in scope, but the case does not yet explain how contractors should receive their jobs.</span> | BG1 |
| R08 | FR | F2 | <span class="mark">First Question 2, which asks what should happen to urgent requests outside working hours.</span> | BG2 |
| [modified] R09 | FR | F3 | <span class="mark">Scheduling is in scope; First Question 3 and the open issue of entering a resident’s room.</span> | BG1, BG2 |
| R10 | FR | F3 | <span class="mark">Problem statement 3: caretakers use a printed list and do not have a clear view of priorities.</span> | BG2 |
| R11 | NFR | F3 | <span class="mark">The case notes that caretakers also work in basements and plant rooms.</span> | BG1 |
| [modified] R12 | FR | F4 | <span class="mark">Problem statement 2 explains that residents do not know what is happening with their requests.</span> | BG3 |
| [modified] R13 | FR | F4 | <span class="mark">Closing maintenance requests is included in the project scope.</span> | BG1, BG3 |
| [deleted] R14 | FR | F5 | <span class="mark">Management reports are in scope; this is also linked to problem statement 4 and First Question 6.</span> | BG4 |
| [deleted] R15 | FR | F5 | <span class="mark">Management reports are in scope; this is also linked to problem statement 4 and First Question 6.</span> | BG4 |
| [new] R16 | FR | F6 | Problem statement 4 (management cannot see how quickly problems are fixed); the deadlines are based on BR-02. | BG2, BG4 |
| [new] R17 | FR | F6 | Problem statements 1 and 3: requests are not answered for a long time, and caretakers cannot see which requests are more important. | BG1, BG2 |
| [new] R18 | FR | F6 | Problem statements 1 and 4: requests are not fixed on time, and urgent problems need to be fixed faster. | BG2, BG4 |
| [new] R19 | FR | F6 | Problem statement 4; management reports are included in the project scope. | BG4 |
| [new] R20 | FR | F6 | Problem statement 4; the project includes reports for management in the project scope. | BG4 |

**The six questions raised in the case are covered as follows: the urgency decision in Q1 is addressed by R06; requests received outside working hours in Q2 are covered by R08; room entry in Q3 is handled by R09 and BR-03; duplicate reports in Q4 are handled by R03; stakeholder disagreements in Q5 are discussed in Appendix B.3; and the management figures requested in Q6 are only partly covered by R20, through deadline monitoring and the resolution-target compliance rate. Detailed historical management reports were removed with F5 in Milestone 2 (R14 and R15 deleted).**

### B.2 Traceability: requirements to the prototype (planned)

The prototype will be created after the SRS. The table below records which planned prototype element will be used to demonstrate each requirement and what the demonstration is expected to show. If a screen or element is renamed during development, its name should also be updated here. Each requirement is linked to one prototype element.

| **Req** | **Prototype element** | **What it will demonstrate** |
|---|---|---|
| R01 | PT01 Login and account activation | <span class="mark">The housing office creates the resident’s account. The resident then activates it and signs in.</span> |
| R02 | PT02 New request form | <span class="mark">The form includes the location, problem type, description, optional photos, room-entry question, reference number, and emergency notice.</span> |
| R03 | PT03 Duplicate check step | <span class="mark">The system displays a matching open request and lets the resident choose “I am also affected” instead of submitting another report.</span> |
| R04 | PT04 Language switch (EN / DE) | Changing the language updates the text shown on the screens and in emails. |
| R05 | PT05 Role-based data views and privacy notice | <span class="mark">The caretaker view does not show tenancy details unnecessarily, and the privacy notice explains the retention rule.</span> |
| R06 | PT06 Triage panel | <span class="mark">The panel displays the suggested urgency. Any change to it must have a reason.</span> |
| [modified] R07 | PT07 Assignment panel | The head caretaker can choose a caretaker or contractor, and can reassign the request. The assignment panel shows the reassignment in the request history. The prototype also previews the contractor email and secure-link page. |
| R08 | PT08 Urgent alert and escalation | <span class="mark">An urgent request triggers an alert to the on-call caretaker. If it is still unassigned after the Urgent first response time in BR-02, it is escalated to the head caretaker; the timing is simulated.</span> |
| [modified] R09 | PT09 Visit scheduling and resident confirmation | The caretaker proposes a visit window. The prototype follows BR-03: the resident must confirm only when no shared-area, entry-allowed or emergency row applies. In the other cases the visit is scheduled at once. |
| R10 | PT10 Caretaker worklist | <span class="mark">Requests appear in priority order. The caretaker can change a request to In Progress or Resolved and add a note.</span> |
| R11 | PT11 Offline mode | <span class="mark">The caretaker can switch to offline mode, make changes that are queued, and synchronise them when the connection returns.</span> |
| [modified] R12 | PT12 My requests and status timeline | The resident can view the request timeline, visit window, and record of email notifications. Changes that a caretaker made offline show on the timeline after the synchronization (R11). |
| [modified] R13 | PT13 Resolve, confirm or reopen | The resident who reported the request can confirm that it is complete or reopen it. Other residents linked to the request only see the updates. The prototype also demonstrates automatic closure after the BR-05 period. |
| [deleted] R14 | PT14 Handling-time report | (Historical, removed in Milestone 2, not planned.) The report shows median and 90th-percentile times, the percentage of requests completed within the target, and a CSV export. |
| [deleted] R15 | PT15 Volume and backlog report | (Historical, removed in Milestone 2, not planned.) The report displays request totals by building and category, identifies the ten oldest open requests, and supports CSV export. |
| [new] R16 | PT16 Deadline display | The request detail and the worklist show the first-response and resolution deadlines. The deadlines are recalculated after an urgency change and stay the same after a reopening. |
| [new] R17 | PT17 Approaching-deadline warning | A warning appears for the assigned caretaker (or the head caretaker if a contractor has the job or nobody is assigned) when a request reaches the Approaching point (simulated). |
| [new] R18 | PT18 Overdue escalation notice | The head caretaker sees an escalation notice for a request that passed its resolution deadline (simulated). |
| [new] R19 | PT19 Delay reason field | The assigned caretaker (or the head caretaker for a contractor job) can type and save a reason on an overdue request. |
| [new] R20 | PT20 Maintenance Deadline Dashboard | Counts for Within target, Approaching and Overdue, the active requests with the share of resolution time used, the elapsed handling time and the compliance rate. |

### B.3 Stakeholder conflicts and how the SRS resolves them

The people involved in FixMyRoom do not all have exactly the same priorities. The SRS makes a decision for each main area of disagreement so that the system can meet the most important needs without ignoring the project’s limits.

| **Main disagreement** | **Stakeholders** | **<span class="mark">Decision in the SRS</span>** |
|---|---|---|
| <span class="mark">A convenient, fast service versus a limited budget</span> | <span class="mark">Residents; Ms. Kraus and the management board</span> | <span class="mark">The first version will be a web application. SMS notifications and native mobile app remain in the backlog (A08 and Section 6) and are not included due to the budget</span> |
| <span class="mark">Residents’ privacy versus getting repairs done quickly</span> | <span class="mark">Residents and the residents’ council; and caretakers</span> | <span class="mark">Residents decide whether a caretaker may enter while they are away. The default answer is “No”. Entry without permission is only considered for the emergency situations described in BR-03 and R09.</span> |
| <span class="mark">Every request being treated as urgent versus the caretakers’ limited time</span> | <span class="mark">Residents; the head caretaker</span> | <span class="mark">The system suggests an urgency according to the problem type, but the head caretaker makes the final decision. A reason must be recorded whenever the suggested urgency is changed (R06).</span> |
| <span class="mark">A simple tool for caretakers versus the detailed figures management needs</span> | <span class="mark">Caretakers; management</span> | <span class="mark">Caretakers only have to update the request status and add a note. They can record a reason when a request is overdue (R19). The system records the times automatically, and management sees the deadline status and compliance rate on the dashboard (R10 and R20).</span> |
| <span class="mark">Protecting residents’ data versus giving staff enough information to contact them</span> | Housing office; caretakers | <span class="mark">The system uses role-based access. Each user can see only the information needed for their role, keeping the amount of personal data displayed to a minimum (R05 and BR-06).</span> |

### B.4 PDRE check (Lecture 8)

The team reviewed the SRS using the Principle-Driven Requirements Engineering (PDRE) ideas covered in Lecture 8. The examples below explain how these principles and the related design guidelines have been applied to FixMyRoom.

| **Principle** | **How it is applied** | **Example** |
|---|---|---|
| **S** Single responsibility | <span class="mark">Each requirement focuses on one need rather than combining several tasks. For example, R02 deals with submitting a request, while R03 deals with checking for duplicates.</span> | R12 (see status) and R13 (close) |
| **O** Open/closed | <span class="mark">The system should be able to accept new needs without changing requirements that already work. For example, a new problem type can be added as another row in BR-01. If a completely new function is needed, it can be added as a separate requirement, such as R21.</span> | BR-01, BR-02 |
| **L** Liskov | A contractor’s job follows the same status and closing process used for a caretaker’s job. The contractor workflow therefore fits into the existing request process rather than introducing a different one (R07 and BR-05). Its parent is F2 (Prioritize and Assign), which supports BG1. | R07, BR-05 |
| **I** Interface segregation | <span class="mark">Users should only see the screens and information that are relevant to their roles. The permissions in BR-06 and the interface areas in Section 3.1 show how this is applied.</span> | BR-06, 3.1 |
| **D** Dependency inversion | <span class="mark">The requirements describe services in general terms, such as an email notification or a tenancy record. They do not depend on a named vendor or a particular database table.</span> | 3.3, 3.4 |
| **KISS** | <span class="mark">Requirements are written in clear and measurable language, with a way to check whether each one has been met.</span> | R06, R12 |
| **DRY** | A rule or number is defined in one central place instead of being repeated in several requirements. | R06, R08, R16 |
| **YAGNI** | The first version contains the functions needed for the case, rather than adding features that have not been requested. | Section 6 |
| Smell: Cyclomatic complexity | <span class="mark">Decision paths are written in business-rule tables, such as BR-01, BR-02, and BR-03, instead of making requirement statements long and difficult to follow.</span> | BR-01 |
| Smell: Feature envy | <span class="mark">A requirement should not depend on the internal details of another requirement.</span> | R10, R11 |
| Smell: Shotgun surgery | <span class="mark">Important values, such as response targets and time periods, are stored in one place. This means a change can be made centrally rather than having to edit several sections (BR-02 and BR-05).</span> | BR-02, BR-05 |
| Smell: Duplicate business | A need or rule is written once and the other places point to it, instead of repeating it in different words. For example, the room-entry record is stated only in R09, and the closing period only in BR-05. | R09, BR-05 |
| Smell: Large business | Long requirements keep their main need and point to the business rules or the glossary for the details. R02 and R12 were shortened, and R10 was reworded. | R02, R10, R12 |
| Smell: Dead business | <span class="mark">The SRS should not contain requirements that are outdated or left unexplained. Any remaining questions are listed openly in Appendix C.</span> | Appendix C |

## Appendix C: To Be Determined List

A few decisions cannot be finalised by the project team alone. They need confirmation from the relevant people at CampusLiving or from legal and data-protection advisers. The list below shows what is still open, which parts of the SRS depend on it, and who should provide the answer.

| **\#** | **Open item** | **Affects** | **Who must confirm** |
|---|---|---|---|
| T1 | Agree on how quickly requests should be answered, when a request is getting late, how a working day is counted, and the caretakers' working hours. | BR-02, R08, R16, R17, R18, R20 | Ms. Kraus, Mr. Nowak |
| T2 | <span class="mark">Check with legal advice whether the tenancy agreement allows the emergency exception for entering a resident’s room.</span> | BR-03, R09 | Ms. Vogel, legal advice |
| T3 | <span class="mark">Confirm that contractors can receive a job through an emailed secure link without having an account. Their current way of receiving and handling jobs also needs to be clarified, and so does whether contractors may enter rooms under the same rules as caretakers (BR-03).</span> | R07, BR-03, A07, A10 | Mr. Nowak, contractors |
| T4 | <span class="mark">Confirm how long residents’ personal data must be kept before it is deleted or anonymised</span> | BR-07, R05 | Ms. Vogel, data protection officer |
| T5 | <span class="mark">Agree on the required level of system availability (uptime).</span> | 5.4 | Ms. Kraus |
| T6 | Check whether an email alone is enough to reach the on-call caretaker at night, or whether another type of alert is needed (SMS is currently out of scope, A08). | R08, A08 | Mr. Nowak, Ms. Kraus |
