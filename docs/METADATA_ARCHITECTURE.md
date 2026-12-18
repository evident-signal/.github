# Metadata Architecture

## Privacy & Governance Design

The system separates public-facing narrative from legal/admin operations:

### Public Layer
- **artist.public.json**: Anonymous artist identity, story themes, external profile links
  - Rendered on website
  - Schema: `schemas/artist.schema.json`
  - No personal/legal information
  
### Private Layer
- **artist.private.json**: Legal name, rights, composition/master ownership, tax info
  - Not rendered anywhere
  - Kept locally in version control
  - Schema: `schemas/artist.private.schema.json`
  - Reference field links back to public profile

### Release Metadata
- **release.ALBUM-NAME.json**: Track-by-track data with copyright info
  - Catalog number, UPC, composer/master owner
  - Schema: `schemas/release.schema.json`
  - Split across multiple release files for scalability

## File Structure

```
catalog/vigil/
├── artist.public.json           # Public profile (rendered)
├── artist.private.json          # Legal metadata (not rendered)
├── release.truth-cant-be-drowned.json  # Release data
└── release.template.json        # Template for new releases

schemas/
├── artist.schema.json           # Public artist schema
├── artist.private.schema.json   # Private metadata schema
└── release.schema.json          # Release schema
```

## Validation

Run `npm run validate` to check all files against schemas:
- Confirms artist profiles are complete
- Validates all release metadata
- Checks UPC format (12 digits)
- Verifies track numbering (contiguous)
- Warns if enabled profiles lack URLs

## Adding New Artists

To add a second artist (future):

```bash
mkdir -p catalog/NEW-ARTIST-NAME
cp catalog/vigil/artist.* catalog/NEW-ARTIST-NAME/
cp catalog/vigil/release.template.json catalog/NEW-ARTIST-NAME/
```

Then update the validator and app to load from multiple artist directories.

## Rights Preservation

- Public persona = anonymous (VIGIL Atlantic)
- Legal name, rights, ownership = private metadata
- This enables truthful anonymity while maintaining legal compliance

