# Release Ingestion Guide

## Adding a New Release

1. Copy the template file:
   ```bash
   cp catalog/vigil/release.template.json catalog/vigil/release.NEW-NAME.json
   ```

2. Fill in the following required fields:
   - `release_id`: Use format `release.vigil.ALBUM-NAME.YEAR` (e.g., `release.vigil.pattern-recognition.2026`)
   - `title`: Full release title (e.g., `PATTERN RECOGNITION`)
   - `catalog_number`: Catalog identifier from label (e.g., `LR-3143057`)
   - `upc`: 12-digit Universal Product Code
   - `tracks`: Add each track with full metadata

3. Validate the release:
   ```bash
   npm run validate
   ```

4. Example track fields:
   - `preview_start`: Format as `M:SS` (e.g., `0:33`)
   - `explicit_content`: Boolean (true/false)
   - `lyricists`: Array of names (e.g., `["EVIDENT SIGNAL"]`)

## Multiple Releases

All releases in `catalog/vigil/` matching `release.*.json` are validated automatically.

Track numbering must be contiguous starting at 1.

## Validation

The validator checks:
- All required fields present
- UPC is exactly 12 digits
- Track numbers are contiguous
- Preview start time format is correct (M:SS)
- All artist/composer/producer names are non-empty

Run validation:
```bash
npm run validate
```

## Future Expansion

To support multiple artists, copy the entire `catalog/vigil/` directory to `catalog/ARTIST-NAME/` and update references in the validator and app.
