# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

EduTrack is used by six roles, all within one institution (except Plataforma):

- **Coordinación** (`COORDINADOR`), the primary user, guides design decisions when roles conflict. Coordination staff at an institute or university buy EduTrack and use it every day. They review applications, hours, internship plans, weekly logs and agreements for many students at once, and follow up on students at risk.
- **Administrador de institución** (`ADMIN_INSTITUCION`) does the same work as coordination and also manages users and the institution's settings, such as required hours and the institution code.
- **Estudiante** (`ESTUDIANTE`) is the most numerous role. Students apply for internships or offers, log their hours, upload documents, write the weekly log, chat with coordination and the company, and download their certificate.
- **Empresa** (`EMPRESA`) and **Supervisor de empresa** (`SUPERVISOR_EMPRESA`) are external, occasional users. They publish offers, accept interns, approve hours, review weekly logs and evaluate the student.
- **Plataforma** (`PLATAFORMA`) is the service owner. It registers, suspends and monitors institutions.

## Product Purpose

EduTrack manages pre-professional internships from start to finish. It covers the offer or application, the agreement, approved hours, the internship plan, the weekly log, communication, evaluations, and a certificate that anyone can verify.

Success means three things:
- the institution can show, with evidence, that each student met the requirement;
- students know where they stand at every moment;
- the company spends very little time in the system.

## Positioning

- **Full cycle in one place.** Everything from the offer to a certificate verifiable by QR code (`/verificar/:codigo`).
- **Three connected parties.** Institution, company and student work on the same internship, with separate chat channels, approvals and two-way evaluations.
- **Control and evidence.** Only approved hours count. Students at risk come with reasons, and there is an audit log.
- **Built for Peru.** ARCO rights and ANPD compliance, company RUC, multiple institutions on one installation, and dates in Lima time.

## Operating Context

- **Spanish (Peru)** throughout. Status and role labels are centralized in `src/config/etiquetas.js`.
- **Real time.** Chat, "typing…" indicator, notification bell and live counters in the menu.
- **Optional modules per installation** (assistant, offers, calendar, messages, notices, talent). Turned-off modules disappear from the interface.
- **Transactional emails** sent from the backend (`edutrack-backend`).

## Capabilities and Constraints

- **Stack:** React 18 + Vite 5 + react-router 6. The REST API and STOMP run on Spring Boot.
- **Fixed architecture (ADR-002):**
  - layers `app/ features/ shared/ config/`;
  - each feature exposes itself only through its `index.js`, checked by `npm run build`;
  - `ShellContext` injects Sidebar, Navbar and EduBot;
  - each feature has its own `LimiteDeError`;
  - the route table lives in `app/router/rutas.jsx`.
- **The redesign is visual only.** Business logic, API contracts, permissions, routes and flows do not change.
- **Responsive.** It must work and adapt well at any screen size, from phone to desktop. No single device is the priority.
- **Initial load must not get worse:** initial JS stays at or under 400 KB, and images stay in WebP.
- **Verification already exists:**
  - a Chrome walkthrough of 76 screens with 6 roles (`edutrack-backend/verificacion/navegador`);
  - 14 API suites (531 checks);
  - `VistaPreviaCorreosTest` for emails.

## Brand Commitments

- **Name:** EduTrack.
- **Logo:** an existing logo, a blue "E" with an arrow. The only source is `src/assets/images/marca/logo-edutrack-original.png`; there is no vector version yet.
- **Logo colors (measured):** `#0053F4`, `#027FFC`, `#011961`, `#012C9F`, `#60BFF2`.
- **Brand analysis:** `edutrack-backend/docs/marca/ANALISIS-LOGO-Y-CORREOS.md`.

## Evidence on Hand

- Product screens and flows, all working.
- WebP banners in `src/assets`.
- Test data from `DataSeeder` (`dev` profile only).

There are no real customers, testimonials, metrics or prices yet, and none may be invented.

The privacy policy still contains placeholders: [RAZÓN SOCIAL], [RUC], [DOMICILIO], [CORREO LEGAL].

## Product Principles

1. **Coordination first.** Under a conflict, favor scanning, density and speed for whoever reviews many cases.
2. **Every status explains itself.** Show what is missing, who must act, and why (rejection reason, risk reason).
3. **External users need no training.** Company and supervisor finish their task without learning the system.
4. **Evidence that can be verified.** Hours, plan, log and certificate always appear traceable.
5. **Lightweight.** No visual change may slow down the initial load or break any of the 76 verified screens.

## Accessibility & Inclusion

- WCAG 2.2 AA throughout: contrast of at least 4.5:1 for text, visible focus, full keyboard use.
- Responsive at every width, with no horizontal overflow at 375 px.
- Respect `prefers-reduced-motion`.
