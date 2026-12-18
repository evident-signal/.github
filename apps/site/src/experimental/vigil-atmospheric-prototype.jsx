export default function VigilLanding() {
  const artists = [
    {
      name: "VIGIL",
      role: "Procedural Realism / Atmospheric East Coast Noir",
      status: "Active Transmission",
      description:
        "Chronology reconstruction, institutional memory, degraded transmission, and environmental storytelling from the Atlantic shoreline.",
    },
  ];
  const featuredRelease = {
    title: "PATTERN RECOGNITION",
    type: "Upcoming EP",
    status: "Transmission Pending",
    releaseWindow: "2026",
    description:
      "A chronology-aware atmospheric noir rap project exploring institutional repetition, environmental memory, procedural tension, and signal persistence.",
  };

  const archiveSystems = [
    {
      title: "Transmission Archive",
      description:
        "Release chronology, metadata preservation, and atmospheric continuity across all Evident Signal drops.",
    },
    {
      title: "Visual Doctrine",
      description:
        "Degraded media systems, timestamp aesthetics, shoreline environments, CRT textures, and archival realism.",
    },
    {
      title: "Signal Reconstruction",
      description:
        "Narrative continuity systems connecting music, chronology, memory, and environmental storytelling.",
    },
  ];

  const drops = [
    {
      title: "TRACES",
      subtitle: "Residue. Evidence. Aftermath.",
      href: "https://share.amuse.io/track/traces",
      id: "ES-001",
    },
    {
      title: "Static on Atlantic",
      subtitle: "Broadcast interference across the shoreline.",
      href: "https://share.amuse.io/track/static-on-atlantic",
      id: "ES-002",
    },
    {
      title: "County Lines",
      subtitle: "Jurisdiction drift. Midnight crossings.",
      href: "https://share.amuse.io/track/county-lines",
      id: "ES-003",
    },
    {
      title: "Truth Don’t Drown",
      subtitle: "Some signals survive pressure.",
      href: "https://share.amuse.io/track/truth-dont-drown",
      id: "ES-004",
    },
  ];

  return (
    <div className="min-h-screen bg-black text-zinc-200 font-mono overflow-hidden">
      <div className="fixed inset-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_40%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:100%_4px]" />
      </div>

      <header className="relative border-b border-zinc-800 backdrop-blur-sm bg-black/70 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <div className="text-xs tracking-[0.35em] text-zinc-500 uppercase">
              Evident Signal Transmission
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-[0.25em] text-zinc-100">
              VIGIL
            </h1>
          </div>

          <nav className="hidden md:flex gap-8 text-sm uppercase tracking-[0.2em] text-zinc-400">
            <a href="#about" className="hover:text-zinc-100 transition-colors">
              About
            </a>
            <a href="#artists" className="hover:text-zinc-100 transition-colors">
              Artists
            </a>
            <a href="#drops" className="hover:text-zinc-100 transition-colors">
              Drops
            </a>
            <a href="#signal" className="hover:text-zinc-100 transition-colors">
              Signal
            </a>
          </nav>
        </div>
      </header>

      <main className="relative">
        <section className="max-w-7xl mx-auto px-6 pt-24 pb-28 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-3 border border-zinc-800 rounded-full px-4 py-2 text-xs uppercase tracking-[0.3em] text-zinc-400 bg-zinc-950/70 mb-8">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Signal Active
            </div>

            <div className="text-xs uppercase tracking-[0.35em] text-zinc-500 mb-6">
              Evident Signal // Independent Atmospheric Media Label
            </div>

            <h2 className="text-5xl md:text-7xl font-black leading-[0.9] text-zinc-100 uppercase tracking-[0.12em]">
              Signals
              <br />
              From The
              <br />
              Waterline
            </h2>

            <p className="mt-8 text-lg leading-relaxed text-zinc-400 max-w-2xl">
              Evident Signal is a chronology-aware independent media imprint focused on atmospheric realism, environmental memory, degraded transmission aesthetics, and procedural storytelling.
            </p>

            <p className="mt-5 text-base leading-relaxed text-zinc-500 max-w-2xl">
              Music, archives, transmissions, and symbolic reconstruction systems documenting pressure, survival, memory, and continuity across institutional and environmental landscapes.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#drops"
                className="border border-zinc-700 bg-zinc-100 text-black px-6 py-3 uppercase tracking-[0.25em] text-xs hover:bg-zinc-300 transition-all"
              >
                Enter Archive
              </a>

              <a
                href="#about"
                className="border border-zinc-700 px-6 py-3 uppercase tracking-[0.25em] text-xs hover:border-zinc-400 hover:text-zinc-100 transition-all"
              >
                Transmission Log
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="border border-zinc-800 bg-zinc-950/80 p-8 rounded-3xl shadow-2xl shadow-black/50">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6 text-xs uppercase tracking-[0.25em] text-zinc-500">
                <span>Featured Transmission</span>
                <span>{featuredRelease.status}</span>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="text-xs uppercase tracking-[0.3em] text-zinc-500 mb-3">
                    Upcoming Release
                  </div>

                  <div className="text-4xl md:text-5xl font-black uppercase tracking-[0.14em] text-zinc-100 leading-tight">
                    {featuredRelease.title}
                  </div>

                  <div className="mt-4 text-sm uppercase tracking-[0.25em] text-zinc-500">
                    {featuredRelease.type} // {featuredRelease.releaseWindow}
                  </div>
                </div>

                <p className="text-zinc-400 leading-relaxed text-base">
                  {featuredRelease.description}
                </p>

                <div className="grid gap-4 mt-8">
                  {archiveSystems.map((system) => (
                    <div
                      key={system.title}
                      className="border border-zinc-800 rounded-2xl p-5 bg-black/40"
                    >
                      <div className="text-sm uppercase tracking-[0.22em] text-zinc-200 mb-3">
                        {system.title}
                      </div>

                      <div className="text-sm leading-relaxed text-zinc-500">
                        {system.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-900 bg-black/80">
          <div className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-4 gap-6">
            <div className="border border-zinc-800 rounded-2xl p-6 bg-zinc-950/60">
              <div className="text-xs uppercase tracking-[0.3em] text-zinc-500 mb-4">
                Active Artist
              </div>

              <div className="text-2xl font-black uppercase tracking-[0.12em] text-zinc-100">
                VIGIL
              </div>
            </div>

            <div className="border border-zinc-800 rounded-2xl p-6 bg-zinc-950/60">
              <div className="text-xs uppercase tracking-[0.3em] text-zinc-500 mb-4">
                Archive Drops
              </div>

              <div className="text-2xl font-black uppercase tracking-[0.12em] text-zinc-100">
                04
              </div>
            </div>

            <div className="border border-zinc-800 rounded-2xl p-6 bg-zinc-950/60">
              <div className="text-xs uppercase tracking-[0.3em] text-zinc-500 mb-4">
                Signal State
              </div>

              <div className="text-2xl font-black uppercase tracking-[0.12em] text-zinc-100">
                Stable
              </div>
            </div>

            <div className="border border-zinc-800 rounded-2xl p-6 bg-zinc-950/60">
              <div className="text-xs uppercase tracking-[0.3em] text-zinc-500 mb-4">
                Upcoming
              </div>

              <div className="text-2xl font-black uppercase tracking-[0.12em] text-zinc-100">
                Pattern Recognition
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="border-t border-zinc-900 bg-zinc-950/60">
          <div className="max-w-6xl mx-auto px-6 py-24 grid md:grid-cols-3 gap-10">
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-zinc-500 mb-4">
                About
              </div>
              <h3 className="text-3xl font-bold uppercase tracking-[0.15em] text-zinc-100">
                Signal Source
              </h3>
            </div>

            <div className="md:col-span-2 text-zinc-400 leading-relaxed space-y-6 text-base">
              <p>
                Evident Signal operates as an atmospheric media and cultural systems label focused on chronology, memory, environmental storytelling, procedural realism, and signal persistence.
              </p>

              <p>
                The imprint blends degraded archival aesthetics, cinematic East Coast realism, documentary atmosphere, and continuity-oriented artistic worldbuilding.
              </p>

              <p>
                Releases function as transmissions inside a larger chronology-aware ecosystem connecting music, archives, visual systems, environmental memory, and symbolic continuity.
              </p>
            </div>
          </div>
        </section>

        <section id="artists" className="border-t border-zinc-900 bg-black/70">
          <div className="max-w-7xl mx-auto px-6 py-28">
            <div className="text-xs uppercase tracking-[0.3em] text-zinc-500 mb-3">
              Artist Roster
            </div>

            <h3 className="text-4xl md:text-5xl font-black uppercase tracking-[0.15em] text-zinc-100 mb-14">
              Active Signals
            </h3>

            <div className="grid md:grid-cols-2 gap-8">
              {artists.map((artist) => (
                <div
                  key={artist.name}
                  className="border border-zinc-800 rounded-3xl p-8 bg-zinc-950/70"
                >
                  <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
                    <div>
                      <div className="text-xs uppercase tracking-[0.3em] text-zinc-500 mb-2">
                        Evident Signal Artist
                      </div>

                      <div className="text-4xl font-black uppercase tracking-[0.14em] text-zinc-100">
                        {artist.name}
                      </div>
                    </div>

                    <div className="border border-zinc-800 rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] text-zinc-400 bg-black/40">
                      {artist.status}
                    </div>
                  </div>

                  <div className="text-sm uppercase tracking-[0.2em] text-zinc-500 mb-6">
                    {artist.role}
                  </div>

                  <p className="text-zinc-400 leading-relaxed max-w-2xl">
                    {artist.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="drops" className="max-w-7xl mx-auto px-6 py-28">
          <div className="mb-16 border border-zinc-800 rounded-3xl bg-zinc-950/60 p-8 md:p-12">
            <div className="text-xs uppercase tracking-[0.35em] text-zinc-500 mb-4">
              Upcoming Release Cycle
            </div>

            <div className="grid lg:grid-cols-2 gap-10 items-center">
              <div>
                <h3 className="text-4xl md:text-6xl font-black uppercase tracking-[0.14em] leading-[0.95] text-zinc-100">
                  Pattern
                  <br />
                  Recognition
                </h3>

                <p className="mt-6 text-zinc-400 leading-relaxed max-w-2xl text-base">
                  The next major VIGIL release explores recurring institutional loops, procedural pressure, memory drift, chronology reconstruction, and environmental persistence.
                </p>
              </div>

              <div className="grid gap-4">
                <div className="border border-zinc-800 rounded-2xl p-5 bg-black/40">
                  <div className="text-xs uppercase tracking-[0.3em] text-zinc-500 mb-3">
                    Release State
                  </div>

                  <div className="text-xl uppercase tracking-[0.14em] text-zinc-100 font-bold">
                    Active Development
                  </div>
                </div>

                <div className="border border-zinc-800 rounded-2xl p-5 bg-black/40">
                  <div className="text-xs uppercase tracking-[0.3em] text-zinc-500 mb-3">
                    Atmosphere
                  </div>

                  <div className="text-sm leading-relaxed text-zinc-400">
                    Atlantic rainfall, degraded municipal infrastructure, scanner bleed, chronology instability, and procedural realism.
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-end justify-between mb-14 gap-6 flex-wrap">
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-zinc-500 mb-3">
                Archive Releases
              </div>
              <h3 className="text-4xl md:text-5xl font-black uppercase tracking-[0.15em] text-zinc-100">
                Drops
              </h3>
            </div>

            <div className="text-sm text-zinc-500 uppercase tracking-[0.2em]">
              Streaming via LANDR distribution links
            </div>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
            {drops.map((drop) => (
              <a
                key={drop.title}
                href={drop.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group border border-zinc-800 rounded-3xl p-7 bg-zinc-950/70 hover:border-zinc-500 transition-all hover:-translate-y-1"
              >
                <div className="text-xs uppercase tracking-[0.25em] text-zinc-500 mb-8">
                  {drop.id}
                </div>

                <div className="text-2xl font-bold uppercase tracking-[0.12em] text-zinc-100 leading-tight group-hover:text-white transition-colors">
                  {drop.title}
                </div>

                <div className="mt-4 text-sm text-zinc-400 leading-relaxed min-h-[72px]">
                  {drop.subtitle}
                </div>

                <div className="mt-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-zinc-500 group-hover:text-zinc-300 transition-colors">
                  Open Transmission
                  <span>→</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section id="signal" className="border-t border-zinc-900 bg-black/70">
          <div className="max-w-6xl mx-auto px-6 py-24 text-center">
            <div className="text-xs uppercase tracking-[0.35em] text-zinc-500 mb-5">
              Evident Signal
            </div>

            <h3 className="text-4xl md:text-6xl font-black uppercase tracking-[0.15em] leading-tight text-zinc-100 max-w-4xl mx-auto">
              Atmospheric procedural realism from the shoreline.
            </h3>

            <p className="mt-8 text-zinc-500 max-w-2xl mx-auto leading-relaxed">
              Chronology reconstruction. Environmental memory. Signal persistence under institutional pressure.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-900 py-8 px-6 text-xs uppercase tracking-[0.25em] text-zinc-600 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>VIGIL // Evident Signal</div>
        <div>Signal Remains Active</div>
      </footer>
    </div>
  );
}
