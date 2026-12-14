# AegisGrid Resilience

**EU DORA Article 18 & 19 Incident Materiality, Governance Gate & Blast-Radius Resilience Copilot for Jira Service Management**

**[Watch 2:50 Demo Video](https://youtu.be/ihyfDX6hBr8?si=C9XQ8s4A5INGz61G)** • **[Install on Jira (Forge)](https://developer.atlassian.com/console/install/942c47e0-9910-4d00-903b-cb1121c23e07?signature=AYABeI77P5JLxKT63bd6PGFIlEsAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB9qSMNLEMwl6otxjHeKUZZAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA%2FBnR4RKsaaDO6UKwIBEIA7w8uibs2lyQQUb1REfULmYIoiA6pkJ3G%2BYC6Rk%2F5J1g9%2BXU2ES0%2Bv0zExYU9YWoB%2FODTglC34QNo7Gm8AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFx%2BHaI1dytw%2BkJ%2FomY0hWcAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMsTb8LvKkzrTcm5DgAgEQgDv1%2BxObOfIkpMJ4MHcZzMlP26n4nwYbupRw6%2FPpVmwf3Vw6wxCCwQI5FzV1WB72KWhZotYAOs9fFyA8swAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXRFYPFaBScqIZ%2FegPprgs4AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzppsXntvg09m7KU0ACARCAO9MgUaSkWNQfZgWCG9UxYM2jQ58MaAGHxiE2z7xNy19hhD24EIg0rggTPbbpbb2mQ5TAhnkzbslYQ8fZAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPv8KFwnR%2B66tlkTO6vlS03%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADL7VOegBCFDXynBvFSzFA9LMaCXW3M6nS3hZdSsbXlb45mJhT0K1Ioj5sohD0xKuuiv%2Fm%2B9cvsJs%2F7Fw%2B%2FJuxiDIU8%3D&product=jira
)** • **[Devpost Submission](https://devpost.com/software/aegisgrid-4s2hoz)**

![AegisGrid Resilience — EU DORA Compliance Gate for Jira](docs/aegisgrid-cover.png)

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
- **Deterministic Demo Reset:** One-click **Reset Demo** resets the active issue's governance state in Forge KVS back to `PENDING_REVIEW` (with Article 19 exports watermarked as `DRAFT`) at any time.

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

> **Note on Reference Topology:** Because a fresh test Jira site does not have a live European bank's Core Ledger or AWS outage running on it, AegisGrid ships with a pre-loaded Tier-0 banking reference topology so you can immediately test blast-radius analysis, DORA materiality, workflow blocking, and Rovo reporting out of the box. Every ticket you open dynamically enriches this baseline with your live Jira issue key, summary, and linked issues (`JIRA_ENRICHED`) and stores completely isolated governance state in Forge KVS.

### Step 1: Install & Open on Any Jira Incident
1. Click the **[Forge Installation Link](https://developer.atlassian.com/console/install/942c47e0-9910-4d00-903b-cb1121c23e07?signature=AYABeI77P5JLxKT63bd6PGFIlEsAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB9qSMNLEMwl6otxjHeKUZZAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA%2FBnR4RKsaaDO6UKwIBEIA7w8uibs2lyQQUb1REfULmYIoiA6pkJ3G%2BYC6Rk%2F5J1g9%2BXU2ES0%2Bv0zExYU9YWoB%2FODTglC34QNo7Gm8AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFx%2BHaI1dytw%2BkJ%2FomY0hWcAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMsTb8LvKkzrTcm5DgAgEQgDv1%2BxObOfIkpMJ4MHcZzMlP26n4nwYbupRw6%2FPpVmwf3Vw6wxCCwQI5FzV1WB72KWhZotYAOs9fFyA8swAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXRFYPFaBScqIZ%2FegPprgs4AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzppsXntvg09m7KU0ACARCAO9MgUaSkWNQfZgWCG9UxYM2jQ58MaAGHxiE2z7xNy19hhD24EIg0rggTPbbpbb2mQ5TAhnkzbslYQ8fZAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPv8KFwnR%2B66tlkTO6vlS03%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADL7VOegBCFDXynBvFSzFA9LMaCXW3M6nS3hZdSsbXlb45mJhT0K1Ioj5sohD0xKuuiv%2Fm%2B9cvsJs%2F7Fw%2B%2FJuxiDIU8%3D&product=jira
)** and install **AegisGrid Resilience** onto your Jira / JSM demo site.
2. Open (or create) any incident/issue in a **Company-Managed** Jira project (e.g., `TEST-1`).
3. Below the issue title, click the **AegisGrid Resilience** button (blue shield icon) to expand the panel.
4. Confirm the header displays your live issue key, summary, and the `JIRA_ENRICHED` badge, with the Operational Risk Officer gate initialized in `PENDING_REVIEW` and Article 19 exports watermarked as `DRAFT`.

### Step 2: Attach the EU DORA Workflow Validator (Company-Managed Project)
*(Forge apps cannot automatically modify a site's existing workflows; attach the validator once to test closure blocking.)*
1. Go to **Project Settings → Workflows → Edit** on your incident workflow.
2. Select the transition leading to **Done** or **Completed** (e.g., *Resolve* or *Close*).
3. Click **Validators → Add validator →** select **`AegisGrid EU DORA Approval Gate Validator`** **→ Add**.
4. Click **Publish Draft** to save the workflow.

### Step 3: Verify Governance Blocking & Approval Flow
1. Return to your issue (ensure it is in *In Progress / Work in progress* and the AegisGrid gate is `PENDING_REVIEW` with 2+ DORA criteria checked).
2. Attempt to transition the issue to **Done / Completed**.
   - **Expected Result:** Jira blocks the transition with an error from **`AegisGrid EU DORA Approval Gate Validator`**.
3. Scroll down to the **Operational Risk Officer Approval Gate** inside the AegisGrid panel.
4. Enter a rationale (at least 10 characters), e.g., *"Confirmed SEPA Instant Clearing degradation > 2h impacting 48,500 clients; escalating under EU DORA Art. 19."*
5. Click **Approve for Escalation**.
   - **Expected Result:** The gate updates to `APPROVED_FOR_ESCALATION`, a structured audit comment is posted to the Jira issue's **Activity / Comments** tab, and the EU DORA Article 19 panel starts the live **4-hour SLA countdown** with **Export `.MD`** and **Export `.JSON`** enabled.
6. Transition the issue to **Done / Completed** again.
   - **Expected Result:** The transition now succeeds.
7. *(Optional)* Click **Reset Demo** in the top-right of the AegisGrid panel to reset the issue back to `PENDING_REVIEW` for re-testing.

### Step 4: Test the AegisGrid Resilience Rovo Agent
1. While viewing your issue, click **Ask Rovo** in the top-right navigation bar and select **`AegisGrid Resilience Agent`**.
2. Click the conversation starter: **"Analyze the blast radius and DORA materiality for this incident"** (or ask *"Draft the EU DORA Article 19 initial notification for this incident"*).
3. **Expected Result:** The agent reads your active Jira issue context, invokes the live Forge Rovo actions, and returns the impacted Tier-0 services, DORA materiality evaluation, and structured Article 19 Markdown filing.
Local Build & Deployment

## Cold-Install & Multi-Tenant Verification

AegisGrid Resilience has been independently cold-installed and verified on a clean external Atlassian site (`niranjankumarm201.atlassian.net`) via the public Forge installation link:

- **External Site Installation:** Installed cleanly via Forge distribution link and confirmed active under Atlassian Administration (`Connected apps`).
- **Live Context Enrichment & Blast-Radius Mapping:** Fresh incidents (`AEG-1`) dynamically bind Jira issue metadata (`JIRA_ENRICHED`), calculate real-time risk scores (`86/100`), and render interactive 7-service SVG dependency topologies with node-level RTO inspection.
- **EU DORA Article 18 & 19 Governance:** Auto-evaluates regulatory materiality thresholds (`DORA-ART18-1A`, `DORA-ART18-1B`), enforces Operational Risk Officer rationale capture (`APPROVED_FOR_ESCALATION`), activates the live 4-hour Article 19 initial notification SLA countdown, and writes immutable audit records to Jira **Activity**.
- **Workflow Validator & KVS State Isolation:** Integrates via Jira Workflow **Marketplace Rules → Validate details** (`AegisGrid EU DORA Approval Gate Validator`) while maintaining isolated per-issue storage (`AEG-2` initializes independently in `PENDING_REVIEW`).

### Verification Evidence

| Multi-Tenant Install | Live Context & Blast-Radius Topology |
| :---: | :---: |
| ![Connected Apps](docs/01-connected-apps.jpeg) | ![Live Context & Topology](docs/02-live-context-topology-v2.jpeg?raw=true) |

| Node Inspection & DORA Art. 18 Scoring | Approval Gate, 4h SLA & Audit Trail |
| :---: | :---: |
| ![Node Inspector & Art 18](docs/03-node-inspector-dora-art18.jpeg) | ![Approval Gate & Audit Log](docs/04-approval-sla-audit-trail.jpeg) |

## Local Build & Deployment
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
- **Primary Category:** Apps for Specialized Industries (Financial Services / EU DORA Compliance)
- **Bonus Track:** Best Agents — Rovo / Assignable Agents
- **Forge App ID:** `ari:cloud:ecosystem::app/942c47e0-9910-4d00-903b-cb1121c23e07`
- **Forge Installation Link:** [Install AegisGrid Resilience](https://developer.atlassian.com/console/install/942c47e0-9910-4d00-903b-cb1121c23e07?signature=AYABeI77P5JLxKT63bd6PGFIlEsAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB9qSMNLEMwl6otxjHeKUZZAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA%2FBnR4RKsaaDO6UKwIBEIA7w8uibs2lyQQUb1REfULmYIoiA6pkJ3G%2BYC6Rk%2F5J1g9%2BXU2ES0%2Bv0zExYU9YWoB%2FODTglC34QNo7Gm8AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFx%2BHaI1dytw%2BkJ%2FomY0hWcAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMsTb8LvKkzrTcm5DgAgEQgDv1%2BxObOfIkpMJ4MHcZzMlP26n4nwYbupRw6%2FPpVmwf3Vw6wxCCwQI5FzV1WB72KWhZotYAOs9fFyA8swAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXRFYPFaBScqIZ%2FegPprgs4AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzppsXntvg09m7KU0ACARCAO9MgUaSkWNQfZgWCG9UxYM2jQ58MaAGHxiE2z7xNy19hhD24EIg0rggTPbbpbb2mQ5TAhnkzbslYQ8fZAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPv8KFwnR%2B66tlkTO6vlS03%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADL7VOegBCFDXynBvFSzFA9LMaCXW3M6nS3hZdSsbXlb45mJhT0K1Ioj5sohD0xKuuiv%2Fm%2B9cvsJs%2F7Fw%2B%2FJuxiDIU8%3D&product=jira
)
- **Demo Video:** [Watch on YouTube (2:50)](https://youtu.be/ihyfDX6hBr8?si=C9XQ8s4A5INGz61G)
- **Devpost Submission:** [AegisGrid Resilience on Devpost](https://devpost.com/software/aegisgrid-4s2hoz)
