# Architecture Baseline

**Chapter:** HO-ARCH-01  
**Status:** Proposed baseline for architecture review  
**Source:** HO-P0 audit, Sales & Product Studio MVP 1.0 PRD, Enterprise 3D Copilot HTML, AI solution brief and accepted HO-GOV-001 standard.

## 1. Architectural objectives

1. Preserve the two product experiences without collapsing their workflows into one UI.
2. Establish one governed product and asset domain.
3. Keep language understanding separate from deterministic product decisions.
4. Keep product geometry deterministic and protected from generative image changes.
5. Separate interactive preview from high-quality rendering jobs.
6. Make provenance, QA and human approval first-class data.
7. Keep HushOffice independent from Nexora and YourSauna at runtime and repository level.

## 2. System context and trust boundaries

- **Visitor / Customer:** uses kiosk or browser, provides requirements and optional contact data.
- **Consultant:** reviews handoff cases, requirements and transcripts, takes ownership and adds notes.
- **Administrator:** manages demo or approved catalog data, rules, adapters and operational configuration.
- **HushOffice application:** owns sessions, product configuration, assets, visualization jobs and audit records.
- **External AI provider:** receives only the minimum task payload required for language interpretation or an explicitly approved generation step.
- **Rendering worker:** processes approved scene descriptions and assets. It does not own catalog truth.
- **Manufacturer source systems:** future source of approved CAD, product data, dimensions, material and compatibility rules.

## 3. Logical architecture

| Layer | Module | Responsibility | Authority |
|---|---|---|---|
| Presentation | Web Studio | Kiosk, Sales Studio, 3D Copilot, Consultant and Admin UI | User interaction only |
| Application | API and Session Orchestration | Session lifecycle, authorization, workflow coordination | Application state |
| Intelligence | AI Orchestrator | Intent extraction, dialogue, structured request generation | Candidate interpretation only |
| Product Domain | Catalog Service | Products, variants, components, materials and accessories | Approved product records |
| Product Domain | Rules Engine | Capacity, use case, equipment and completeness checks | Compatibility result |
| Asset Domain | Asset Registry | Geometry, textures, references, provenance and versions | Approved asset metadata |
| Visualization | 3D Assembly | Resolve assets, build scene graph and deterministic preview | Scene configuration |
| Visualization | Rendering Worker | Queue and render approved scene packages | Render artifact |
| Quality | QA and Approval | Geometry, dimensions, materials, provenance and visual review | PASS / REVIEW / FAIL |
| Platform | Persistence and Storage | PostgreSQL, object storage, audit, backup | Durable records |
| Platform | Integration Adapters | AI, speech, identity, storage and manufacturer integrations | External connectivity |

### Logical component diagram

\`\`\`mermaid
flowchart TB
  V[Visitor / Consultant / Admin] --> UI[Web Studio]
  UI --> API[Application API]
  API --> S[Session Orchestrator]
  S --> AI[AI Orchestrator]
  S --> CAT[Catalog Service]
  CAT --> RULES[Deterministic Rules Engine]
  RULES --> ASSET[Asset Registry]
  ASSET --> ASM[3D Assembly]
  ASM --> PREVIEW[Interactive 3D Preview]
  ASM --> Q[Render Queue]
  Q --> WORKER[Rendering Worker]
  WORKER --> QA[Quality and Approval]
  QA --> ART[Approved Artifact]
  S --> DB[(PostgreSQL)]
  CAT --> DB
  ASSET --> DB
  QA --> DB
  WORKER --> STORE[(Object Storage)]
  ART --> UI
\`\`\`

## 4. Product experience boundaries

### 4.1 Sales & Product Studio

Responsibilities derived from the PRD:

- Kiosk mode, language selection (PL, EN, DE, FR), full screen and 180-second default inactivity timeout.
- Voice and text interaction, with explicit microphone consent before voice activation.
- Live requirements profile and completeness indicator.
- Deterministic RulesEngine evaluation.
- Recommendation, demo status, summary and optional lead handoff.
- HTML and JSON export.
- Consultant session review, takeover and notes.
- Admin demo catalog, adapter settings, KPI targets and diagnostics.

The PRD explicitly excludes corporate SSO, certified production catalog/pricing and a durable backend from the MVP prototype. These are not considered implemented.

### 4.2 Enterprise 3D Copilot

Responsibilities evidenced by the supplied prototype and brief:

- Identify a selected booth model.
- Resolve geometry and approved material / accessory options.
- Configure shell, interior, equipment, camera and environment.
- Produce a structured rendering prompt or workflow export.
- Generate a visualization through a controlled rendering path.
- Inspect and approve the result.

The supplied prototype includes procedural geometry and UI-level QA labels. These must not be interpreted as verified manufacturer geometry or production QA.

## 5. Runtime workflow

\`\`\`mermaid
flowchart TD
  A[User request] --> B[AI intent extraction]
  B --> C[Structured requirements]
  C --> D[Catalog resolution]
  D --> E[Rules Engine]
  E --> F{Valid and complete?}
  F -->|No| G[Clarify or consultant handoff]
  G --> A
  F -->|Yes| H[Resolve approved assets]
  H --> I[Deterministic 3D assembly]
  I --> J[Interactive preview]
  I --> K[Render job]
  K --> L[Rendering worker]
  L --> M[QA checks]
  M --> N{QA status}
  N -->|FAIL| O[Reject and record]
  N -->|REVIEW| P[Human review]
  N -->|PASS| Q[Approved candidate]
  P --> R[Approval decision]
  Q --> R
  R --> S[Export and audit]
\`\`\`

### Engineering Mode

- Product geometry comes only from an approved asset version.
- Dimensions and construction features are not altered by generative post-processing.
- Materials are selected from approved material records.
- Scene and camera parameters are reproducible.

### Creative Mode

- AI may propose or generate environment, lighting and composition.
- The product region remains protected by deterministic rendering or controlled compositing.
- A creative output cannot be labelled manufacturer-accurate unless all relevant asset and QA evidence supports that claim.

## 6. Core domain contracts

- **Product identity:** stable product and variant identifiers, source and revision.
- **Configuration:** selected options, quantities and normalized requirements.
- **Compatibility result:** rule-set version, status, reasons and required handoff.
- **Asset reference:** asset ID, version, checksum, provenance, rights status and accuracy class.
- **Scene specification:** product configuration, asset references, camera, materials, lighting and environment.
- **Render job:** immutable scene-spec reference, renderer profile, requestor and lifecycle status.
- **QA report:** checks, evidence, status and reviewer.
- **Approval event:** actor, decision, timestamp, comment and artifact version.

## 7. Data ownership

| Data | System of record |
|---|---|
| Products, variants, dimensions | Catalog Service / PostgreSQL |
| Manufacturer rules | Rules Service / PostgreSQL |
| Asset versions and provenance | Asset Registry / PostgreSQL plus object storage |
| Session and requirements | Session Service / PostgreSQL |
| Render job state | Render orchestration / PostgreSQL |
| Binary renders and source assets | Approved object storage |
| QA and approval | QA Service / PostgreSQL |
| Audit events | Append-oriented audit records |

The LLM is not a system of record.

## 8. Proposed technology baseline

| Concern | Proposal | Status |
|---|---|---|
| Web application | Next.js + TypeScript | Proposed |
| Interactive 3D | Three.js | Source-supported prototype choice, production validation pending |
| Asset interchange | GLB / glTF | Proposed |
| Model preparation | Blender | Proposed |
| Final rendering | Blender Cycles or equivalent controlled renderer | Proposed |
| API | Server-side application API | Required architectural boundary, framework open |
| Database | PostgreSQL via the approved Neon governance model | Approved direction, project not provisioned |
| Web hosting | Vercel for web application and lightweight API only | Governance direction |
| Heavy rendering | Separate worker infrastructure | Architecture requirement |
| Identity | Role-based access; enterprise identity integration later | MVP PRD excludes SSO |
| AI | Provider adapter, provider selection unresolved | Open decision |
| Object storage | Approved durable object storage | Provider unresolved |

The HO-P0 audit also considered Azure Blob Storage, Azure Service Bus and Microsoft Entra ID. These remain candidates, not approved infrastructure decisions. Vercel is not the default location for long-running high-resolution rendering.

## 9. Asset provenance and accuracy policy

Reuse of patterns from YourSauna is limited to independently reviewed design patterns: manifests, versioning, provenance, SHA-256 integrity, GLB validation, LOD, fallback and renderer regression tests. No source code or product-domain implementation is transferred by this baseline.

Every asset must record at least:

- asset ID and version;
- product and variant association;
- format, units and coordinate system where applicable;
- dimensions or declared scale;
- source and supplier;
- checksum;
- license / rights evidence;
- accuracy class (manufacturer CAD, approved GLB, project proxy, visual reference);
- review and approval state.

A project-generated proxy must never be presented as manufacturer CAD. The HO-P0 audit records the policy \`manufacturerCadRequiredForExactVisualClaim = true\` as a useful pattern to adopt.

## 10. Quality gates

- No product recommendation without required inputs and deterministic rules.
- No compatibility approval for unsupported or custom equipment without review.
- No exact-geometry claim without approved manufacturer geometry and supporting evidence.
- No render release when critical geometry, dimension, material or provenance checks fail.
- REVIEW requires a human decision.
- Every released artifact references the configuration, asset versions, renderer profile and QA report used to create it.

## 11. Deployment topology

- One governed GitHub repository and one chapter branch / PR at a time.
- One Vercel project for web delivery, with a final Preview per chapter and Production protected.
- One controlled Neon project with logically isolated Sandbox and Production branches / credentials under HO-GOV-001.
- Rendering worker deployed separately from Vercel.
- Separate secrets and access policies for Sandbox and Production.
- No reuse of databases belonging to Nexora, YourSauna or other products.

## 12. Open architecture questions

- Manufacturer asset delivery format and authoritative source.
- Product rule ownership and formal approval process.
- AI provider and data processing terms.
- Object storage and rendering worker hosting.
- Identity provider and enterprise access requirements.
- Retention periods for session transcripts, leads, renders and audit events.
- Legal rights for manufacturer models, textures, fonts and generated outputs.
- Numeric tolerances for geometry, dimensions, color and visual QA.

## 9. HO-ARCH-01-R1: Hushfree M configurator architecture

Hushfree M is the first reference product. Target journey: select product, inspect interior, choose validated options, describe intent, receive structured AI proposal, run deterministic validation, preview, render and obtain human approval.

New modules: Product Configurator Bridge (no assumed pCon API); CAD Import Pipeline (quarantine and inspect untrusted files); Product Geometry Registry (immutable approved geometry versions); Interior Configuration Engine (candidate placements); AI Design Agent (typed suggestions only); Protected Geometry Layer (enclosure, frame, glass, door and technical zones); Configuration Rules Engine (deterministic compatibility); Project Approval Workflow (human decisions).

Source hierarchy: current manufacturer technical documentation and approved rule tables; manufacturer-supplied CAD/3D with revision and rights evidence; official product page for high-level facts; supplied pCon screenshots as observed UI only; user images as design references; AI images as concept only. Conflicts go to product owner; do not silently reconcile.

AI returns a schema-validated proposal with intent, component operations, target IDs, candidate catalogue IDs, constraints, assumptions and required rule checks. Unknown IDs, protected geometry edits, unsupported operations or missing evidence produce REVIEW_REQUIRED or REJECTED. AI cannot modify product truth.

Each scene references product revision, geometry asset/version, dimensions/units, coordinate system, material IDs, component placements, ruleset version, camera, environment, renderer profile and source hashes. Submitted scenes are immutable. Accuracy classes: CONCEPT, REFERENCE, ENGINEERING_CANDIDATE, MANUFACTURER_APPROVED. AI cannot promote an asset. Manufacturer-accurate output requires rights, approved geometry, product rules, dimensional validation and QA.

pCon screenshots show a manual workflow and menu items DWG, FBX, 3DS, USDZ, GLB and PBOX. They do not prove API access, automation rights, stable identifiers or successful downloads. Initial integration remains manual import/export pending confirmation.

## 10. HO-BASE-01 application runtime

The initial web runtime is a Next.js App Router application under `apps/web`, React 19.3, Node.js 22 and Vercel FRA1. It is the Presentation/Application entry point only; domain services remain modular and the Rendering Worker remains separate.

Initial routes: `/` platform readiness dashboard; `/api/health` liveness; `/api/health/ready` read-only Neon connectivity and expected branch-role check. The readiness route returns only safe status fields, never host, database name, user name, connection string or SQL error. It returns 503 when APP_ENV is unknown, DATABASE_URL is absent, runtime role mismatches the environment, or PostgreSQL major is not 18.

The runtime has no customer CRUD, no AI provider calls, no rendering jobs and no staff login. OIDC is fail-closed and remains disabled until provider configuration and HO-SEC runtime integration are complete. No database credential is exposed to client components.
