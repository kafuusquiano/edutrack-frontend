---
version: 1
slug: "src-app-layout-shell-jsx"
primary_target: "src/app/layout/shell.jsx"
related_targets: ["src/features"]
---

## Scope

- **Surface:** the whole authenticated application of EduTrack.
  - Shell: `src/app/layout/shell.jsx`, Sidebar, Navbar.
  - Every feature screen, for all 6 roles.
- **Mode:** Operate.
- The landing (Persuade) and the emails get their own brief in later phases.

## Audience and job

- **Coordination** is the primary user. They triage and resolve many internships per day: requests, hours, plans, weekly logs and agreements.
- **Students** check where they stand and do their next step: log hours, upload documents, write the weekly log.
- **Company and supervisor** finish one task without training.

## Constraints

- Logic, routes and API do not change.
- Architecture follows ADR-002: `ShellContext`, `index.js` barrels, `LimiteDeError`.
- Responsive at every width, with no overflow at 375 px.
- WCAG 2.2 AA.
- Initial JS stays at or under 400 KB.
- Labels come from `config/etiquetas.js`.

## Direction contract

**THESIS.** Every internship belongs to three parties: institution, company and student. Each party carries its own credential band of color. The screen always shows which party must act next. This refuses the category default: a neutral SaaS dashboard with KPI cards on top, decorated with one brand blue.

**OWN-WORLD.**
- **Card stock:** a clean white surface on a cool-tinted ground (`#F4F6FA`).
- **Party bands:** solid, saturated and flat.
  - Institution: navy `#011961` and brand blue `#0053F4`.
  - Company: violet `#5B3CC4` (approved by the user in Phase 1; amber is reserved for the «Pendiente» state).
  - Student: logo cyan `#2E9BD6` with navy ink (approved in Phase 1; green-teal would collide with «Aprobada»).
- **Type:** condensed uppercase labels set on the bands, like a credential, over a workhorse sans for data. Figures are tabular.
- **Validity mark:** a barcode or QR appears only where something is truly verifiable, such as the certificate.
- **Color rule:** neutrals carry tables; color appears only for parties and states.

**STORY.**
- Coordination opens the app and sees their turn ("Te toca") first.
- They understand at a glance whose move each internship is waiting on.
- They resolve rows in place.
- They trust the evidence trail behind every hour and every certificate.

**FIRST VIEWPORT.**
- **Header:** a navy top bar holds the signed-in user's own role band.
- **Left side:** a grouped rail (Prácticas, Comunicación, Gestión) with live counters.
- **Main area:** the "Te toca" queue, made of dense rows. Each row ends in three micro-bands (I / E / A), and the party that must act next is lit.
- **Row detail:** a focused row expands in place with its detail and its primary action: approve, review, or reply.
- **Right side, on wide screens:** the selected internship rendered as a credential, with initials or photo, dates, approved hours shown as a tabular bar, and the certificate QR once issued.
- **Signature move:** the three-band row marker.

**FORM.** Fotocheck institucional. It was candidate 6 of 7 on my ordered list, assigned by the roll. Seed key: 25493171.

**Raises:**
- *Datamatics:* pure neutral tables and tabular figures.
- *Streaming:* the focused row expands in place.
- *Monochrome marketing:* every KPI links to its rows.
- *Crouwel:* an 8 px grid with aligned numeric columns.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Dark mode: tokens are prepared for it; it ships at the end.
- Photos or illustrations for the landing role cards will be decided in the landing brief.
