.PHONY: install dev build preview validate optimize release-ingest release-normalize release-telemetry release-preview release-scale-check release-ci-gate

install:
	npm install

dev:
	npm run dev

build:
	npm run build

preview:
	npm run preview

validate:
	python3 scripts/validate_catalog.py

optimize:
	npm run validate
	npm run build

release-ingest:
	python3 scripts/release_ops.py ingest --manifest catalog/vigil/manifest.truth-cant-be-drowned.json --write-back

release-normalize:
	python3 scripts/release_ops.py normalize-assets --manifest catalog/vigil/manifest.truth-cant-be-drowned.json

release-telemetry:
	python3 scripts/release_ops.py telemetry --manifest catalog/vigil/manifest.truth-cant-be-drowned.json

release-preview:
	python3 scripts/release_ops.py preview-card --manifest catalog/vigil/manifest.truth-cant-be-drowned.json

release-scale-check:
	python3 scripts/release_ops.py scale-check

release-ci-gate:
	python3 scripts/release_ops.py ci-gate
