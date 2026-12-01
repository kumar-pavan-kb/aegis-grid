# AegisGrid Resilience

**EU DORA Article 18 Incident Materiality & Blast-Radius Resilience Copilot for Jira Service Management**

Built on **Atlassian Forge** (`Runs on Atlassian` eligible, zero external egress) with **Rovo AI** and **Forge KVS** state persistence for **Codegeist 2026** (*Apps for Specialized Industries* & *Best Agents: Rovo / Assignable*).

---

## Why This Matters Under EU DORA

Under the **EU Digital Operational Resilience Act (DORA)**—specifically **Article 18 (Classification of ICT-related incidents)** and **Article 19 (Reporting of major ICT-related incidents to competent authorities)**—financial entities must classify major operational or security incidents against strict quantitative and qualitative materiality thresholds and maintain defensible, auditable escalation records.

During high-severity infrastructure disruptions (such as a regional cloud outage affecting payment clearing and core ledgers), incident responders face three operational bottlenecks inside Jira Service Management (JSM):
1. **Fragmented Blast-Radius Visibility:** Engineers see a ticket or SLA countdown, but struggle to immediately trace how an infrastructure fault cascades into payment rails (e.g., SEPA Instant Clearing, SWIFT), cryptographic key services (HSM), real-time fraud controls, and regulatory filing workflows—alongside each component's Recovery Time Objective (RTO) and owning team.
2. **Ad-Hoc Materiality Assessment:** Evaluating DORA Article 18 thresholds (such as critical payment rail degradation duration, affected client volume, critical/Tier-0 core ledger impact, and 6-month repeat incident history) often happens in scattered chats or spreadsheets rather than a structured, stateful checklist tied to the incident.
3. **Unenforced Risk Sign-Off & Auditability:** Escalating or clearing a major incident requires an explicit **Operational Risk Officer** decision backed by documented rationale—without silent assumptions or unrecorded state changes.

**AegisGrid Resilience** brings structured blast-radius analysis, DORA Article 18 materiality tracking, a rationale-gated risk approval workflow, and a Rovo Agent directly into the JSM incident workspace.

---

## Key Capabilities & Architecture

### 1. Interactive Blast-Radius Dependency Topology (`static/blast-radius-ui`)
* **Layered Cascade Graph (`Topology Map`):** Renders directed dependency paths (`HOSTS`, `PROVIDED_BY`, `SETTLES_VIA`, `DEPENDS_ON`) across infrastructure, microservices, payment rails, vendors, and regulatory processes, highlighting impacted cascade paths (`isImpactedPath`) and severity/RTO (`CRITICAL`, `HIGH`, `MEDIUM`).
* **Dependency Matrix (`Dependency List`):** Provides a scannable grid of every service link and cascade classification (`Impacted Cascade` vs. `Standard Link`).
* **Node Inspector:** Clicking any node surfaces its identifier, category, owning team, Recovery Time Objective (in minutes), cascade exposure status, and linked upstream/downstream dependencies.

### 2. EU DORA Article 18 Materiality Checklist
* Tracks materiality criteria (`DORA-ART18-1A` through `DORA-ART18-2`) with threshold values, observed metrics/context, auto-evaluation indicators, and live toggle persistence.
* Updates the live materiality counter (`X / 4 Met`) and incident assessment state immediately.

### 3. Operational Risk Officer Approval Gate
* Requires a non-empty **Risk Officer Rationale** before submitting an escalation or non-material decision, displaying a clear validation prompt when left blank.
* Persists decision status (`PENDING_REVIEW`, `APPROVED_FOR_ESCALATION`, etc.), decision actor/source, timestamp, and recorded rationale in **Forge KVS**.
* Includes a one-click **Reset Demo** control so judges and presenters can deterministically restore the seeded `AEGIS-1` scenario at any time.

### 4. Rovo Agent & Forge Backend (`src/`, `manifest.yml`)
* **Forge-Native Execution:** Runs on Atlassian Forge with `@forge/kvs` for per-incident state persistence and `@forge/resolver` / Rovo modules defined in `manifest.yml`, keeping incident state inside Atlassian's platform without external third-party data egress.
* **Rovo Agent (`AegisGrid Resilience Agent`):** Enables incident responders and risk leads to query blast-radius exposure, inspect DORA Article 18 materiality status, and coordinate incident triage using natural language inside Jira's **Ask Rovo** experience.

---

## Deterministic Demo Scenario (`AEGIS-1`)

To make judge evaluation fast and reproducible, `docs/json-contract.json` provides a seeded banking incident contract (`AEGIS-1`: *"AWS eu-central-1 Outage Impacting SEPA Instant Clearing"*, risk score `86/100`):

* **Blast-Radius Nodes (7):** `AWS eu-central-1 Region` (`aws-euc1`, Tier-0, 30m RTO) → `Core Banking Ledger` (`core-ledger`, Tier-0, 45m RTO) & `Thales Cloud HSM Keys` (`thales-hsm`, Tier-0, 45m RTO) → `SEPA Instant Clearing Gateway` (`sepa-gateway`, Tier-0, 60m RTO), `Cross-Border SWIFT Adapter` (`swift-adapter`, Tier-1, 90m RTO), & `Real-Time Fraud Scoring` (`fraud-scoring`, Tier-1, 120m RTO) → `DORA Major Incident Filing` (`dora-filing`, Regulatory, 240m RTO).
* **Seeded DORA Criteria (4):**
  * `DORA-ART18-1A` — *Critical Payment Rail Degraded > 2 Hours* (`142 mins observed (Threshold: 120 mins)`)
  * `DORA-ART18-1B` — *Affected Clients Exceed Materiality Threshold* (`48,500 clients (Threshold: 10,000)`)
  * `DORA-ART18-1C` — *Critical Function / Core Ledger Impact Confirmed* (`Tier-0 Core Function`)
  * `DORA-ART18-2` — *Repeated Incident Within 6-Month Window* (`0 prior incidents in 180d`)

> **Production & Real-World Note:** While `AEGIS-1` provides a deterministic simulated dataset for reproducible demos and testing, AegisGrid is architected so each incident key (`AEGIS-1`, `AEGIS-2`, etc.) maintains independent state in Forge KVS and requires explicit Risk Officer rationale before recording escalation decisions.

---

## Repository Structure

```
aegis-grid/
├── manifest.yml                        # Forge app manifest (Jira panel, Rovo agent/actions, scopes)
├── docs/
│   └── json-contract.json              # Seed schema & simulated banking incident payload (AEGIS-1)
├── src/
│   ├── index.ts                        # Forge resolver & Rovo action handlers
│   └── storage/
│       └── kvs-store.ts                # Forge KVS read/write, checklist toggle, approval gate & reset
└── static/
    └── blast-radius-ui/
        ├── src/
        │   ├── App.tsx                 # Main panel orchestration & incident state sync
        │   ├── api/forgeClient.ts      # Forge bridge client wrapper
        │   ├── types/contract.ts       # Shared TypeScript types for nodes, edges, criteria & gate
        │   └── components/
        │       ├── BlastRadiusGraph.tsx  # Interactive SVG cascade topology & dependency list
        │       ├── DoraChecklist.tsx     # EU DORA Article 18 materiality checklist
        │       └── ApprovalGatePanel.tsx # Risk Officer rationale validation & escalation gate
        └── src/index.css               # Atlassian-aligned layout, badges, alerts & SVG styling
```

## Judge Evaluation Guide (3 Minutes)

1. **Install & Open an Incident:** Install AegisGrid on your Jira Service Management site via the Codegeist Forge installation link, open `AEGIS-1` (or any JSM incident), and click the **AegisGrid Resilience** panel icon.
2. **Reset to Clean Baseline:** Click **Reset Demo** in the top-right panel header to ensure `AEGIS-1` starts in `PENDING_REVIEW` (`86/100` risk score, `2 / 4 Met`).
3. **Inspect Blast-Radius Cascade:** Click `aws-euc1`, `core-ledger`, and `sepa-gateway` in **Topology Map** to inspect RTOs, owner teams, and impacted paths, then toggle to **Dependency List** and back.
4. **Test Rationale Guardrail & Approval:** Click **Approve for Escalation** with an empty rationale box to verify the validation alert, then enter a rationale, toggle an additional DORA criterion, and submit to verify KVS state persistence.
5. **Test Rovo Agent:** Open **Ask Rovo**, select **AegisGrid Resilience Agent**, and ask it to summarize `AEGIS-1`'s blast radius and DORA Article 18 materiality status.

---

## Local Build & Deployment

## Local Build & Deployment

### Linux / macOS (`bash` / `zsh`)

```bash
# 1. Install root dependencies
npm install

# 2. Install dependencies and build the Custom UI bundle
cd static/blast-radius-ui && npm install && npm run build && cd ../..

# 3. Lint and deploy with Atlassian Forge CLI
forge lint && forge deploy && forge deploy -e production
```

### Windows (`PowerShell`)

```powershell
# 1. Install root dependencies
npm install

# 2. Install dependencies and build the Custom UI bundle
cd static\blast-radius-ui
npm install
npm run build
cd ..\..

# 3. Lint and deploy with Atlassian Forge CLI
forge lint
forge deploy
forge deploy -e production
```

---

## Hackathon Submission Details

* **Event:** Atlassian Codegeist 2026
* **Primary Category:** Apps for Specialized Industries (Financial Services & Operational Resilience / EU DORA)
* **Bonus Track:** Best Agents (Rovo / Assignable)
