# Release Governance Chain

This document codifies the institutional publishing integrity sequence:

manifest
-> validation
-> ingestion
-> normalization
-> runtime projection
-> telemetry synchronization
-> transmission activation
-> archive continuity

## Runtime hierarchy

- Manifest: canonical authority.
- Runtime projection: deterministic derived state.
- Environment: procedural reflection of release state.
- UI: operational surface only.

## Local operator commands

- `python3 scripts/validate_catalog.py`
- `python3 scripts/release_ops.py ci-gate`
- `python3 scripts/release_ops.py scale-check`
- `python3 scripts/release_ops.py ingest --manifest catalog/vigil/manifest.truth-cant-be-drowned.json --write-back`
- `python3 scripts/release_ops.py transition --manifest catalog/vigil/manifest.truth-cant-be-drowned.json --to-state SIGNAL_ROUTING --operator operator.cli`

Or use aliases:

- `npm run release:ci-gate`
- `npm run release:scale-check`
- `make release-ci-gate`
- `make release-scale-check`

## CI governance

Workflow: `.github/workflows/release-governance.yml`

Trigger scope:

- release catalog JSON changes
- manifest changes
- schema changes
- release ingestion or publishing runtime logic changes
- governance workflow changes

Gate checks:

1. Catalog and manifest validation
2. Full release ops CI gate across all manifests
3. Multi-release scale/continuity checks
4. Frontend projection build verification

Artifacts:

- `catalog/build/release_ops/ci-governance-summary.json`
- `catalog/build/release_ops/multi-release-scale-check.json`
- per-release runtime bundles under `catalog/build/release_ops/`

## Governance intent

The system is now in institutional complexity management territory.

To prevent drift:

- never bypass manifests as source of truth
- keep transitions lifecycle-valid
- keep telemetry derived from release state
- keep runtime projection deterministic and reproducible
- keep UI constrained to operational projection
