import { lazy, Suspense } from "react";
import { artistProfile, release } from "./lib/catalog";
import {
  HeroMedia,
  SignalEnvironmentProvider,
  TransmissionCard,
} from "./components";
import { ScrollReveal } from "./components/useScrollReveal";
import { SignalParticles } from "./components/SignalParticles";

const TrackDossierGrid = lazy(() => import("./components/TrackDossierGrid"));

const releasePrimaryDescription = "Four transmissions from the Atlantic corridor.";
const primaryStreamTrack = release.tracks?.find((t) => t.stream_url);

function releaseSubtitle(track) {
  if (track.track_number === 1) return "Entry trace. Residual debris.";
  if (track.track_number === 2) return "Static over county bandwidth.";
  if (track.track_number === 3) return "Chronology drift under pressure.";
  if (track.track_number === 4) return "Quiet endurance through institutional pressure.";
  return "Transmission fragment.";
}

function AppShell() {
  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>

      {/* Atmospheric glow blobs — reduced to 2, minimal opacity */}
      <div className="atmosphere-blob atmosphere-blob--blue" aria-hidden="true" />
      <div className="atmosphere-blob atmosphere-blob--teal" aria-hidden="true" />

      <header className="signal-header">
        <div className="layout signal-header-inner">
          <div>
            <h1 className="brand-mark">
              {artistProfile.full_stage_name}
            </h1>
          </div>

          <nav className="signal-nav" aria-label="Primary">
            <a href="#release">Release</a>
            <a href="#identity">Artist</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main id="main-content">
        <section className="hero-stage">
          <HeroMedia />
          <SignalParticles count={12} color="124, 159, 214" opacity={0.08} speed={0.04} className="" />

          <div className="layout hero-stage-content">
            <article className="hero-card noise-layer">
              <h1 className="hero-headline">
                VIGIL MERCER
              </h1>
              <h2 className="hero-subheadline">{release.title}</h2>
              <p className="hero-copy">
                Four transmissions from the Atlantic corridor.
              </p>
              {primaryStreamTrack && (
                <div className="hero-cta-row">
                  <a
                    href={primaryStreamTrack.stream_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero-cta hero-cta--primary"
                  >
                    Listen Now
                  </a>
                </div>
              )}
            </article>
          </div>
        </section>

        <section className="layout hero-grid">
          <ScrollReveal delay={0}>
          <div id="release" className="transmission-section">
            <TransmissionCard release={release} />
          </div>
          </ScrollReveal>
        </section>

        <section id="identity" className="section-band">
          <div className="layout">
            <ScrollReveal delay={0}>
            <div className="identity-card">
              <h3 className="panel-title">{artistProfile.full_stage_name}</h3>
              <p className="hero-copy">{artistProfile.public_bio}</p>
            </div>
            </ScrollReveal>
          </div>
        </section>

        <section id="tracks" className="section-band">
          <div className="layout">
            <ScrollReveal delay={0}>
            <Suspense fallback={<div className="loading-panel">Loading tracks...</div>}>
              <TrackDossierGrid tracks={release.tracks} releaseSubtitle={releaseSubtitle} />
            </Suspense>
            </ScrollReveal>
          </div>
        </section>

        <section id="contact" className="section-band" aria-label="Institutional contact">
          <div className="layout">
            <div className="stamp">Institutional contact</div>
            <dl className="contact-grid">
              <div>
                <dt>Press inquiries</dt>
                <dd>Evident Signal — label archive</dd>
              </div>
              <div>
                <dt>Booking</dt>
                <dd>Through label representation</dd>
              </div>
              <div>
                <dt>Label governance</dt>
                <dd>{release.label} / {release.catalog_number}</dd>
              </div>
            </dl>
          </div>
        </section>
      </main>

      <footer className="signal-footer">
        <div className="layout footer-inner">
          <p>&copy; {new Date().getFullYear()} {artistProfile.full_stage_name} / {release.label}</p>
          <p className="footer-tagline">Documentation through atmosphere.</p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <SignalEnvironmentProvider>
      <AppShell />
    </SignalEnvironmentProvider>
  );
}
