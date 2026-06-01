import type { CSSProperties } from "react";

import Link from "next/link";

import { getPortfolioState } from "@/lib/portfolio";

export const dynamic = "force-dynamic";

export default async function Home() {
  const portfolio = await getPortfolioState();
  const { settings, sections } = portfolio;
  const sectionLookup = new Map(sections.map((section) => [section.sectionKey, section]));
  const aboutSection = sectionLookup.get("about");
  const projectsSection = sectionLookup.get("projects");
  const contactSection = sectionLookup.get("contact");

  const aboutVisible = aboutSection?.visible ?? true;
  const projectsVisible = projectsSection?.visible ?? true;
  const contactVisible = contactSection?.visible ?? true;

  const navItems = [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Portfolio", href: "#portfolio" },
    { label: "Contact", href: "#contact" },
  ];

  const partnerLogos = ["Prime", "Amazon", "Play", "Shopify", "Orbit"];
  const projectCards = [
    "Product studio identity",
    "Interior case study",
    "Brand motion reel",
    "Editorial website",
    "SaaS dashboard",
    "Campaign toolkit",
  ];

  const style = {
    "--background": settings.background,
    "--foreground": settings.foreground,
    "--accent": settings.accent,
    "--surface": settings.surface,
    "--muted": settings.muted,
    "--border": settings.border,
  } as CSSProperties;

  return (
    <main
      className="premium-grid min-h-screen overflow-hidden bg-[var(--background)] text-[var(--foreground)]"
      style={style}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_5%,rgba(255,137,30,0.18),transparent_35%),radial-gradient(circle_at_90%_20%,rgba(255,255,255,0.08),transparent_28%)]" />
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-12 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <section
          id="home"
          className="reveal-up relative overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[linear-gradient(145deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01))] p-6 shadow-[0_30px_120px_rgba(0,0,0,0.45)] sm:p-10"
        >
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="inline-block h-2 w-2 rounded-full bg-[var(--accent)]" />
              <p className="text-xs uppercase tracking-[0.35em] text-[var(--muted)]">{settings.siteName}</p>
            </div>
            <nav className="hidden items-center gap-8 text-sm text-white/75 md:flex">
              {navItems.map((item) => (
                <a key={item.label} href={item.href} className="transition hover:text-white">
                  {item.label}
                </a>
              ))}
            </nav>
            <Link
              href="/admin"
              className="rounded-full border border-[var(--border)] bg-white px-5 py-2 text-sm font-semibold text-[#121212] transition hover:scale-[1.02]"
            >
              Admin
            </Link>
          </header>

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-7">
              <h1 className="font-display text-5xl leading-[0.95] text-white sm:text-6xl lg:text-7xl">
                We Build A <span className="text-[var(--accent)]">Premium</span> Business
              </h1>
              <p className="max-w-xl text-base leading-8 text-[var(--muted)] sm:text-lg">{settings.heroSubtitle}</p>

              <form className="flex max-w-md rounded-full border border-[var(--border)] bg-black/35 p-1">
                <input
                  aria-label="Search service"
                  placeholder="Find Your Business Here"
                  className="w-full bg-transparent px-4 py-2 text-sm text-white placeholder:text-white/40 outline-none"
                />
                <button type="button" className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-black">
                  Search
                </button>
              </form>

              <div className="grid max-w-md grid-cols-2 gap-6 border-y border-dashed border-[var(--border)] py-4">
                <div>
                  <p className="font-display text-4xl text-white">07+</p>
                  <p className="text-xs uppercase tracking-[0.22em] text-[var(--muted)]">Years of Experience</p>
                </div>
                <div>
                  <p className="font-display text-4xl text-white">155</p>
                  <p className="text-xs uppercase tracking-[0.22em] text-[var(--muted)]">Projects Completed</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {[settings.primaryCtaLabel, "Branding", "Web Design", "Consulting"].map((chip, index) => (
                  <a
                    key={chip}
                    href={index === 0 ? settings.primaryCtaHref : "#portfolio"}
                    className={`rounded-full px-4 py-2 text-sm transition ${
                      index === 0
                        ? "bg-[var(--accent)] font-semibold text-black"
                        : "border border-[var(--border)] text-white/80 hover:text-white"
                    }`}
                  >
                    {chip}
                  </a>
                ))}
              </div>
            </div>

            <div className="relative min-h-[420px]">
              <div className="absolute left-4 top-16 h-44 w-44 rounded-full border border-[var(--border)] bg-black/35 blur-[1px]" />
              <div className="absolute right-5 top-8 h-[260px] w-[220px] rounded-[2rem] border border-[var(--accent)]/70 bg-[linear-gradient(180deg,rgba(255,147,36,0.25),rgba(18,18,18,0.15))]" />
              <div className="absolute inset-x-8 bottom-8 rounded-[2rem] border border-[var(--border)] bg-black/35 p-6 backdrop-blur-md">
                <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Premium Consultant</p>
                <h2 className="mt-3 font-display text-4xl text-white">{settings.siteName}</h2>
                <p className="mt-2 text-sm leading-7 text-white/70">{settings.heroDescription}</p>
              </div>
            </div>
          </div>
        </section>

        {aboutVisible ? (
          <section
            id="about"
            className="reveal-up space-y-7 rounded-[2rem] border border-[var(--border)] bg-black/35 p-7 sm:p-10"
          >
            <div className="max-w-3xl">
              <p className="text-xs uppercase tracking-[0.35em] text-[var(--accent)]">Know us more</p>
              <h2 className="mt-3 font-display text-4xl leading-tight text-white sm:text-5xl">
                {aboutSection?.title ?? "We Take Care More Than 100+ Customers"}
              </h2>
              <p className="mt-4 text-base leading-8 text-[var(--muted)]">
                {aboutSection?.body ??
                  "A blend of strategy and visual storytelling that keeps every business landing page memorable and conversion-focused."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {partnerLogos.map((logo) => (
                <article
                  key={logo}
                  className="group rounded-2xl border border-[var(--border)] bg-white px-5 py-8 text-center text-lg font-semibold text-[#121212] transition hover:-translate-y-1"
                >
                  {logo}
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {projectsVisible ? (
          <section id="portfolio" className="reveal-up grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
            <article className="rounded-[2rem] border border-[var(--border)] bg-black/40 p-7 sm:p-8">
              <p className="text-xs uppercase tracking-[0.35em] text-[var(--accent)]">Testimonials</p>
              <h3 className="mt-3 font-display text-4xl leading-tight text-white">My Generous Clients Love My Work</h3>
              <div className="mt-7 rounded-3xl border border-[var(--border)] bg-black/45 p-6">
                <p className="text-sm uppercase tracking-[0.25em] text-[var(--muted)]">Md Asraf</p>
                <p className="mt-3 text-sm leading-7 text-white/75">
                  A strategy established fact that a reader can trust. The point of using premium portfolio layouts is
                  to present confidence, quality, and unmistakable clarity.
                </p>
              </div>
            </article>

            <article className="rounded-[2rem] border border-[var(--border)] bg-black/40 p-7 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-[var(--accent)]">Our Work</p>
                  <h3 className="mt-3 font-display text-4xl text-white">Portfolio</h3>
                </div>
                <a
                  href={settings.secondaryCtaHref}
                  className="rounded-full border border-[var(--border)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-white/75"
                >
                  View All
                </a>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {projectCards.map((card, index) => (
                  <article
                    key={card}
                    className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[linear-gradient(150deg,rgba(255,150,44,0.35),rgba(16,16,16,0.18))] p-4"
                  >
                    <div className="aspect-[4/5] rounded-xl border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(0,0,0,0.22))]" />
                    <p className="mt-3 text-sm leading-6 text-white/80">{card}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[var(--muted)]">0{index + 1}</p>
                  </article>
                ))}
              </div>
            </article>
          </section>
        ) : null}

        {contactVisible ? (
          <section
            id="contact"
            className="reveal-up grid gap-8 rounded-[2rem] border border-[var(--border)] bg-black/35 p-7 sm:p-10 lg:grid-cols-[1fr_1fr]"
          >
            <article>
              <p className="text-xs uppercase tracking-[0.35em] text-[var(--accent)]">Get in touch</p>
              <h3 className="mt-3 font-display text-4xl leading-tight text-white sm:text-5xl">
                {contactSection?.title ?? "Contact"}
              </h3>
              <p className="mt-4 max-w-xl text-base leading-8 text-[var(--muted)]">
                {contactSection?.body ??
                  "Send a message and I will share timelines, scope, and the best approach for your next launch."}
              </p>
            </article>

            <form className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  placeholder="Name"
                  className="rounded-xl border border-[var(--border)] bg-black/50 px-4 py-3 text-sm text-white outline-none placeholder:text-white/45 focus:border-[var(--accent)]"
                />
                <input
                  type="email"
                  placeholder="Email"
                  className="rounded-xl border border-[var(--border)] bg-black/50 px-4 py-3 text-sm text-white outline-none placeholder:text-white/45 focus:border-[var(--accent)]"
                />
              </div>
              <input
                placeholder="Subject"
                className="rounded-xl border border-[var(--border)] bg-black/50 px-4 py-3 text-sm text-white outline-none placeholder:text-white/45 focus:border-[var(--accent)]"
              />
              <textarea
                rows={5}
                placeholder="Message"
                className="rounded-xl border border-[var(--border)] bg-black/50 px-4 py-3 text-sm text-white outline-none placeholder:text-white/45 focus:border-[var(--accent)]"
              />
              <button
                type="button"
                className="w-fit rounded-full bg-[var(--accent)] px-7 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-black"
              >
                Send message
              </button>
            </form>
          </section>
        ) : null}
      </div>
    </main>
  );
}
