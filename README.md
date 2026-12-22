**EU DORA Article 18 & 19 Incident Materiality, Governance Gate & Blast-Radius Resilience Copilot for Jira Service Management**

**[Watch 2:32 Demo Video](https://youtu.be/rAje5Vk7als?si=qtaXJwrzNxPFOh14)** • **[Install on Jira (Forge)](https://developer.atlassian.com/console/install/942c47e0-9910-4d00-903b-cb1121c23e07?signature=AYABeI77P5JLxKT63bd6PGFIlEsAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB9qSMNLEMwl6otxjHeKUZZAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA%2FBnR4RKsaaDO6UKwIBEIA7w8uibs2lyQQUb1REfULmYIoiA6pkJ3G%2BYC6Rk%2F5J1g9%2BXU2ES0%2Bv0zExYU9YWoB%2FODTglC34QNo7Gm8AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFx%2BHaI1dytw%2BkJ%2FomY0hWcAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMsTb8LvKkzrTcm5DgAgEQgDv1%2BxObOfIkpMJ4MHcZzMlP26n4nwYbupRw6%2FPpVmwf3Vw6wxCCwQI5FzV1WB72KWhZotYAOs9fFyA8swAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXRFYPFaBScqIZ%2FegPprgs4AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzppsXntvg09m7KU0ACARCAO9MgUaSkWNQfZgWCG9UxYM2jQ58MaAGHxiE2z7xNy19hhD24EIg0rggTPbbpbb2mQ5TAhnkzbslYQ8fZAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPv8KFwnR%2B66tlkTO6vlS03%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADL7VOegBCFDXynBvFSzFA9LMaCXW3M6nS3hZdSsbXlb45mJhT0K1Ioj5sohD0xKuuiv%2Fm%2B9cvsJs%2F7Fw%2B%2FJuxiDIU8%3D&product=jira
)** • **[Devpost Submission](https://devpost.com/software/aegisgrid-4s2hoz)**

![AegisGrid Resilience — EU DORA Compliance Gate for Jira](docs/aegisgrid-cover.png)

Built on Atlassian Forge (Runs on Atlassian eligible, zero app-managed external egress) with Rovo AI, Jira Workflow Validators, and Forge KVS state persistence for Codegeist 2026 (`Apps for Specialized Industries` & `Best Agents - Rovo/Assignable agents`).

---

## Why This Matters Under EU DORA

Under the EU Digital Operational Resilience Act (DORA)—specifically Article 18 (Classification of ICT-related incidents, detailed in RTS (EU) 2024/1772) and Article 19 (Reporting of major ICT-related incidents, with deadlines set in RTS (EU) 2025/301, Article 5)—financial entities must classify major operational or security incidents against quantitative and qualitative materiality thresholds, enforce auditable risk sign-off, submit an initial notification within **4 hours of classification as major (and no later than 24 hours from awareness)**, followed by an intermediate report within **72 hours of the initial notification** and a final report within **1 month** of the intermediate (or latest updated intermediate) report.

During high-severity infrastructure disruptions (such as a regional cloud outage affecting payment clearing and core ledgers), incident responders face three operational bottlenecks inside Jira Service Management (JSM):
1. **Fragmented Blast-Radius Visibility:** Engineers see a ticket or SLA countdown, but struggle to immediately trace how an infrastructure fault cascades into payment rails (e.g., SEPA Instant Clearing, SWIFT), cryptographic key services (HSM), real-time fraud controls, and regulatory filing workflows—alongside each component's Recovery Time Objective (RTO) and owning team.
2. **Ad-Hoc Materiality & Regulatory Filing:** Evaluating DORA Article 18 thresholds and assembling Article 19(4)(a) initial notifications within a strict 4-hour clock often happens in scattered chats or spreadsheets rather than a stateful, export-ready workflow tied directly to the incident.
3. **Unenforced Risk Sign-Off & Premature Ticket Closure:** Escalating or closing a major incident requires an explicit **Operational Risk Officer** decision backed by documented rationale—enforced at the Jira workflow level rather than relying on manual honor-system checks.

**AegisGrid Resilience** brings structured blast-radius analysis, DORA Article 18 materiality tracking, a hard Jira Workflow Validator gate, a live Article 19 4-hour SLA countdown & filing generator, and an actionable Rovo Agent directly into the JSM incident workspace.

---

## Key Capabilities & Architecture

```mermaid
flowchart TB
    JSM["Jira / JSM Incident<br/>Summary, Desc & Links"]

    subgraph FORGE ["Atlassian Forge Runtime — Zero External Egress"]
        direction TB
        Parser["Dynamic DORA Parser<br/>Node.js 24 Risk Engine"]
        KVS[("Forge KVS Storage<br/>Per-Issue State")]

        Panel["Forge Custom UI Panel<br/>SVG Map & Art. 18/19"]
        Rovo["Rovo Resilience Agent<br/>4 Live Forge Actions"]
        Validator["Jira Workflow Validator<br/>Fail-Closed Gate Check"]
    end

    Audit["Jira Activity Audit Log<br/>Real Names via read:jira-user"]
    Gate["Jira Issue Transition<br/>Blocked Until Approved"]

    JSM --> Parser
    Parser --> KVS
    KVS <--> Panel
    KVS <--> Rovo
    KVS --> Validator
    Panel --> Audit
    Rovo --> Audit
    Validator --> Gate

    style FORGE fill:transparent,stroke:#2684FF,stroke-width:1.5px,stroke-dasharray: 5 5,color:#2684FF
    classDef jira fill:#0052CC,stroke:#4C9AFF,color:#FFFFFF,stroke-width:1.5px
    classDef core fill:#172B4D,stroke:#4C9AFF,color:#FFFFFF,stroke-width:1.5px
    classDef kvs fill:#006644,stroke:#36B37E,color:#FFFFFF,stroke-width:1.5px
    classDef rovo fill:#5243AA,stroke:#998DD9,color:#FFFFFF,stroke-width:1.5px
    classDef gate fill:#BF2600,stroke:#FF7452,color:#FFFFFF,stroke-width:1.5px

    class JSM,Audit jira
    class Parser,Panel core
    class KVS kvs
    class Rovo rovo
    class Validator,Gate gate
```

### 1. Interactive Blast-Radius Dependency Topology (`static/blast-radius-ui`)
- **Layered Cascade Graph (`Topology Map`):** Renders directed dependency paths (`HOSTS`, `PROVIDED_BY`, `SETTLES_VIA`, `DEPENDS_ON`) across infrastructure, microservices, payment rails, vendors, and regulatory processes, highlighting impacted cascade paths (`isImpactedPath`) and severity/RTO (`CRITICAL`, `HIGH`, `MEDIUM`).
- **Dependency Matrix (`Dependency List`):** Provides a scannable grid of every service link and cascade classification (`Impacted Cascade` vs. `Standard Link`).
- **Node Inspector:** Clicking any node surfaces its identifier, category, owning team, Recovery Time Objective (in minutes), cascade exposure status, and linked upstream/downstream dependencies.

### 2. EU DORA Article 18 Materiality Checklist
- Tracks materiality criteria (`DORA-ART18-1A` through `DORA-ART18-2`) with threshold values, observed metrics/context, auto-evaluation indicators, and live toggle persistence.
- Updates the live materiality counter (`X / 4 Met`) and incident assessment state immediately.

### 3. Operational Risk Officer Approval Gate & Hard Jira Workflow Validator
- **Rationale-Gated Approval & Real-Name Attribution (`ApprovalGatePanel.tsx`):** Requires a substantive Risk Officer Rationale (minimum 10 characters, enforced client- and server-side) before submitting an escalation (`APPROVED_FOR_ESCALATION`) or non-material (`CLEARED_NON_MATERIAL`) decision. Resolves the approving officer's real Jira display name via `read:jira-user` (eliminating opaque Atlassian account IDs), persists actor, UTC timestamp, and rationale in Forge KVS, and writes a timestamped governance audit comment to Jira Activity.
- **Native Jira Workflow Validator (`jira:workflowValidator`):** Physically blocks transitioning a material incident to `Completed` / `Resolved` / `Done` while `approvalGate.status === 'PENDING_REVIEW'`, ensuring no major incident can be closed without documented Risk Officer sign-off.
- **1-Click Reference Scenario & Deterministic Reset:** Includes **Load SEPA Reference Scenario** for instant Tier-0 cascade testing on any blank ticket, alongside **Reset Demo** to revert the active issue's Forge KVS state back to live parsed telemetry (`PENDING_REVIEW`, with Article 19 exports watermarked as `DRAFT`).


### 4. EU DORA Article 19 Live 4-Hour SLA Timer & Report Generator (`DoraArt19Panel.tsx`)
- **Live Regulatory SLA Countdown:** Automatically starts a live second-by-second **4-hour Initial Notification SLA** countdown (`Article 19(4)(a)`) and displays both the **4-hour** and **72-hour Intermediate Report** (`Article 19(4)(b)`) UTC deadlines upon escalation approval.
- **1-Click Regulatory Filing Export:** Generates a complete, regulator-ready Article 19 initial notification from live blast-radius nodes, RTOs, met Article 18 criteria, risk score, and Risk Officer rationale—with 1-click **Copy Art. 19 Filing**, **Export .MD**, **Export .JSON**, and **Preview Draft**.

### 5. Rovo Resilience Agent & Forge Backend (`src/`, `manifest.yml`)
- **Forge-Native Execution:** Runs on Atlassian Forge (`nodejs24.x`) with `@forge/kvs`, `@forge/events` async enrichment queues, `avi:jira:updated:issue` triggers, and `jira:workflowValidator`—keeping all incident state inside Atlassian's platform with zero app-managed external data egress (no external LLM API calls from the app).
- **Rovo Agent (`AegisGrid Resilience Agent`):** Equipped with four live actions (`get-blast-radius-analysis`, `evaluate-dora-materiality`, `record-dora-gate-decision`, and `generate-dora-art19-report`) so responders and Risk Officers can analyze cascades, record decisions, and draft EU DORA Article 19 filings directly inside **Ask Rovo**.

---

## Dynamic Telemetry Parsing & 1-Click Reference Scenario

Rather than hardcoding static mock states, AegisGrid dynamically parses each Jira issue's live summary, description, and linked issues (`JIRA_ENRICHED`) to extract outage duration (minutes), affected client counts, and impacted Tier-0 banking services—maintaining isolated governance state per ticket in Forge KVS (`aegis:incident:<ISSUE_KEY>`):

* **Routine / Low-Telemetry Incident (Dynamic Example):** A ticket lacking quantitative downtime or client thresholds (e.g., `AEGIS-2: SWIFT Settlement Gateway Latency`) dynamically evaluates as **Non-Material** (`38/100`, `0 / 4 Met`), leaving standard Jira workflows unblocked.
- **Major Banking Outage (Dynamic Example):** A ticket describing `"SEPA Instant Clearing throughput degraded for 150 minutes affecting 32,000 customers due to AWS eu-central-1 Core Banking Ledger failure"` (`DIR-2` / `AEGIS-3`) dynamically extracts `150 mins` (`DORA-ART18-1A`, exceeding the 2-hour RTS 2024/1772 Art. 9(3) downtime threshold for critical functions), `32,000 clients` (`DORA-ART18-1B`, assuming >10% of clients using the affected SEPA service under Art. 9(1)), and Tier-0 Core Function (`DORA-ART18-1C`), scoring `95/100` (`3 / 4 Met`, Material) and arming the workflow validator gate automatically.
* **1-Click Judge Shortcut (`Load SEPA Reference Scenario`):** Backed by `docs/json-contract.json`, any blank test ticket can load a deterministic **86/100** 7-node SEPA banking cascade in one click (`142 mins` downtime, `48,500 clients`, `AWS eu-central-1 Region` → `Core Banking Ledger` & `Thales Cloud HSM Keys` → `SEPA Instant Clearing Gateway`, `Cross-Border SWIFT Adapter` & `Real-Time Fraud Scoring` → `DORA Major Incident Filing`) to evaluate every workflow gate, SLA timer, and Rovo action immediately.


## Repository Structure

```
aegis-grid/
├── manifest.yml               # Forge modules, scopes & Rovo actions
├── docs/json-contract.json    # Seed schema & SEPA reference payload
├── src/
│   ├── index.ts               # Resolvers, validator & issue triggers
│   ├── gates/jira-gate.ts     # Audit comment writer & gate guardrails
│   ├── graph/rest-fallback.ts # Dynamic Jira parser & risk scorer
│   ├── rovo/actions.ts        # 4 Rovo actions & Art. 19 generator
│   └── storage/kvs-store.ts   # Per-issue KVS state & demo reset
└── static/blast-radius-ui/src/
    ├── App.tsx                # Panel orchestration & state sync
    ├── api/forgeClient.ts     # Forge bridge client wrapper
    ├── types/contract.ts      # Shared TypeScript contracts
    ├── index.css              # Atlassian UI layout & SVG styling
    └── components/
        ├── BlastRadiusGraph.tsx  # Interactive SVG cascade & matrix
        ├── DoraChecklist.tsx     # EU DORA Art. 18 materiality UI
        ├── ApprovalGatePanel.tsx # Risk Officer sign-off gate
        └── DoraArt19Panel.tsx    # Live 4h SLA & .MD/.JSON export
```
## Judge Evaluation Guide (3 Minutes)

> **Dynamic Parsing + 1-Click Scenario:** AegisGrid dynamically parses live Jira issue text (outage minutes, affected client counts, and Tier-0 banking keywords) and stores isolated governance state per ticket in Forge KVS (`aegis:incident:<ISSUE_KEY>`). Test it either by creating a ticket with the outage telemetry below **or** by clicking **Load SEPA Reference Scenario** on any ticket.

### Step 1: Install & Trigger Dynamic Evaluation
1. Click the **[Forge Installation Link](https://developer.atlassian.com/console/install/942c47e0-9910-4d00-903b-cb1121c23e07?signature=AYABeI77P5JLxKT63bd6PGFIlEsAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB9qSMNLEMwl6otxjHeKUZZAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA%2FBnR4RKsaaDO6UKwIBEIA7w8uibs2lyQQUb1REfULmYIoiA6pkJ3G%2BYC6Rk%2F5J1g9%2BXU2ES0%2Bv0zExYU9YWoB%2FODTglC34QNo7Gm8AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFx%2BHaI1dytw%2BkJ%2FomY0hWcAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMsTb8LvKkzrTcm5DgAgEQgDv1%2BxObOfIkpMJ4MHcZzMlP26n4nwYbupRw6%2FPpVmwf3Vw6wxCCwQI5FzV1WB72KWhZotYAOs9fFyA8swAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXRFYPFaBScqIZ%2FegPprgs4AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzppsXntvg09m7KU0ACARCAO9MgUaSkWNQfZgWCG9UxYM2jQ58MaAGHxiE2z7xNy19hhD24EIg0rggTPbbpbb2mQ5TAhnkzbslYQ8fZAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPv8KFwnR%2B66tlkTO6vlS03%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADL7VOegBCFDXynBvFSzFA9LMaCXW3M6nS3hZdSsbXlb45mJhT0K1Ioj5sohD0xKuuiv%2Fm%2B9cvsJs%2F7Fw%2B%2FJuxiDIU8%3D&product=jira)** and install **AegisGrid Resilience** onto your Jira / JSM demo site.
2. In a **Company-Managed** Jira project, create a new incident/issue with:
   - **Summary:** `AWS eu-central-1 Outage Impacting SEPA Instant Clearing`
   - **Description:** `SEPA Instant Clearing throughput degraded for 150 minutes affecting 32,000 customers due to AWS eu-central-1 Core Banking Ledger failure.`
3. Open the issue and click the **AegisGrid Resilience** button (blue shield icon) below the title.
4. **Expected Result:** The panel dynamically scores the ticket at **`95/100`** (`JIRA_ENRICHED`), renders the 7-service blast-radius topology, auto-evaluates **`3 / 4 Met`** DORA Article 18 criteria, and initializes the Operational Risk Officer gate in **`PENDING_REVIEW`** with Article 19 exports watermarked as **`DRAFT`**. *(Tip: On any blank ticket, click **Load SEPA Reference Scenario** for an instant `86/100` Tier-0 cascade.)*

### Step 2: Attach the EU DORA Workflow Validator (Company-Managed Project)
*(Forge apps cannot automatically modify a site's existing workflows; attach the validator once to test closure blocking.)*
1. Go to **Project Settings → Workflows → Edit** on your incident workflow.
2. Select the transition leading to **Done**, **Resolved**, or **Completed** (e.g., *Resolve* or *Close*).
3. Click **Rules → Validate details** (or **Validators → Add validator** in the legacy editor) → select **`AegisGrid EU DORA Approval Gate Validator`** → **Add**.
4. Click **Update workflow** (or **Publish Draft**) to save.

### Step 3: Verify Governance Blocking, Real-Name Sign-Off & 4h SLA Exports
1. Return to your material issue while the gate is **`PENDING_REVIEW`** (`2+` DORA criteria met) and attempt to transition it to **Done / Resolved / Completed**.
   - **Expected Result:** Jira physically blocks the transition with a red **`Blocked by AegisGrid EU DORA Gate`** validator banner.
2. Scroll down to the **Operational Risk Officer Approval Gate** inside the AegisGrid panel.
3. Enter a rationale (at least 10 characters), e.g., *"Confirmed 150-minute SEPA Instant Clearing breach affecting 32,000 customers due to AWS eu-central-1 Core Banking Ledger failure; escalating under DORA Article 19."*
4. Click **Approve for Escalation**.
   - **Expected Result:** The gate updates to **`APPROVED_FOR_ESCALATION`** with your resolved **Jira display name** (`Decided By` via `read:jira-user`), posts a timestamped governance audit comment to the issue's **Activity / Comments** tab, and starts the live **4-hour Article 19(4)(a) SLA countdown** with **Export `.MD`** and **Export `.JSON`** enabled.
5. Transition the issue to **Done / Resolved / Completed** again.
   - **Expected Result:** The transition now succeeds.
6. *(Optional)* Click **Reset Demo** in the top-right of the AegisGrid panel to revert the issue back to live parsed telemetry (`PENDING_REVIEW`) for re-testing.

### Step 4: Test the AegisGrid Resilience Rovo Agent (4 Live Actions)
1. While viewing your issue, click **Ask Rovo** in the top-right navigation bar and select **`AegisGrid Resilience Agent`**.
2. Click **"Analyze the blast radius and DORA materiality for this incident"** and then **"Draft the EU DORA Article 19 initial notification for this incident"**.
3. **Expected Result:** The agent reads your active Jira issue context, invokes the live Forge Rovo actions against Forge KVS, and returns the impacted Tier-0 services, DORA Article 18 materiality evaluation, and structured EU DORA Article 19(4)(a) Markdown filing.

## Cold-Install & Multi-Tenant Verification

AegisGrid Resilience has been independently cold-installed and verified end-to-end across clean external Atlassian Jira Service Management sites via the public Forge distribution link:
> *Note: Tests were run across separate clean cold-install Jira sites, so reused issue keys like `AEGIS-2` reflect distinct test tickets (a `38/100` non-material contrast on one site and a blocked material incident on another).*
- **Dynamic Telemetry & Blast-Radius Mapping (`DIR-2`):** Live issue descriptions (`150 mins`, `32,000 customers`, `Core Banking Ledger`) dynamically calculate real-time risk scores (`95/100`, `JIRA_ENRICHED`) and render interactive 7-service SVG dependency topologies with node-level RTO inspection.
- **EU DORA Article 18 & 19 Governance + Real-Name Audit Trail (`DIR-2`):** Auto-evaluates regulatory materiality thresholds (`3 / 4 Met`), resolves human-readable Risk Officer names via `read:jira-user` (`Decided By: G sudha`), activates the live 4-hour Article 19 initial notification SLA countdown, and writes timestamped audit records to Jira **Activity**.
- **Physical Workflow Enforcement (`AEGIS-2`):** Integrates via Jira Workflow **Rules → Validate details** (`AegisGrid EU DORA Approval Gate Validator`), physically blocking closure of unapproved material incidents (`PENDING_REVIEW`) while preserving isolated per-issue KVS storage.
- **Autonomous Rovo Action Parity (`AEGIS-3`):** Executes live Forge Rovo actions directly against the active Jira incident to evaluate blast-radius RTOs and generate complete EU DORA Article 19(4)(a) initial notification drafts.

### Verification Evidence

| Dynamic `95/100` Blast-Radius Topology (`DIR-2`) | DORA Art. 18 (`3 / 4 Met`) & Real-Name Gate (`DIR-2`) |
| :---: | :---: |
| ![DIR-2 Dynamic 95/100 Blast-Radius Topology](docs/images/01-sepa-cascade-topology.png) | ![DORA Art 18 Checklist and Real-Name Approval Gate](docs/images/02-dora-art18-real-name-gate.png) |

| Live 4h Art. 19 SLA & Audit Trail (`DIR-2`) | Hard Jira Workflow Validator Block (`AEGIS-2`) |
| :---: | :---: |
| ![Live 4-Hour Article 19 SLA Timer and Jira Audit Log](docs/images/03-dora-art19-sla-audit-log.png) | ![Jira Workflow Validator Blocking Unapproved Material Incident](docs/images/04-workflow-validator-block.png) |

| Dynamic Non-Material Contrast (`38/100`) & Rovo (`AEGIS-2`) | Autonomous Rovo Agent — Art. 19(4)(a) Draft (`AEGIS-3`) |
| :---: | :---: |
| ![AEGIS-2 38/100 Dynamic Contrast and Rovo Materiality Table](docs/images/05-rovo-agent-parity.png) | ![Rovo Resilience Agent Drafting EU DORA Article 19 Notification](docs/images/06-rovo-art19-draft.png) |

> *Note: External developers deploying to their own Atlassian account must run `forge register` first, as `manifest.yml` references the hackathon App ID.*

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
- **Bonus Track:** Best Agents - Rovo/Assignable agents
- **Forge App ID:** `ari:cloud:ecosystem::app/942c47e0-9910-4d00-903b-cb1121c23e07`
- **Forge Installation Link:** [Install AegisGrid Resilience](https://developer.atlassian.com/console/install/942c47e0-9910-4d00-903b-cb1121c23e07?signature=AYABeI77P5JLxKT63bd6PGFIlEsAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB9qSMNLEMwl6otxjHeKUZZAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA%2FBnR4RKsaaDO6UKwIBEIA7w8uibs2lyQQUb1REfULmYIoiA6pkJ3G%2BYC6Rk%2F5J1g9%2BXU2ES0%2Bv0zExYU9YWoB%2FODTglC34QNo7Gm8AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFx%2BHaI1dytw%2BkJ%2FomY0hWcAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMsTb8LvKkzrTcm5DgAgEQgDv1%2BxObOfIkpMJ4MHcZzMlP26n4nwYbupRw6%2FPpVmwf3Vw6wxCCwQI5FzV1WB72KWhZotYAOs9fFyA8swAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXRFYPFaBScqIZ%2FegPprgs4AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzppsXntvg09m7KU0ACARCAO9MgUaSkWNQfZgWCG9UxYM2jQ58MaAGHxiE2z7xNy19hhD24EIg0rggTPbbpbb2mQ5TAhnkzbslYQ8fZAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPv8KFwnR%2B66tlkTO6vlS03%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADL7VOegBCFDXynBvFSzFA9LMaCXW3M6nS3hZdSsbXlb45mJhT0K1Ioj5sohD0xKuuiv%2Fm%2B9cvsJs%2F7Fw%2B%2FJuxiDIU8%3D&product=jira)
- **Demo Video:** [Watch on YouTube (2:32)](https://youtu.be/rAje5Vk7als?si=_MrVaLCIHK93G7ST)
- **Devpost Submission:** [AegisGrid Resilience on Devpost](https://devpost.com/software/aegisgrid-4s2hoz)
