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

<!-- DEEMA-BLOCK: replace this whole line with the file part-deema.md (sections 4.1 to 4.3) -->

<!-- KEEP-LINE: Renad deletes this line at the very end -->

<!-- NADA-BLOCK: replace this whole line with the file part-nada.md (sections 4.4 to 6) -->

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
