import { buildManifestRegistry, DEFAULT_MANIFESTS } from "./manifestRuntime";

/**
 * Release Configuration Layer — State-Driven Distribution Infrastructure
 *
 * This module defines the data configuration for all release transmission cards.
 * Platform URLs, release states, metadata, preview assets, chronology, and
 * availability status are all driven from this configuration — NOT hardcoded
 * into component render logic.
 *
 * Transmission states:
 *   TRANSMISSION_PENDING  — Release exists but distribution has not begun
 *   SIGNAL_ROUTING        — Distribution is being routed to platforms
 *   DISTRIBUTION_QUEUED   — Release is queued for platform delivery
 *   ARCHIVE_LOCKED        — Release is archived and locked
 *   LIVE_DISTRIBUTION     — Release is actively available on platforms
 *   LIMITED_AVAILABILITY  — Release is available on some platforms only
 *   OFFLINE_ARCHIVE       — Release has been taken offline
 *
 * Platform node states:
 *   live       — Platform link is active and verified
 *   pending    — Platform distribution is pending
 *   disabled   — Platform is not configured for this release
 *   degraded   — Platform link exists but may be unreliable
 *   unavailable — Platform exists but release is not available
 */

export const TRANSMISSION_STATES = {
  TRANSMISSION_PENDING: "TRANSMISSION_PENDING",
  SIGNAL_ROUTING: "SIGNAL_ROUTING",
  DISTRIBUTION_QUEUED: "DISTRIBUTION_QUEUED",
  ARCHIVE_LOCKED: "ARCHIVE_LOCKED",
  LIVE_DISTRIBUTION: "LIVE_DISTRIBUTION",
  LIMITED_AVAILABILITY: "LIMITED_AVAILABILITY",
  OFFLINE_ARCHIVE: "OFFLINE_ARCHIVE",
};

export const PLATFORM_NODE_STATES = {
  LIVE: "live",
  PENDING: "pending",
  DISABLED: "disabled",
  DEGRADED: "degraded",
  UNAVAILABLE: "unavailable",
};

/**
 * Platform registry — institutional node language for all distribution endpoints.
 * Each platform is normalized into signal routing terminology.
 * Icons are 2-3 character monograms, NOT colorful brand logos.
 */
export const PLATFORM_REGISTRY = {
  spotify: {
    id: "spotify",
    designation: "SP",
    fullName: "Spotify",
    route: "Streaming / Atlantic Corridor Node",
    color: "rgba(150, 184, 255, 0.85)",
  },
  apple_music: {
    id: "apple_music",
    designation: "AM",
    fullName: "Apple Music",
    route: "Streaming / Atlantic Corridor Node",
    color: "rgba(216, 222, 232, 0.85)",
  },
  youtube: {
    id: "youtube",
    designation: "YT",
    fullName: "YouTube",
    route: "Video / Broadcast Archive",
    color: "rgba(239, 140, 140, 0.85)",
  },
  soundcloud: {
    id: "soundcloud",
    designation: "SC",
    fullName: "SoundCloud",
    route: "Streaming / Independent Node",
    color: "rgba(242, 191, 129, 0.85)",
  },
  bandcamp: {
    id: "bandcamp",
    designation: "BC",
    fullName: "Bandcamp",
    route: "Archive / Direct Distribution",
    color: "rgba(143, 207, 230, 0.85)",
  },
  landr: {
    id: "landr",
    designation: "LR",
    fullName: "LANDR",
    route: "Distribution / Master Routing",
    color: "rgba(180, 160, 230, 0.85)",
  },
  audiomack: {
    id: "audiomack",
    designation: "AK",
    fullName: "Audiomack",
    route: "Streaming / Corridor Relay",
    color: "rgba(255, 165, 100, 0.85)",
  },
  instagram: {
    id: "instagram",
    designation: "IG",
    fullName: "Instagram",
    route: "Social / Signal Relay",
    color: "rgba(200, 150, 230, 0.85)",
  },
  tiktok: {
    id: "tiktok",
    designation: "TK",
    fullName: "TikTok",
    route: "Social / Broadcast Fragment",
    color: "rgba(220, 180, 160, 0.85)",
  },
  archive: {
    id: "archive",
    designation: "AR",
    fullName: "Direct Archive",
    route: "Archive / Evident Signal Direct",
    color: "rgba(245, 220, 168, 0.85)",
  },
};

/**
 * Transmission state configuration — visual and semantic properties
 * for each release state.
 */
export const TRANSMISSION_STATE_CONFIG = {
  [TRANSMISSION_STATES.TRANSMISSION_PENDING]: {
    label: "TRANSMISSION PENDING",
    shortLabel: "PENDING",
    description: "Release exists. Distribution has not begun.",
    color: "rgba(245, 220, 168, 0.85)",
    glowColor: "rgba(245, 220, 168, 0.15)",
    pulseSpeed: "4s",
    priority: 1,
  },
  [TRANSMISSION_STATES.SIGNAL_ROUTING]: {
    label: "SIGNAL ROUTING",
    shortLabel: "ROUTING",
    description: "Distribution is being routed to platforms.",
    color: "rgba(150, 184, 255, 0.85)",
    glowColor: "rgba(150, 184, 255, 0.15)",
    pulseSpeed: "3s",
    priority: 2,
  },
  [TRANSMISSION_STATES.DISTRIBUTION_QUEUED]: {
    label: "DISTRIBUTION QUEUED",
    shortLabel: "QUEUED",
    description: "Release is queued for platform delivery.",
    color: "rgba(143, 207, 230, 0.85)",
    glowColor: "rgba(143, 207, 230, 0.15)",
    pulseSpeed: "3.5s",
    priority: 3,
  },
  [TRANSMISSION_STATES.ARCHIVE_LOCKED]: {
    label: "ARCHIVE LOCKED",
    shortLabel: "LOCKED",
    description: "Release is archived and locked.",
    color: "rgba(158, 165, 178, 0.85)",
    glowColor: "rgba(158, 165, 178, 0.12)",
    pulseSpeed: "6s",
    priority: 4,
  },
  [TRANSMISSION_STATES.LIVE_DISTRIBUTION]: {
    label: "LIVE DISTRIBUTION",
    shortLabel: "LIVE",
    description: "Release is actively available on platforms.",
    color: "rgba(74, 222, 128, 0.85)",
    glowColor: "rgba(74, 222, 128, 0.15)",
    pulseSpeed: "5s",
    priority: 5,
  },
  [TRANSMISSION_STATES.LIMITED_AVAILABILITY]: {
    label: "LIMITED AVAILABILITY",
    shortLabel: "LIMITED",
    description: "Release is available on some platforms only.",
    color: "rgba(232, 168, 124, 0.85)",
    glowColor: "rgba(232, 168, 124, 0.15)",
    pulseSpeed: "3.5s",
    priority: 6,
  },
  [TRANSMISSION_STATES.OFFLINE_ARCHIVE]: {
    label: "OFFLINE ARCHIVE",
    shortLabel: "OFFLINE",
    description: "Release has been taken offline.",
    color: "rgba(120, 120, 130, 0.85)",
    glowColor: "rgba(120, 120, 130, 0.08)",
    pulseSpeed: "8s",
    priority: 7,
  },
};

const MANIFEST_DRIVEN_REGISTRY = buildManifestRegistry(DEFAULT_MANIFESTS);

/**
 * Release transmission configuration — the data layer that drives
 * each TransmissionCard. This is the single source of truth.
 *
 * To add a new release: create a new entry here.
 * To change platform availability: update the platformNodes.
 * To change state: update the transmissionState.
 */
export const RELEASE_TRANSMISSION_CONFIG = {
  ...MANIFEST_DRIVEN_REGISTRY,
  "release.vigil.truth-cant-be-drowned.2026": {
    releaseId: "release.vigil.truth-cant-be-drowned.2026",
    transmissionState: TRANSMISSION_STATES.TRANSMISSION_PENDING,
    classification: "ATMOSPHERIC/WITNESS/PRIMARY",
    statusLine: "Signal source classification: atmospheric witness protocol",
    chronologyPosition: "Atlantic Corridor / Era-01 / Pending Release",
    signalIntegrity: 97.3,
    previewType: "waveform_poster", // "video" | "image_sequence" | "animated_terminal" | "waveform_poster"
    previewAsset: null, // URL when available
    productionNotes: [
      "Documentary pacing over spectacle",
      "78-96 BPM procedural pulse",
      "Degraded broadcast memory",
      "Quiet endurance under pressure",
    ],
    transmissionLogs: [
      { timestamp: "2026.05.31/00:00:00Z", event: "Release catalog entry created", source: "Evident Signal Archive" },
      { timestamp: "2026.05.31/00:00:01Z", event: "Distribution routing initiated", source: "LANDR Master Routing" },
    ],
    platformNodes: {
      spotify: { state: PLATFORM_NODE_STATES.PENDING, url: "" },
      apple_music: { state: PLATFORM_NODE_STATES.PENDING, url: "" },
      youtube: { state: PLATFORM_NODE_STATES.PENDING, url: "" },
      soundcloud: { state: PLATFORM_NODE_STATES.PENDING, url: "" },
      bandcamp: { state: PLATFORM_NODE_STATES.PENDING, url: "" },
      landr: { state: PLATFORM_NODE_STATES.LIVE, url: "https://www.landr.com" },
      audiomack: { state: PLATFORM_NODE_STATES.PENDING, url: "" },
      instagram: { state: PLATFORM_NODE_STATES.DISABLED, url: "" },
      tiktok: { state: PLATFORM_NODE_STATES.DISABLED, url: "" },
      archive: { state: PLATFORM_NODE_STATES.PENDING, url: "" },
    },
  },
};

export function getInitialTransmissionRegistry() {
  return { ...RELEASE_TRANSMISSION_CONFIG };
}

/**
 * Get the transmission config for a release, or a default pending config.
 */
export function getReleaseTransmissionConfig(releaseId) {
  return RELEASE_TRANSMISSION_CONFIG[releaseId] || {
    releaseId,
    transmissionState: TRANSMISSION_STATES.TRANSMISSION_PENDING,
    classification: "UNCLASSIFIED",
    statusLine: "Awaiting transmission classification",
    chronologyPosition: "Unknown",
    signalIntegrity: 0,
    previewType: "waveform_poster",
    previewAsset: null,
    productionNotes: [],
    transmissionLogs: [],
    platformNodes: {},
  };
}