# AegisGrid Resilience

**EU DORA Article 18 Incident Materiality & Blast-Radius Resilience Copilot for Jira Service Management**

Built on **Atlassian Forge** (`Runs on Atlassian` eligible, zero external egress) with **Rovo AI** and **Forge KVS** state persistence.

---

## Overview

Financial institutions operating under the **EU Digital Operational Resilience Act (DORA)** must rapidly assess cascading infrastructure outages, quantify operational impact against Article 18 materiality thresholds, and record auditable risk officer sign-offs before closing major incidents.

**AegisGrid Resilience** embeds directly into Jira Service Management (JSM) issues to provide:
1. **Interactive Blast-Radius Dependency Topology:** Visualizes upstream/downstream service dependencies, Recovery Time Objectives (RTOs), owner teams, and cascading failure paths across infrastructure, core banking microservices, payment rails (SEPA Instant / SWIFT), and regulatory processes—with both a **Topology Map** and a **Dependency List** matrix view.
2. **EU DORA Article 18 Materiality Checklist:** Evaluates key regulatory thresholds (`DORA-ART18-1A` through `DORA-ART18-2`) with live persistence in **Forge KVS** (`@forge/kvs`).
3. **Operational Risk Officer Approval Gate:** Enforces documented risk rationale before recording an auditable `APPROVED_FOR_ESCALATION` or `CLEARED_NON_MATERIAL` decision.
4. **Rovo Agent Integration (`AegisGrid Resilience Agent`):** Lets responders query blast-radius exposure, evaluate DORA materiality criteria, and trigger governance checks directly from Jira's **Ask Rovo** panel.

---

## Repository Structure

```
aegis-grid/
├── manifest.yml                  # Forge modules (Jira Issue Panel, Rovo Agent, Actions, Permissions)
├── docs/
│   └── json-contract.json        # Deterministic simulated outage seed payload (AEGIS-1)
├── src/
│   ├── index.ts                  # Forge resolver & Rovo action entrypoints
│   └── storage/
│       └── kvs-store.ts          # Forge KVS persistence, checklist toggles, approval gate, and demo reset
└── static/
    └── blast-radius-ui/          # React + TypeScript Custom UI (SVG topology, checklist, approval gate)
```
Quick Judge Testing Guide (Installed App)
1.Open any Jira Service Management incident (e.g., AEGIS-1) on your test site.
2.Click the AegisGrid Resilience issue action icon below the issue summary to open the panel.
3.Click Reset Demo in the top-right corner of the panel to load the baseline AWS eu-central-1       outage simulation (86/100 risk score).
4.Explore Topology: Click service nodes in the Topology Map (or switch to Dependency List) to inspect RTOs, owner teams, and impacted links.
5.Evaluate Materiality & Approval Gate: Toggle checklist items under EU DORA Article 18 Materiality Checklist, enter a rationale in Operational Risk Officer Approval Gate, and click Approve for Escalation.
6.Evaluate Materiality & Approval Gate: Toggle checklist items under EU DORA Article 18 Materiality Checklist, enter a rationale in Operational Risk Officer Approval Gate, and click Approve for Escalation.

Local Build & Deployment
```
# 1. Install root dependencies
npm install

# 2. Build the Custom UI frontend
cd static/blast-radius-ui
npm install
npm run build
cd ../..

# 3. Validate and deploy to Atlassian Forge
forge lint
forge deploy
```
Built For
Atlassian Codegeist 2026 — Apps for Specialized Industries & Best Agents (Rovo / Assignable).