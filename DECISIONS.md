# Architecture Decision Records

This file records decisions and their status. Proposed items are not approvals.

## HO-ADR-001: Product independence

- **Status:** Approved by project owner.
- **Decision:** HushOffice AI Visual Studio is independent from Nexora and YourSauna.
- **Consequences:** No runtime dependency, shared database or repository copy. Reuse is limited to reviewed patterns unless separately approved.

## HO-ADR-002: Two product experiences

- **Status:** Proposed baseline derived from supplied materials.
- **Decision:** Keep Sales & Product Studio and Enterprise 3D Copilot as separate experiences over governed shared domain services.
- **Consequences:** Shared product / asset / session contracts are possible; UI flows and module boundaries remain distinct.

## HO-ADR-003: AI does not own product truth

- **Status:** Proposed baseline aligned with PRD.
- **Decision:** AI extracts intent and structured requirements. Catalog and deterministic RulesEngine own product matching and compatibility.
- **Consequences:** Model output must be schema-validated and cannot write approved product data or bypass handoff rules.

## HO-ADR-004: Protect deterministic product geometry

- **Status:** Proposed baseline derived from brief and HO-P0 audit.
- **Decision:** Engineering Mode uses approved geometry and materials. Creative Mode may generate environment and composition but must protect the product region.
- **Consequences:** Exact geometry claims require authoritative asset evidence and QA.

## HO-ADR-005: Separate high-quality rendering

- **Status:** Proposed baseline.
- **Decision:** Use a separate rendering worker for long-running, high-resolution rendering; Vercel is for web and lightweight API only.
- **Consequences:** Queue, worker, artifact storage and retry behavior require dedicated design.

## HO-ADR-006: PostgreSQL and Neon governance

- **Status:** Approved direction under HO-GOV-001; infrastructure not provisioned.
- **Decision:** Use one controlled Neon project with logically isolated Sandbox and Production branches / credentials.
- **Consequences:** No existing Nexora or YourSauna database may be reused. Exact branch and migration design belongs to HO-DB-01.

## HO-ADR-007: Standalone HTML Preview

- **Status:** Approved governance requirement.
- **Decision:** Every chapter affecting UI, workflow or documentation includes a self-contained HTML preview.
- **Consequences:** Preview must work without the application runtime and must not imply production functionality.

## HO-ADR-008: AI provider and hosting alternatives

- **Status:** Open.
- **Decision:** No final provider decision is made for AI, speech, object storage or rendering worker hosting.
- **Consequences:** Provider adapters and environment registry must remain provider-neutral until approved.
