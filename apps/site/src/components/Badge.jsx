import React from "react";

const BADGE_CONFIG = {
  spotify: {
    name: "Spotify",
    icon: "SP",
    color: "#74df9a"
  },
  apple_music: {
    name: "Apple Music",
    icon: "AM",
    color: "#d8dee8"
  },
  youtube: {
    name: "YouTube",
    icon: "YT",
    color: "#ef8c8c"
  },
  bandcamp: {
    name: "Bandcamp",
    icon: "BC",
    color: "#8fcfe6"
  },
  soundcloud: {
    name: "SoundCloud",
    icon: "SC",
    color: "#f2bf81"
  },
  twitter: {
    name: "X",
    icon: "X",
    color: "#d2d7df"
  }
};

export function Badge({ platform, profile }) {
  if (!profile || !profile.enabled || !profile.profile_url) {
    return null;
  }

  const config = BADGE_CONFIG[platform];
  if (!config) return null;

  return (
    <a
      href={profile.profile_url}
      target="_blank"
      rel="noopener noreferrer"
      title={`Open on ${config.name}`}
      className="inline-flex items-center justify-center border rounded px-2 py-1 text-[11px] tracking-[0.15em] uppercase transition-colors duration-200"
      style={{
        borderColor: "rgba(170, 184, 204, 0.24)",
        color: config.color,
        background: "rgba(255, 255, 255, 0.02)"
      }}
    >
      <span>{config.icon}</span>
    </a>
  );
}

export function BadgeGroup({ externalProfiles }) {
  if (!externalProfiles) return null;

  const enabledPlatforms = Object.entries(externalProfiles)
    .filter(([, profile]) => profile?.enabled)
    .map(([platform]) => platform);

  if (enabledPlatforms.length === 0) return null;

  return (
    <div className="flex gap-2 items-center flex-wrap">
      {enabledPlatforms.map((platform) => (
        <Badge key={platform} platform={platform} profile={externalProfiles[platform]} />
      ))}
    </div>
  );
}
