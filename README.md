# AegisGrid Resilience

**EU DORA Article 18 & 19 Incident Materiality, Governance Gate & Blast-Radius Resilience Copilot for Jira Service Management**

Built on **Atlassian Forge** (`Runs on Atlassian` eligible, zero external egress) with **Rovo AI**, **Jira Workflow Validators**, and **Forge KVS** state persistence for **Codegeist 2026** (*Apps for Specialized Industries* & *Best Agents: Rovo / Assignable*).

---

## Why This Matters Under EU DORA

Under the **EU Digital Operational Resilience Act (DORA)**—specifically **Article 18 (Classification of ICT-related incidents)** and **Article 19 (Reporting of major ICT-related incidents to competent authorities)**—financial entities must classify major operational or security incidents against strict quantitative and qualitative materiality thresholds, enforce auditable risk sign-off, and submit an initial regulatory notification within **4 hours** of classification (followed by an intermediate report within **72 hours**).

During high-severity infrastructure disruptions (such as a regional cloud outage affecting payment clearing and core ledgers), incident responders face three operational bottlenecks inside Jira Service Management (JSM):
1. **Fragmented Blast-Radius Visibility:** Engineers see a ticket or SLA countdown, but struggle to immediately trace how an infrastructure fault cascades into payment rails (e.g., SEPA Instant Clearing, SWIFT), cryptographic key services (HSM), real-time fraud controls, and regulatory filing workflows—alongside each component's Recovery Time Objective (RTO) and owning team.

2. **Ad-Hoc Materiality & Regulatory Filing:** Evaluating DORA Article 18 thresholds and assembling Article 19(4)(a) initial notifications within a strict 4-hour clock often happens in scattered chats or spreadsheets rather than a stateful, export-ready workflow tied directly to the incident.
3. **Unenforced Risk Sign-Off & Premature Ticket Closure:** Escalating or closing a major incident requires an explicit **Operational Risk Officer** decision backed by documented rationale—enforced at the Jira workflow level rather than relying on manual honor-system checks.

**AegisGrid Resilience** brings structured blast-radius analysis, DORA Article 18 materiality tracking, a hard Jira Workflow Validator gate, a live Article 19 4-hour SLA countdown & filing generator, and an actionable Rovo Agent directly into the JSM incident workspace.

---

## Key Capabilities & Architecture

### 1. Interactive Blast-Radius Dependency Topology (`static/blast-radius-ui`)
- **Layered Cascade Graph (`Topology Map`):** Renders directed dependency paths (`HOSTS`, `PROVIDED_BY`, `SETTLES_VIA`, `DEPENDS_ON`) across infrastructure, microservices, payment rails, vendors, and regulatory processes, highlighting impacted cascade paths (`isImpactedPath`) and severity/RTO (`CRITICAL`, `HIGH`, `MEDIUM`).
- **Dependency Matrix (`Dependency List`):** Provides a scannable grid of every service link and cascade classification (`Impacted Cascade` vs. `Standard Link`).
- **Node Inspector:** Clicking any node surfaces its identifier, category, owning team, Recovery Time Objective (in minutes), cascade exposure status, and linked upstream/downstream dependencies.

### 2. EU DORA Article 18 Materiality Checklist
- Tracks materiality criteria (`DORA-ART18-1A` through `DORA-ART18-2`) with threshold values, observed metrics/context, auto-evaluation indicators, and live toggle persistence.
- Updates the live materiality counter (`X / 4 Met`) and incident assessment state immediately.

### 3. Operational Risk Officer Approval Gate & Hard Jira Workflow Validator
- **Rationale-Gated Approval (`ApprovalGatePanel.tsx`):** Requires a non-empty **Risk Officer Rationale** before submitting an escalation (`APPROVED_FOR_ESCALATION`) or non-material (`CLEARED_NON_MATERIAL`) decision, persisting actor, UTC timestamp, and rationale in **Forge KVS** and posting an immutable Jira audit comment.
- **Native Jira Workflow Validator (`jira:workflowValidator`):** Physically blocks transitioning a material incident to `Completed` / `Done` while `approvalGate.status === 'PENDING_REVIEW'`, ensuring no major incident can be closed without documented Risk Officer sign-off.
- **Deterministic Demo Reset:** One-click **Reset Demo** restores the seeded `AEGIS-1` scenario at any time.

### 4. EU DORA Article 19 Live 4-Hour SLA Timer & Report Generator (`DoraArt19Panel.tsx`)
- **Live Regulatory SLA Countdown:** Automatically starts a live second-by-second **4-hour Initial Notification SLA** countdown (`Article 19(4)(a)`) and displays both the **4-hour** and **72-hour Intermediate Report** (`Article 19(4)(b)`) UTC deadlines upon escalation approval.
- **1-Click Regulatory Filing Export:** Generates a complete, regulator-ready Article 19 initial notification from live blast-radius nodes, RTOs, met Article 18 criteria, risk score, and Risk Officer rationale—with 1-click **Copy Art. 19 Filing**, **Export .MD**, **Export .JSON**, and **Preview Draft**.

### 5. Rovo Resilience Agent & Forge Backend (`src/`, `manifest.yml`)
- **Forge-Native Execution:** Runs on Atlassian Forge (`nodejs24.x`) with `@forge/kvs`, `@forge/events` async enrichment queues, `avi:jira:updated:issue` triggers, and `jira:workflowValidator`—keeping all incident state inside Atlassian's platform with zero external data egress.
- **Rovo Agent (`AegisGrid Resilience Agent`):** Equipped with four live actions (`get-blast-radius-analysis`, `evaluate-dora-materiality`, `record-dora-gate-decision`, and `generate-dora-art19-report`) so responders and Risk Officers can analyze cascades, record decisions, and draft EU DORA Article 19 filings directly inside **Ask Rovo**.

---

## Deterministic Demo Scenario (`AEGIS-1`)

To make judge evaluation fast and reproducible, `docs/json-contract.json` provides a seeded banking incident contract (`AEGIS-1`: *"AWS eu-central-1 Outage Test"*, risk score `86/100`):

- **Blast-Radius Nodes (7):** `AWS eu-central-1 Region` (`aws-euc1`, Tier-0, 30m RTO) -> `Core Banking Ledger` (`core-ledger`, Tier-0, 45m RTO) & `Thales Cloud HSM Keys` (`thales-hsm`, Tier-0, 45m RTO) -> `SEPA Instant Clearing Gateway` (`sepa-gateway`, Tier-0, 60m RTO), `Cross-Border SWIFT Adapter` (`swift-adapter`, Tier-1, 90m RTO), & `Real-Time Fraud Scoring` (`fraud-scoring`, Tier-1, 120m RTO) -> `DORA Major Incident Filing` (`dora-filing`, Regulatory, 240m RTO).
- **Seeded DORA Criteria (4):**
  - `DORA-ART18-1A` — *Critical Payment Rail Degraded > 2 Hours* (`142 mins observed (Threshold: 120 mins)`)
  - `DORA-ART18-1B` — *Affected Clients Exceed Materiality Threshold* (`48,500 clients (Threshold: 10,000)`)
  - `DORA-ART18-1C` — *Critical Function / Core Ledger Impact Confirmed* (`Tier-0 Core Function`)
  - `DORA-ART18-2` — *Repeated Incident Within 6-Month Window* (`0 prior incidents in 180d`)

> **Production & Real-World Note:** While `AEGIS-1` provides a deterministic simulated dataset for reproducible demos and testing, AegisGrid is architected so each incident key (`AEGIS-1`, `AEGIS-2`, etc.) maintains independent state in Forge KVS and enforces Risk Officer rationale and workflow validation per ticket.

---

## Repository Structure

```
aegis-grid/
├── manifest.yml                        # Forge app manifest (Jira panel, Rovo agent/actions, validator, triggers)
├── docs/
│   └── json-contract.json              # Seed schema & simulated banking incident payload (AEGIS-1)
├── src/
│   ├── index.ts                        # Forge resolvers, Rovo action handlers, workflow validator & triggers
│   ├── gates/
│   │   └── jira-gate.ts                # Governance audit comment writer & transition guardrails
│   ├── graph/
│   │   └── rest-fallback.ts            # Jira REST enrichment & composite risk scoring
│   ├── rovo/
│   │   └── actions.ts                  # Rovo read/write/Art. 19 report generation handlers
│   └── storage/
│       └── kvs-store.ts                # Forge KVS read/write, checklist toggle, approval gate & reset
└── static/
    └── blast-radius-ui/
        └── src/
            ├── App.tsx                 # Main panel orchestration & incident state sync
            ├── api/forgeClient.ts      # Forge bridge client wrapper
            ├── types/contract.ts       # Shared TypeScript types for nodes, edges, criteria & gate
            ├── index.css               # Atlassian-aligned layout, badges, alerts & SVG styling
            └── components/
                ├── BlastRadiusGraph.tsx  # Interactive SVG cascade topology & dependency list
                ├── DoraChecklist.tsx     # EU DORA Article 18 materiality checklist
                ├── ApprovalGatePanel.tsx # Risk Officer rationale validation & escalation gate
                └── DoraArt19Panel.tsx     # Live 4-hour SLA countdown & Article 19 .MD/.JSON exporter
```
## Judge Evaluation Guide (3 Minutes)

1. **Install & Open an Incident:** Install AegisGrid on your Jira Service Management site via the Codegeist Forge installation link, open `AEGIS-1`, and click the **AegisGrid Resilience** panel.
2. **Reset to Clean Baseline:** Ensure `AEGIS-1` is in **Work in progress** and click **Reset Demo** in the top-right panel header so `AEGIS-1` starts in `PENDING_REVIEW` (`86/100` risk score, `2 / 4 Met`, Article 19 timer armed).
3. **Inspect Blast-Radius Cascade:** Click `aws-euc1`, `core-ledger`, and `sepa-gateway` in **Topology Map** to inspect RTOs, owner teams, and impacted paths, then toggle to **Dependency List** and back.
4. **Verify Workflow Gate & Escalation:** Try transitioning `AEGIS-1` to **Completed** while `PENDING_REVIEW` to verify the **Jira Workflow Validator** blocks unapproved closure. Then enter a **Risk Officer Rationale**, click **Approve for Escalation**, and observe the immutable audit comment, live **4-hour DORA Article 19 SLA countdown**, and **Export .MD / .JSON** actions.
5. **Test Rovo Resilience Agent:** Open **Ask Rovo**, select **AegisGrid Resilience Agent**, and run *"Draft the EU DORA Article 19 initial notification for AEGIS-1"* to generate the complete regulatory filing in Rovo Chat.

Local Build & Deployment

Linux / macOS (bash / zsh)

```
# 1. Install root dependencies
npm install

# 2. Install dependencies and build the Custom UI bundle
cd static/blast-radius-ui && npm install && npm run build && cd ../..

# 3. Lint and deploy with Atlassian Forge CLI
forge lint && forge deploy -e production
```
Windows (PowerShell)
```
# 1. Install root dependencies
npm install

# 2. Install dependencies and build the Custom UI bundle
cd static\blast-radius-ui
npm install
npm run build
cd ..\..

# 3. Lint and deploy with Atlassian Forge CLI
forge lint
forge deploy -e production
```
## Hackathon Submission Details

- **Event:** Atlassian Codegeist 2026
- **Primary Category:** Apps for Specialized Industries (Financial Services & Operational Resilience / EU DORA)
- **Bonus Track:** Best Agents (Rovo / Assignable)