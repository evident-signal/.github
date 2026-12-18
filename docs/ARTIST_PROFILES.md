# Artist Platform Profile Integration Guide

When VIGIL's release launches and you have official artist profiles on streaming platforms, populate the external_profiles section in `catalog/vigil/artist.public.json` to automatically render clickable badges on the site.

## Supported Platforms

- **Spotify**: Search for "VIGIL" on Spotify, copy artist URL
- **Apple Music**: Search for "VIGIL", copy artist link
- **YouTube**: Create/claim artist channel, copy channel URL
- **Bandcamp**: Set up artist page, copy profile URL
- **SoundCloud**: Create artist account, copy profile URL
- **Twitter/X**: Artist account handle

## Configuration

Edit `catalog/vigil/artist.public.json`:

```json
"external_profiles": {
  "spotify": {
    "enabled": true,
    "artist_id": "spotify_artist_id",
    "profile_url": "https://open.spotify.com/artist/XXXX",
    "badge_size": "32x32"
  },
  "apple_music": {
    "enabled": true,
    "artist_id": "apple_music_artist_id",
    "profile_url": "https://music.apple.com/artist/XXXX",
    "badge_size": "32x32"
  },
  "youtube": {
    "enabled": true,
    "channel_id": "UCxxxxxx",
    "profile_url": "https://www.youtube.com/@VIGIL",
    "badge_size": "32x32"
  },
  "bandcamp": {
    "enabled": true,
    "artist_url": "https://vigil.bandcamp.com",
    "profile_url": "https://vigil.bandcamp.com",
    "badge_size": "32x32"
  },
  "soundcloud": {
    "enabled": true,
    "artist_id": "vigil",
    "profile_url": "https://soundcloud.com/vigil",
    "badge_size": "32x32"
  },
  "twitter": {
    "enabled": true,
    "handle": "vigilatlas",
    "profile_url": "https://twitter.com/vigilatlas",
    "badge_size": "32x32"
  }
}
```

## After Updating

1. Set `"enabled": true` for any platforms you want visible
2. Fill in the platform-specific `profile_url`
3. Run validation: `npm run validate`
4. Run build: `npm run build`
5. The badges will automatically appear in the Artist Entity section on the site

## Badge Icons & Colors

The system uses Unicode symbols and Tailwind colors for each platform:

| Platform | Icon | Color |
|----------|------|-------|
| Spotify | ♫ | Green (#4ade80) |
| Apple Music | 🍎 | Gray (#a1a1aa) |
| YouTube | ▶ | Red (#ef4444) |
| Bandcamp | ⊡ | Cyan (#06b6d4) |
| SoundCloud | ☁ | Orange (#fb923c) |
| Twitter | 𝕏 | Zinc (#a1a1aa) |

## Workflow

1. When release launches on a platform, get the artist profile URL
2. Update `artist.public.json` with the URL and enable the platform
3. Validate and rebuild: `make optimize`
4. Deploy (GitHub Pages auto-deploys on main branch push)

## Disabling a Platform

Set `"enabled": false` to hide the badge without removing the data.

