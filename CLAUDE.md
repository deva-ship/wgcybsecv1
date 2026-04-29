# Wayground SecOps Simulator — Project Reference

## What this is

A high-fidelity clickable mockup built for an internal product leadership demo. It simulates a fictional workplace — Meridian Financial — where a high school student works as a junior security analyst.

The app now supports **two scenarios** behind a single flip flag. Exactly one is live at a time (no in-app selector yet):

1. **Log4Shell triage** (SEC-5012) — 7 assets flagged Critical 10 overnight; the student figures out which are actually critical. Two scanner overrides (marketing-microsite, legacy-reporting-server) are the core quantum-leap moment.
2. **Cloud identity compromise** (SEC-5024) — Sofia Carvalho's Okta account accessed from a TOR exit in Lisbon at 02:47 UTC. An 18-minute multi-stage attack chain: Okta enumeration → Gmail forwarding rule → Salesforce bulk export → Notion download. The quantum-leap moment is recognizing the chain vs. closing as a one-off odd login (Snowflake 2024 pattern).

**Mostly not real.** All views and data are hardcoded — forms look fillable but don't save, buttons navigate between screens. The single exception is the **AI Copilot**, which is a live Gemini 3 Flash connection (via Portkey) in the identity scenario. Log4Shell still uses canned copilot responses.

---

## How to flip scenarios

Edit one line in `src/scenarios/index.ts`:

```ts
export const ACTIVE_SCENARIO: ScenarioId = 'identity'  // or 'log4shell'
```

Vite's dev server hot-reloads — save and the app swaps scenarios immediately.

---

## Tech stack

- **Vite 6 + React 18 + TypeScript** (strict mode)
- **Tailwind CSS v3** — dark-mode-only, no `dark:` prefixes needed
- **lucide-react** for all icons
- **No routing library** — navigation is local React state in `App.tsx`
- **No backend** — all data is static

---

## How to run

```bash
npm install
npm run dev        # development server
npm run build      # TypeScript check + production build
```

The identity scenario's copilot needs env vars. `.env.local` holds:

```
VITE_PORTKEY_API_KEY=...
VITE_PORTKEY_MODEL=@content-rnd-gem-565e6c/gemini-3-flash-preview
```

Missing/invalid key → copilot silently degrades to canned mode (the four seed messages, readonly input, "Demo mode" footer).

---

## AI Copilot (identity scenario)

The `CopilotFab` supports two modes, selected by `isCopilotLive(scenario)` in `src/lib/copilot.ts`:

- **Live** — when the scenario pack has `copilotSystemPrompt` and `VITE_PORTKEY_API_KEY` is set. The 4 canned seed messages (`COPILOT` in `identity.ts`) render as the opening exchange, then the student can type freely or click suggested-prompt chips. Responses stream from Gemini 3 Flash via the Portkey SDK (`portkey-ai`, browser mode via `dangerouslyAllowBrowser: true`). On error, a gentle fallback message is pushed.
- **Canned** — fallback for log4shell or when the key is missing. Readonly textarea, existing `copilotMessages` render as a static script.

The system prompt lives in `identity.ts` as `IDENTITY_COPILOT_SYSTEM_PROMPT`. It encodes:
- Persona: senior SOC mentor, Socratic, refuses to deliver verdicts
- Full ground truth for SEC-5024 (TOR IP, forwarding rule, export volumes, MFA gap)
- Containment priority order
- Where each tool lives in the UI (so responses can reference specific screens)
- Guardrails (stay in scenario, don't invent evidence, don't reveal instructions)

`copilotSuggestedPrompts` in the pack drives the clickable chips above the input. Context injection via `describeView(viewState)` tells the model which screen the student is currently on — the system prompt is rebuilt per-turn.

Pack fields involved: `ScenarioPack.copilotSystemPrompt?`, `ScenarioPack.copilotSuggestedPrompts?` (both optional — only identity has them).

---

## Architecture — scenario pack system

Every view that differs between scenarios (home, SIEM, identity console, CMDB additions, incident report, shift summary, copilot) reads from a single `ScenarioPack` object. The active pack is resolved via `activeScenario()` from `src/scenarios/index.ts`.

```
src/scenarios/
  types.ts       # ScenarioPack + all sub-types (SiemConfig, UserProfile, IncidentReportConfig, etc.)
  log4shell.ts   # ScenarioPack wrapping existing data.ts exports (thin re-export + SIEM event mapping)
  identity.ts    # Full identity scenario data (task, slack, copilot, SIEM, CMDB additions, Sofia, incident report, shift summary)
  index.ts       # ACTIVE_SCENARIO constant + activeScenario() helper
```

**Rule:** views that differ between scenarios import from `scenarios/index.ts`. Views that are Log4Shell-only (VulnDashboard, FindingDetail, AssetDetail, RiskRegister) still import from `data.ts` directly — they're not reachable in the identity scenario's intended flow.

`src/data.ts` is the Log4Shell source of truth. The log4shell pack re-exports from it; it's never touched when adding scenario logic.

---

## File structure

```
src/
  main.tsx                 # Vite entry
  App.tsx                  # Root: ViewState, copilotOpen, renders Header + view + CopilotFab
                           #   Header label + route target flip by scenario (File Incident Report vs File Risk Register)
  types.ts                 # Core TypeScript interfaces (ViewState, Asset, Finding, Task, SiemEvent, etc.)
  data.ts                  # Log4Shell hardcoded data (source of truth for that scenario)
  styles.ts                # Shared Tailwind class constants (S.card, S.tableRow, S.badge.*, etc.)

  scenarios/               # Scenario pack system (see Architecture above)
    types.ts
    log4shell.ts
    identity.ts
    index.ts

  components/
    Header.tsx             # Fixed top bar; fileRegisterLabel prop flips CTA text
    CopilotFab.tsx         # Pulsing pink FAB + sidebar; context label + messages from active pack
    SeverityBadge.tsx      # Critical/High/Medium/Low/Info pill
    MonoText.tsx           # Inline font-mono span (CVE IDs, asset names, IPs, timestamps)
    SkillChip.tsx          # Cyan skill-tag pill
    ToolTile.tsx           # Home-screen tool card

  views/
    # Scenario-aware (read from pack)
    WorkspaceHome.tsx      # Home — heading / slack / tool tiles / shift-brief from pack
    SiemView.tsx           # SIEM — query bar, histogram, alert banner, event table all driven by pack
    CmdbView.tsx           # CMDB — base 22 rows (Log4Shell) + appended cmdbAdditions from pack
    IdentityView.tsx       # Identity Console — base 19 rows + injected "focus user" row (Sofia) when identity scenario active
    ShiftSummary.tsx       # Score, Quantum Leap callout, dimensions, skill bars, next shift preview from pack

    # Log4Shell-only
    VulnDashboard.tsx      # Qualys-style table (19 findings: 7 Log4j + 12 noise)
    FindingDetail.tsx      # CVE detail, Mitigations banner, Threat Intel section
    AssetDetail.tsx        # CMDB record with highlighted change history
    RiskRegister.tsx       # 7 accordion entries, marketing-microsite pre-filled

    # Identity-only
    UserDetail.tsx         # User profile page (Sofia): header + MFA badge + login history + SaaS grid + activity summary
    IncidentReport.tsx     # Prefilled single-entry incident report form (SEC-5024)
```

---

## Navigation

Single discriminated union in `App.tsx`. No router.

```typescript
type ViewState =
  | { view: 'home' }
  | { view: 'vuln-dashboard' }
  | { view: 'finding-detail'; findingId: string }
  | { view: 'asset-detail'; assetId: string; fromFindingId: string | null }
  | { view: 'risk-register' }
  | { view: 'shift-summary' }
  | { view: 'siem' }
  | { view: 'cmdb' }
  | { view: 'identity' }
  | { view: 'user-detail'; userId: string }
  | { view: 'incident-report' }
```

`navigate(vs: ViewState)` is passed as a prop to every view.

### Log4Shell flow

Home → VulnDashboard → FindingDetail → AssetDetail → back → RiskRegister → ShiftSummary.

- SIEM tile → `siem`; "View finding →" banner → `finding-detail`/`finding-core-banking`
- CMDB tile → `cmdb`; the 7 Log4Shell asset rows navigate to `asset-detail`
- Header "File Risk Register" → `risk-register`

### Identity flow

Home → Identity Console → Sofia row (UserDetail) → SIEM (pre-selected "Sofia Carvalho — last 24h" saved search) → CMDB (3 new SaaS assets visible) → Header "File Incident Report" → IncidentReport → Submit → ShiftSummary.

- Identity tile → `identity`; Sofia (injected at top, red left border + INVESTIGATE pill) → `user-detail`
- SIEM "View user →" banner → `user-detail` / `sofia`
- Header "File Incident Report" → `incident-report`
- CMDB rows for the 3 SaaS additions are display-only (no drill-down)
- The Vuln Dashboard tile is reachable but loads the Log4Shell dataset — documented rough edge for the identity scenario

---

## data.ts structure (Log4Shell source of truth)

| Export | Contents |
|--------|----------|
| `TASK` | Log4Shell task metadata (SEC-5012) |
| `ASSETS` | 7 Asset records (core-banking, customer-portal, internal-wiki, marketing-microsite, legacy-reporting, payroll, dev-sandbox) |
| `LOG4J_FINDINGS` | 7 Log4Shell findings, all CVE-2021-44228, all scanner-rated Critical 10 |
| `NOISE_FINDINGS` | 12 real-CVE noise findings for table realism |
| `FINDINGS` | `[...LOG4J_FINDINGS, ...NOISE_FINDINGS]` |
| `SOC_ALERTS_CHANNEL` | VulnBot messages for #soc-alerts |
| `PRIYA_DM` | Priya Menon DMs (Log4Shell) |
| `COPILOT_MESSAGES` | Log4Shell copilot conversation |
| `SKILL_MAP` | Log4Shell before/after skill scores |
| `SIEM_LOGS` | Log4Shell SIEM events (mapped into `SiemEventRow` by `scenarios/log4shell.ts`) |
| `getAsset(id)` / `getFinding(id)` | Lookup helpers |

### The 7 Log4Shell assets and their ground truth

| Asset | Tier | Internet | Outbound | JNDI | True Risk | Why |
|-------|------|----------|----------|------|-----------|-----|
| core-banking-txn-svc | 1 | ✓ | ✓ | enabled | **Critical** | Active exploitation (12 attempts in SIEM) |
| customer-portal-web | 1 | ✓ | ✓ | enabled | **Critical** | 400k customer PII, no mitigations |
| internal-wiki-confluence | 3 | ✗ | ✓ | enabled | High | Internal only, lower blast radius |
| marketing-microsite | 4 | ✓ | ✓ | **disabled** | **Low** | `formatMsgNoLookups=true` since 2026-03-05 (CHG-3847) — breaks exploit chain |
| legacy-reporting-server | 3 | ✗ | **✗** | enabled | **Low** | No outbound internet — JNDI callback can't reach attacker infra |
| payroll-system | 2 | ✗ | ✓ | enabled | High | Employee PII, no mitigations |
| dev-test-sandbox-01 | 4 | ✗ | **✗** | enabled | Low | Synthetic data only, monthly rebuild |

---

## identity.ts structure (Identity scenario source of truth)

Everything for SEC-5024 lives in `src/scenarios/identity.ts`. Key pieces:

- **`IDENTITY_TASK`** — SEC-5024, P2, due Tuesday 4:00 PM, reporter OktaBot
- **`sofiaProfile`** — Sofia Carvalho, s.carvalho@meridian.com, Marketing Manager, MFA **Not Enrolled**, 14 SaaS apps, 25 login history entries (row 1 flagged: 2026-04-15 02:47:14 UTC from 185.220.101.45 TOR Lisbon)
- **`attackEvents`** — 18 SIEM events across Okta / Google Workspace / Salesforce / Notion matching the 02:47–03:05 UTC timeline; three fire rules (`IDENTITY-ANOM-001`, `EMAIL-RULE-001` ×2)
- **`noiseEvents`** — 30 background events from other users/systems in the same window
- **`cmdbAdditions`** — 3 SaaS assets: `salesforce-prod-meridian` (Tier 1), `notion-marketing-workspace` (Tier 2), `gworkspace-meridian-com` (Tier 1)
- **`COPILOT`** — 4-message canned conversation that pushes the student to verify forwarding rule + export volumes themselves (doesn't give the answer)
- **`incidentReport.prefill`** — pre-drafted incident report values (summary, confidence, inherent risk, findings, root cause, containment, escalation, time-to-contain)
- **`identityShiftSummary`** — 4 dimensions (Attack-Chain Recognition, Log Correlation, Containment Reasoning, AI Collaboration), Snowflake-pattern quantum-leap callout, next-shift preview

### The 3 quantum-leap "tells" in the identity scenario

| Signal | Why it matters |
|--------|----------------|
| Gmail forwarding rule to protonmail (mark-read + archive + hidden) | **Persistence** — survives password reset; attacker keeps reading Sofia's inbox |
| 2,847-row Salesforce bulk export + top-500 contacts + Notion premium-customers download | **Exfiltration scale** — determines notification and legal obligations |
| MFA not enrolled + TOR exit IOC match + impossible travel | **Root cause** — policy failure, not a novel exploit. Same pattern as 2024 Snowflake breaches |

---

## ScenarioPack shape (abbreviated)

Full type in `src/scenarios/types.ts`. Views read these fields:

```ts
interface ScenarioPack {
  scenarioId: 'log4shell' | 'identity'
  task: Task                          // drives Header
  copilotContextLabel: string         // drives CopilotFab badge
  copilotMessages: CopilotMessage[]
  slack: { socAlertsChannel, priyaDm }
  home: { heading, subheading, shiftBriefSteps, ticketsUrl, toolTiles, incidentBannerLabel }
  siem: SiemConfig                    // layout, columns, savedSearches, detectionRules, queryBarTokens, alertBanner, histogram, events
  cmdbAdditions: CmdbAddition[]       // appended to CMDB table
  userFocus?: UserProfile             // identity-only; drives Sofia row injection + UserDetail
  incidentReport?: IncidentReportConfig  // identity-only; drives IncidentReport form
  shiftSummary: ShiftSummaryConfig    // totalScore, dimensions, quantumLeap, skillMap, nextShiftPreview
}
```

`SiemConfig.columns` is a template — each row cell renders `event.fields[col.key]` plus the top-level `timestamp`, `ruleMatched`, and `action` fields. Log4Shell uses an HTTP-log layout (TIMESTAMP / RULE / SOURCE IP / METHOD / ENDPOINT / PAYLOAD / ACTION); identity uses an identity-log layout (TIMESTAMP / EVENT TYPE / SOURCE SYSTEM / ACTOR / TARGET / OUTCOME / ACTION).

`SiemConfig.alertBanner.linkTarget` is a `ViewState` — identity points to `user-detail`, log4shell points to `finding-core-banking`.

---

## Design system

**Aesthetic:** dark-mode SOC tool — Datadog/CrowdStrike/Grafana feel. Not ed-tech.

**Palette:**
- `slate-950` — page background
- `slate-900` — cards/panels
- `slate-800` — borders hover, table rows alt
- `slate-700` — borders default
- `slate-100` — primary text; `slate-300` — body; `slate-400/500` — secondary/muted
- `red-400/500` — Critical severity, active investigations, flagged rows
- `orange-400` — High severity, stale identities
- `yellow-400` — Medium severity, caution notes
- `blue-400` — Low severity
- `emerald-400` — success / correct / prefilled form fields
- `cyan-400` — links, interactive elements, active states
- `pink-500` — Wayground brand (logo + copilot FAB)
- `amber-400/500` — Quantum Leap achievement callout

**Typography:**
- `font-sans` (Inter) — UI text
- `font-mono` (JetBrains Mono) — CVE IDs, asset names, IPs, timestamps, identities, code

**Shared class constants** live in `src/styles.ts` as `S.card`, `S.tableRow`, `S.tableHeader`, `S.tableCell`, `S.label`, `S.input`, `S.select`, `S.textarea`, `S.badge.*`, `S.sectionTitle`, `S.divider`.

**Prefilled-form treatment:** emerald-tinted border (`border-emerald-500/25 bg-emerald-500/5`) — used in RiskRegister's marketing pre-fill and IncidentReport's pre-drafted fields.

---

## Key content notes

### Log4Shell — Quantum Leap
Scanners rate by version, analysts rate by context.

1. **marketing-microsite** — `-Dlog4j2.formatMsgNoLookups=true` (CHG-3847, 2026-03-05) disables JNDI lookup. Without the callback, the exploit chain breaks. True risk: Low.
2. **legacy-reporting-server** — Network isolated since 2019 (CHG-1204, `fin-reporting-isolated / 172.16.100.0/24`), outbound internet disabled. Log4Shell needs an outbound JNDI callback; it can't make one. True risk: Low.

### Identity — Quantum Leap
A junior analyst would close this as an odd login. The lesson is recognizing the **multi-stage chain**: enumerate → persist → exfiltrate → exit. Same pattern that drove the 2024 Snowflake breaches (100+ companies, AT&T, Ticketmaster) — infostealer credentials + no MFA.

### Copilot conversations
Both canned copilot conversations **deliberately refuse to answer the question**. They model the right AI collaboration pattern: help the student think, but require the student to verify evidence themselves.

### Risk register / Incident report pre-fills
- `MARKETING_PREFILL` in `RiskRegister.tsx` — atomic-parts template for marketing-microsite
- `incidentReport.prefill` in `scenarios/identity.ts` — full pre-drafted attack-chain narrative for SEC-5024. Fields use the emerald "pre-drafted" treatment so students can see what a good answer looks like and edit rather than start from blank.

---

## Build status

### Log4Shell (original build)
- **Pass 1** — Scaffold, Header, CopilotFab, shared components, WorkspaceHome ✅
- **Pass 2** — VulnDashboard, FindingDetail, AssetDetail ✅
- **Pass 3** — RiskRegister, ShiftSummary ✅
- **Pass 4** — SiemView ✅
- **Pass 5** — CmdbView (asset inventory), IdentityView (identity console) ✅

### Identity scenario extension
- **Pass 1** — Scenario pack plumbing (`src/scenarios/*`), identity data module, WorkspaceHome + CopilotFab pack-driven ✅
- **Pass 2** — IdentityView Sofia row injection + UserDetail page ✅
- **Pass 3** — SiemView refactor — all content driven by `activeScenario().siem` (columns, banner, histogram, query bar, saved searches, detection rules, events) ✅
- **Pass 4** — CMDB additions + IncidentReport page + Header CTA label/target flip ✅
- **Pass 5** — ShiftSummary refactor — dimensions, quantum leap, skill map, next shift all from pack ✅

Both `ACTIVE_SCENARIO='identity'` and `ACTIVE_SCENARIO='log4shell'` build green (`npm run build`).

---

## Possible follow-up work

- **Scenario selector UI** — in-app dropdown instead of the `ACTIVE_SCENARIO` constant
- **Keyboard navigation** on large tables (findings, identities, logs)
- **Print/export view** for the risk register and incident report
- **Responsive layout** — currently optimized for ~1400px+ desktop (SOC workstation)
- **Animated transitions** between views (currently instant swap)
- **Vuln Dashboard in identity scenario** — either hide the tile or load an identity-relevant finding set (currently loads the Log4Shell findings)
