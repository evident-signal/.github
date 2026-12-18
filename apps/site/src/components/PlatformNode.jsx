import { PLATFORM_REGISTRY, PLATFORM_NODE_STATES } from "../lib/releaseConfig";

/**
 * PlatformNode — Institutional signal routing node.
 *
 * Each platform is rendered as a small, high-contrast, touch-friendly
 * node that feels like part of a signal routing system — NOT a social
 * media button.
 *
 * States:
 *   live       — Active link, full opacity, clickable
 *   pending    — Awaiting activation, dimmed, not clickable
 *   disabled   — Not configured, very dim, not clickable
 *   degraded   — Link exists but may be unreliable, warning indicator
 *   unavailable — Platform exists but release not available, dimmed
 */
export function PlatformNode({
  platformId,
  state,
  url = "",
  className = "",
}) {
  const registry = PLATFORM_REGISTRY[platformId];
  if (!registry) return null;

  const isClickable = state === PLATFORM_NODE_STATES.LIVE && url;
  const isPending = state === PLATFORM_NODE_STATES.PENDING;
  const isDegraded = state === PLATFORM_NODE_STATES.DEGRADED;
  const isDisabled = state === PLATFORM_NODE_STATES.DISABLED;
  const isUnavailable = state === PLATFORM_NODE_STATES.UNAVAILABLE;

  const stateClass = [
    "platform-node",
    `platform-node--${state}`,
    className,
  ].filter(Boolean).join(" ");

  const title = `${registry.fullName}: ${
    isClickable ? "Available" :
    isPending ? "Distribution pending" :
    isDegraded ? "May be unreliable" :
    isDisabled ? "Not configured" :
    "Not available"
  }`;

  const Tag = isClickable ? "a" : "button";
  const linkProps = isClickable
    ? { href: url, target: "_blank", rel: "noopener noreferrer" }
    : { type: "button", disabled: true, "aria-disabled": "true" };

  return (
    <Tag
      className={stateClass}
      title={title}
      aria-label={title}
      style={{ "--node-color": registry.color }}
      {...linkProps}
    >
      <span className="platform-node__designation" aria-hidden="true">
        {registry.designation}
      </span>
      {(isPending || isDegraded) && (
        <span className="platform-node__pending-indicator" aria-hidden="true" />
      )}
    </Tag>
  );
}

/**
 * PlatformNodeGrid — Renders all platform nodes for a release
 * in a compact, institutional routing panel.
 */
export function PlatformNodeGrid({ platformNodes, className = "" }) {
  if (!platformNodes || Object.keys(platformNodes).length === 0) return null;

  return (
    <div className={`platform-node-grid ${className}`} role="group" aria-label="Distribution platform nodes">
      {Object.entries(platformNodes).map(([platformId, nodeConfig]) => (
        <PlatformNode
          key={platformId}
          platformId={platformId}
          state={nodeConfig.state}
          url={nodeConfig.url}
        />
      ))}
    </div>
  );
}